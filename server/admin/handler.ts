import { authenticate, beginLogin, csrf, finishLogin, storedSession } from './auth.ts'
import { GitHub } from './github.ts'
import { uploadImage } from './media.ts'
import { publicationStatus, publish } from './publish.ts'
import {
  AdminError,
  checkOrigin,
  configuration,
  cookie,
  oauthCookie,
  readBoundedBody,
  sessionCookie,
} from './security.ts'

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

const methods: Record<string, string> = {
  session: 'GET',
  login: 'GET',
  callback: 'GET',
  content: 'GET',
  media: 'POST',
  publish: 'POST',
  publication: 'GET',
  logout: 'POST',
}

async function dispatch(
  request: Request,
  env: NodeJS.ProcessEnv,
  fetcher: typeof fetch,
): Promise<Response> {
  const url = new URL(request.url)
  const action = url.searchParams.get('action') ?? ''
  if (!Object.hasOwn(methods, action))
    throw new AdminError(404, 'Không tìm thấy thao tác quản trị.', 'NOT_FOUND')
  if (request.method !== methods[action])
    throw new AdminError(405, 'Phương thức không được hỗ trợ.', 'METHOD_NOT_ALLOWED')
  const { config, missing } = configuration(env)
  if (action === 'session' && !config)
    return json({ configured: false, authenticated: false, missing })
  if (!config)
    throw new AdminError(
      503,
      'Chưa cấu hình đầy đủ API quản trị. Kiểm tra trang thiết lập.',
      'CONFIGURATION_REQUIRED',
    )
  // GitHub redirects the browser across sites; callback state + PKCE authenticate that navigation.
  const oauthNavigation =
    action === 'callback' && request.headers.get('sec-fetch-mode') === 'navigate'
  checkOrigin(request, config, request.method === 'POST', oauthNavigation)
  const length = request.headers.get('content-length')
  if (length && (!/^\d+$/.test(length) || Number(length) > 3 * 1024 * 1024))
    throw new AdminError(413, 'Dữ liệu vượt quá dung lượng cho phép.', 'BODY_TOO_LARGE')
  if (config.preview && (request.method === 'POST' || action === 'login' || action === 'callback'))
    throw new AdminError(
      403,
      'Đăng nhập và ghi nội dung bị tắt trên deployment preview. Hãy mở địa chỉ production.',
      'PREVIEW_DISABLED',
    )
  if (action === 'login') return beginLogin(config)
  if (action === 'callback') return finishLogin(request, config, fetcher)
  if (action === 'session') {
    try {
      const session = await authenticate(request, config, fetcher)
      return json({
        configured: true,
        authenticated: true,
        user: { id: session.id, login: session.login },
        csrfToken: session.csrf,
      })
    } catch (error) {
      if (error instanceof AdminError && error.status === 401)
        return json({ configured: true, authenticated: false })
      throw error
    }
  }
  if (action === 'logout') {
    // Clearing an expired/revoked OAuth token must not depend on GitHub availability.
    const session = await storedSession(request, config)
    if (session) csrf(request, session)
    await readBoundedBody(request, 3 * 1024 * 1024)
    const response = json({ authenticated: false })
    response.headers.append('Set-Cookie', cookie(sessionCookie, '', config, 0))
    response.headers.append('Set-Cookie', cookie(oauthCookie, '', config, 0))
    return response
  }
  const session = await authenticate(request, config, fetcher)
  if (request.method === 'POST') csrf(request, session)
  const github = new GitHub(config, fetcher)
  if (action === 'content') {
    const source = await github.source()
    return json({ content: source.content, revision: source.revision })
  }
  if (action === 'media') return json(await uploadImage(request, session, config, github))
  if (action === 'publish') return json(await publish(request, session, config, github))
  if (action === 'publication') return json(await publicationStatus(request, github))
  throw new AdminError(404, 'Không tìm thấy thao tác quản trị.', 'NOT_FOUND')
}

export async function handleAdmin(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
  fetcher: typeof fetch = fetch,
): Promise<Response> {
  let response: Response
  try {
    response = await dispatch(request, env, fetcher)
  } catch (error) {
    response =
      error instanceof AdminError
        ? json(
            {
              error: error.message,
              code: error.code,
              ...(error.issues ? { issues: error.issues } : {}),
            },
            error.status,
          )
        : json({ error: 'Không thể xử lý yêu cầu quản trị.', code: 'INTERNAL_ERROR' }, 500)
  }
  response.headers.set('Cache-Control', 'private, no-store, max-age=0')
  response.headers.set('Pragma', 'no-cache')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'no-referrer')
  if (request.method === 'HEAD')
    return new Response(null, { status: response.status, headers: response.headers })
  return response
}
