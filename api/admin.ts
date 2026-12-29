import type { IncomingMessage, ServerResponse } from 'node:http'
import { Readable } from 'node:stream'
import { handleAdmin } from '../server/admin/handler.ts'

export async function handleNodeAdmin(
  request: IncomingMessage,
  response: ServerResponse,
  env: NodeJS.ProcessEnv = process.env,
): Promise<void> {
  const headers = new Headers()
  for (const [key, value] of Object.entries(request.headers)) {
    if (Array.isArray(value)) value.forEach((entry) => headers.append(key, entry))
    else if (value !== undefined) headers.set(key, value)
  }
  // Routing uses only the path; a client-controlled Host never controls redirects or upstream requests.
  const path = (request.url ?? '/api/admin').startsWith('/') ? request.url! : '/api/admin'
  const method = request.method ?? 'GET'
  const init: RequestInit & { duplex?: 'half' } = { method, headers }
  if (method !== 'GET' && method !== 'HEAD') {
    init.body = Readable.toWeb(request) as ReadableStream<Uint8Array>
    init.duplex = 'half'
  }
  try {
    const result = await handleAdmin(new Request(new URL(path, 'https://admin.invalid'), init), env)
    response.statusCode = result.status
    for (const [key, value] of result.headers)
      if (key !== 'set-cookie') response.setHeader(key, value)
    const cookies = result.headers.getSetCookie()
    if (cookies.length) response.setHeader('Set-Cookie', cookies)
    response.end(Buffer.from(await result.arrayBuffer()))
  } catch {
    response.statusCode = 500
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('Content-Type', 'application/json; charset=utf-8')
    response.end(
      JSON.stringify({ error: 'Không thể xử lý yêu cầu quản trị.', code: 'INTERNAL_ERROR' }),
    )
  }
}

// The production Web handler preserves binary request streams without Node body-parser assumptions.
export default { fetch: (request: Request): Promise<Response> => handleAdmin(request) }
