// @vitest-environment node
import { randomUUID } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'
import sharp from 'sharp'
import { defaultContent } from '../src/content/managed-content'
import { contentFiles, managedSections } from '../src/content/managed-schema'
import { handleAdmin } from '../server/admin/handler.ts'
import { seal } from '../server/admin/security.ts'
import productionApi from '../api/admin.ts'

const head = 'a'.repeat(40)
const commit = 'b'.repeat(40)
const tree = 'c'.repeat(40)
const env = {
  ADMIN_ORIGIN: 'https://example.com',
  ADMIN_SESSION_SECRET: 'x'.repeat(48),
  ADMIN_GITHUB_USER_IDS: '42',
  GITHUB_OAUTH_CLIENT_ID: 'client',
  GITHUB_OAUTH_CLIENT_SECRET: 'oauth-secret',
  GITHUB_TOKEN: 'repo-secret',
  GITHUB_OWNER: 'owner',
  GITHUB_REPO: 'repo',
  GITHUB_BRANCH: 'main',
}
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status })

async function session(overrides: Record<string, unknown> = {}, seconds = 3600) {
  return seal(
    { kind: 'session', id: '42', login: 'admin', token: 'user-token', csrf: 'csrf', ...overrides },
    env.ADMIN_SESSION_SECRET,
    seconds,
  )
}
async function request(
  action: string,
  options: {
    method?: string
    body?: BodyInit
    headers?: Record<string, string>
    token?: string
  } = {},
) {
  return new Request(`https://example.com/api/admin?action=${action}`, {
    method: options.method ?? 'GET',
    body: options.body,
    headers: {
      Cookie: `minolux_admin=${options.token ?? (await session())}`,
      Origin: env.ADMIN_ORIGIN,
      'X-CSRF-Token': 'csrf',
      ...options.headers,
    },
  })
}

function github(
  options: {
    current?: string
    lostResponse?: boolean
    marker?: string
    version?: number
    editorVersion?: number
    userId?: number
    status?: string
  } = {},
) {
  let current = options.current ?? head
  let metadata = ''
  let branchMetadata = ''
  const writes: { path: string; body: Record<string, unknown> }[] = []
  const fetcher = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url)
    const path = url.pathname
    const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {}
    if (url.origin === env.ADMIN_ORIGIN) return json({ sha: options.marker ?? head })
    if (path === '/user') return json({ id: options.userId ?? 42, login: 'admin' })
    if (init?.method && init.method !== 'GET') {
      writes.push({ path, body })
      if (path.endsWith('/git/blobs')) return json({ sha: 'd'.repeat(40) }, 201)
      if (path.endsWith('/git/trees')) return json({ sha: tree }, 201)
      if (path.endsWith('/git/commits')) {
        metadata = String(body.message)
        return json({ sha: commit }, 201)
      }
      if (path.includes('/git/refs/heads/')) {
        current = commit
        branchMetadata = metadata
        if (options.lostResponse) throw new TypeError('lost response')
        return json({ object: { sha: commit } })
      }
    }
    if (path.includes('/git/ref/heads/')) return json({ object: { sha: current } })
    if (path.endsWith('/commits'))
      return json(branchMetadata ? [{ sha: commit, commit: { message: branchMetadata } }] : [])
    if (path.endsWith('/git/commits/' + head) || path.endsWith('/git/commits/' + commit))
      return json({
        sha: current,
        tree: { sha: tree },
        message: metadata,
        parents: [{ sha: head }],
      })
    if (path.includes('/contents/')) {
      const file = decodeURIComponent(path.split('/contents/')[1])
      const section = managedSections.find((key) => contentFiles[key] === file)
      const raw = section
        ? JSON.stringify(defaultContent[section], null, 2) + '\n'
        : JSON.stringify({
            schemaVersion: options.version ?? 1,
            editorVersion: options.editorVersion ?? 1,
          })
      return json({
        type: 'file',
        encoding: 'base64',
        content: Buffer.from(raw).toString('base64'),
        sha: 'e'.repeat(40),
      })
    }
    if (path.endsWith('/status')) return json({ state: options.status ?? 'pending' })
    if (path.includes('/compare/')) {
      const [base, target] = path.split('/compare/')[1].split('...')
      return json({
        status: target > base ? 'ahead' : 'behind',
        ahead_by: target > base ? 1 : 0,
        merge_base_commit: { sha: target > base ? base : target },
      })
    }
    throw new Error(`Unhandled fake route ${init?.method ?? 'GET'} ${path}`)
  }) as typeof fetch
  return { fetcher, writes }
}

describe('admin authentication and request boundaries', () => {
  it('reports missing setup without leaking secrets and fails closed', async () => {
    const response = await handleAdmin(
      new Request('https://example.com/api/admin?action=session'),
      {},
    )
    expect(await response.json()).toMatchObject({
      configured: false,
      authenticated: false,
      missing: expect.arrayContaining(['ADMIN_ORIGIN']),
    })
    expect(response.headers.get('cache-control')).toContain('no-store')
    expect(
      (await handleAdmin(new Request('https://example.com/api/admin?action=content'), {})).status,
    ).toBe(503)
  })
  it('rejects unauthorized, expired, tampered and removed accounts', async () => {
    const { fetcher } = github()
    expect(
      (await handleAdmin(new Request('https://example.com/api/admin?action=content'), env, fetcher))
        .status,
    ).toBe(401)
    for (const token of [
      await session({}, -1),
      (await session()) + 'tampered',
      await session({ id: '999' }),
    ]) {
      expect((await handleAdmin(await request('content', { token }), env, fetcher)).status).toBe(
        401,
      )
    }
    expect(
      (await handleAdmin(await request('content'), env, github({ userId: 99 }).fetcher)).status,
    ).toBe(401)
  })
  it('requires exact origin and csrf for writes and rejects cross-origin reads', async () => {
    const { fetcher, writes } = github()
    for (const headers of [{ Origin: 'https://evil.com' }, { 'X-CSRF-Token': 'wrong' }] as Record<
      string,
      string
    >[]) {
      expect(
        (
          await handleAdmin(
            await request('publish', { method: 'POST', body: '{}', headers }),
            env,
            fetcher,
          )
        ).status,
      ).toBe(403)
    }
    expect(
      (
        await handleAdmin(
          await request('content', { headers: { Origin: 'https://evil.com' } }),
          env,
          fetcher,
        )
      ).status,
    ).toBe(403)
    expect(writes).toHaveLength(0)
  })
  it('blocks login and writes on Vercel previews and enforces methods', async () => {
    expect(
      (
        await handleAdmin(
          await request('login'),
          { ...env, VERCEL_ENV: 'preview' },
          github().fetcher,
        )
      ).status,
    ).toBe(403)
    expect(
      (await handleAdmin(await request('content', { method: 'HEAD' }), env, github().fetcher))
        .status,
    ).toBe(405)
  })
  it('uses PKCE state and excludes OAuth users outside the stable ID allowlist', async () => {
    const login = await handleAdmin(await request('login'), env, github().fetcher)
    const location = new URL(login.headers.get('location')!)
    expect(location.searchParams.get('redirect_uri')).toBe(
      env.ADMIN_ORIGIN + '/api/admin?action=callback',
    )
    expect(location.searchParams.get('code_challenge_method')).toBe('S256')
    expect(location.searchParams.get('scope')).toBe('read:user')
    const cookie = login.headers.get('set-cookie')!.split(';')[0]
    const fetcher = vi.fn(async (url: string | URL | Request) =>
      String(url).includes('access_token')
        ? json({ access_token: 'oauth-access' })
        : json({ id: 999, login: 'stranger' }),
    ) as typeof fetch
    const callback = await handleAdmin(
      new Request(
        `${env.ADMIN_ORIGIN}/api/admin?action=callback&code=code&state=${location.searchParams.get('state')}`,
        { headers: { Cookie: cookie } },
      ),
      env,
      fetcher,
    )
    expect(callback.status).toBe(403)
    expect(callback.headers.get('set-cookie') ?? '').not.toContain('oauth-access')
  })
  it('completes OAuth with encrypted cookies and rejects tampered state before exchanging code', async () => {
    const login = await handleAdmin(await request('login'), env, github().fetcher)
    const location = new URL(login.headers.get('location')!)
    const cookie = login.headers.get('set-cookie')!.split(';')[0]
    const fetcher = vi.fn(async (url: string | URL | Request) =>
      String(url).includes('access_token')
        ? json({ access_token: 'oauth-access' })
        : json({ id: 42, login: 'admin' }),
    ) as typeof fetch
    const callback = (state: string) =>
      new Request(`${env.ADMIN_ORIGIN}/api/admin?action=callback&code=code&state=${state}`, {
        headers: { Cookie: cookie, 'Sec-Fetch-Site': 'cross-site', 'Sec-Fetch-Mode': 'navigate' },
      })
    expect((await handleAdmin(callback('wrong'), env, fetcher)).status).toBe(400)
    expect(fetcher).not.toHaveBeenCalled()
    const response = await handleAdmin(callback(location.searchParams.get('state')!), env, fetcher)
    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe(env.ADMIN_ORIGIN + '/admin')
    const cookies = response.headers.getSetCookie().join(';')
    expect(cookies).toContain('HttpOnly; SameSite=Lax')
    expect(cookies).toContain('Secure')
    expect(cookies).not.toContain('oauth-access')
  })
  it('clears revoked sessions without contacting GitHub but keeps CSRF protection', async () => {
    const fetcher = vi.fn(async () => {
      throw new Error('revoked')
    }) as typeof fetch
    const response = await handleAdmin(await request('logout', { method: 'POST' }), env, fetcher)
    expect(response.status).toBe(200)
    expect(response.headers.getSetCookie().join(';')).toContain('Max-Age=0')
    expect(fetcher).not.toHaveBeenCalled()
    const invalid = await handleAdmin(
      await request('logout', { method: 'POST', headers: { 'X-CSRF-Token': 'wrong' } }),
      env,
      fetcher,
    )
    expect(invalid.status).toBe(403)
  })
  it('requires origin for writes and rejects unsafe deployment origins', async () => {
    const original = await request('logout', { method: 'POST' })
    original.headers.delete('origin')
    expect((await handleAdmin(original, env, github().fetcher)).status).toBe(403)
    for (const ADMIN_ORIGIN of [
      'http://example.com',
      'https://example.com/admin',
      'https://user:pass@example.com',
    ]) {
      expect(
        (await handleAdmin(await request('content'), { ...env, ADMIN_ORIGIN }, github().fetcher))
          .status,
      ).toBe(503)
    }
    expect(
      (await handleAdmin(await request('content', { method: 'OPTIONS' }), env, github().fetcher))
        .status,
    ).toBe(405)
  })
  it('reports authenticated session without exposing OAuth or repository credentials', async () => {
    const response = await handleAdmin(await request('session'), env, github().fetcher)
    expect(await response.json()).toEqual({
      configured: true,
      authenticated: true,
      user: { id: '42', login: 'admin' },
      csrfToken: 'csrf',
    })
  })
})

describe('admin content and media', () => {
  it('preserves binary image bodies through the production Web entry point', async () => {
    const fake = github()
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
    vi.stubGlobal('fetch', fake.fetcher)
    try {
      const png = await sharp({ create: { width: 2, height: 3, channels: 3, background: 'red' } })
        .png()
        .toBuffer()
      const response = await productionApi.fetch(
        await request('media', {
          method: 'POST',
          body: new Uint8Array(png),
          headers: { 'Content-Type': 'image/png' },
        }),
      )
      expect(response.status).toBe(200)
      expect(await response.json()).toMatchObject({
        image: { width: 2, height: 3, name: expect.stringMatching(/^cms-.*\.webp$/) },
      })
    } finally {
      vi.unstubAllGlobals()
      vi.unstubAllEnvs()
    }
  })
  it('loads current source content and rejects unsupported source schema', async () => {
    const response = await handleAdmin(await request('content'), env, github().fetcher)
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ revision: head, content: { schemaVersion: 1 } })
    expect(
      (await handleAdmin(await request('content'), env, github({ version: 2 }).fetcher)).status,
    ).toBe(426)
    expect(
      (await handleAdmin(await request('content'), env, github({ editorVersion: 2 }).fetcher))
        .status,
    ).toBe(426)
  })
  it('rejects fake images, mime mismatch, oversized and arbitrary upload paths', async () => {
    const { fetcher, writes } = github()
    for (const [body, type] of [
      ['<svg/>', 'image/png'],
      ['hello', 'image/svg+xml'],
      [new Uint8Array(2 * 1024 * 1024 + 1), 'image/png'],
    ] as const) {
      const response = await handleAdmin(
        await request('media', { method: 'POST', body, headers: { 'Content-Type': type } }),
        env,
        fetcher,
      )
      expect(response.status).toBeGreaterThanOrEqual(400)
    }
    const png = await sharp({ create: { width: 2, height: 3, channels: 3, background: 'red' } })
      .png()
      .toBuffer()
    const mismatch = await handleAdmin(
      await request('media', {
        method: 'POST',
        body: new Uint8Array(png),
        headers: { 'Content-Type': 'image/jpeg' },
      }),
      env,
      fetcher,
    )
    expect(mismatch.status).toBe(400)
    expect(writes).toHaveLength(0)
  })
  it('normalizes safe images and returns an encrypted account-bound receipt', async () => {
    const { fetcher, writes } = github()
    const png = await sharp({
      create: { width: 1800, height: 900, channels: 3, background: 'red' },
    })
      .png()
      .toBuffer()
    const response = await handleAdmin(
      await request('media', {
        method: 'POST',
        body: new Uint8Array(png),
        headers: { 'Content-Type': 'image/png' },
      }),
      env,
      fetcher,
    )
    const result = await response.json()
    expect(response.status).toBe(200)
    expect(result.image).toMatchObject({
      name: expect.stringMatching(/^cms-[\da-f-]+\.webp$/),
      width: 1600,
      height: 800,
      alt: '',
    })
    expect(result.receipt.split('.')).toHaveLength(5)
    expect(writes[0].path).toMatch(/\/git\/blobs$/)
  })
  it('rejects excessive decoded pixels and bounds streamed bodies without Content-Length', async () => {
    const fake = github()
    const png = await sharp({
      create: { width: 5000, height: 5000, channels: 3, background: 'white' },
    })
      .png()
      .toBuffer()
    expect(
      (
        await handleAdmin(
          await request('media', {
            method: 'POST',
            body: new Uint8Array(png),
            headers: { 'Content-Type': 'image/png' },
          }),
          env,
          fake.fetcher,
        )
      ).status,
    ).toBe(400)
    let cancelled = false
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(new Uint8Array(1024 * 1024))
      },
      cancel() {
        cancelled = true
      },
    })
    const streamed = new Request(env.ADMIN_ORIGIN + '/api/admin?action=media', {
      method: 'POST',
      headers: {
        Cookie: `minolux_admin=${await session()}`,
        Origin: env.ADMIN_ORIGIN,
        'X-CSRF-Token': 'csrf',
        'Content-Type': 'image/png',
      },
      body,
      duplex: 'half',
    } as RequestInit & { duplex: 'half' })
    expect((await handleAdmin(streamed, env, fake.fetcher)).status).toBe(413)
    expect(cancelled).toBe(true)
    expect(fake.writes).toHaveLength(0)
  })
  it('turns missing/malformed source and GitHub rate failures into bounded safe errors', async () => {
    for (const status of [401, 403, 429, 500]) {
      const fake = github()
      const fetcher = vi.fn(async (url: string | URL | Request, init?: RequestInit) =>
        String(url).includes('/git/ref/')
          ? json({ token: env.GITHUB_TOKEN, secret: env.GITHUB_OAUTH_CLIENT_SECRET }, status)
          : fake.fetcher(url, init),
      ) as typeof fetch
      const response = await handleAdmin(await request('content'), env, fetcher)
      expect(response.status).toBeGreaterThanOrEqual(500)
      const result = await response.text()
      expect(result).not.toContain(env.GITHUB_TOKEN)
      expect(result).not.toContain(env.GITHUB_OAUTH_CLIENT_SECRET)
    }
    const fake = github()
    const fetcher = vi.fn(async (url: string | URL | Request, init?: RequestInit) =>
      String(url).includes('/contents/') ? json({}, 404) : fake.fetcher(url, init),
    ) as typeof fetch
    expect((await handleAdmin(await request('content'), env, fetcher)).status).toBe(426)
  })
})

describe('admin safe publishing and exact production verification', () => {
  const payload = () => ({
    content: {
      ...structuredClone(defaultContent),
      site: { ...structuredClone(defaultContent.site), tagline: 'Updated' },
    },
    revision: head,
    operationId: randomUUID(),
    message: 'Update site',
    assets: [],
  })
  async function publish(body: unknown, fake = github()) {
    return {
      response: await handleAdmin(
        await request('publish', {
          method: 'POST',
          body: JSON.stringify(body),
          headers: { 'Content-Type': 'application/json' },
        }),
        env,
        fake.fetcher,
      ),
      fake,
    }
  }
  it('rejects stale revisions, arbitrary content and forged media entries', async () => {
    expect((await publish(payload(), github({ current: commit }))).response.status).toBe(409)
    expect((await publish({ ...payload(), path: '.env' })).response.status).toBe(400)
    const invalid = payload()
    invalid.content.site.navigation[0] = { label: 'bad', to: 'javascript:alert(1)' }
    expect((await publish(invalid)).response.status).toBe(400)
    const forged = payload()
    forged.content.media = {
      ...forged.content.media,
      'cms-forged.webp': { width: 1, height: 1, alt: '' },
    }
    expect((await publish(forged)).response.status).toBe(400)
  })
  it('commits only allowlisted files and never force-updates branches', async () => {
    const { response, fake } = await publish(payload())
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ sha: commit, state: 'committed' })
    const update = fake.writes.find((write) => write.path.includes('/git/refs/'))!
    expect(update.body).toEqual({ sha: commit, force: false })
    const newTree = fake.writes.find((write) => write.path.endsWith('/git/trees'))!
    expect(
      (newTree.body.tree as { path: string }[]).every((entry) =>
        Object.values(contentFiles).includes(entry.path),
      ),
    ).toBe(true)
  })
  it('recovers a lost mutation response by durable operation metadata', async () => {
    const body = payload()
    const fake = github({ lostResponse: true })
    const { response } = await publish(body, fake)
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ sha: commit, operationId: body.operationId })
    const repeated = await publish(body, fake)
    expect(repeated.response.status).toBe(200)
    expect(fake.writes.filter((write) => write.path.endsWith('/git/commits'))).toHaveLength(1)
    const reused = await publish(
      {
        ...body,
        message: 'same content allowed',
        content: { ...body.content, site: { ...body.content.site, tagline: 'different' } },
      },
      fake,
    )
    expect(reused.response.status).toBe(409)
  })
  it('returns the existing revision for a no-op without creating commits', async () => {
    const { response, fake } = await publish({ ...payload(), content: defaultContent })
    expect(await response.json()).toMatchObject({ sha: head, state: 'committed' })
    expect(fake.writes).toHaveLength(0)
  })
  it('publishes receipt-backed image paths and rejects tampered, expired or other-account receipts', async () => {
    const name = `cms-${randomUUID()}.webp`
    const asset = {
      kind: 'asset',
      id: '42',
      sha: 'd'.repeat(40),
      name,
      path: `public/images/${name}`,
      width: 10,
      height: 12,
    }
    const body = { ...payload(), assets: [await seal(asset, env.ADMIN_SESSION_SECRET, 3600)] }
    body.content.media[name] = { width: 10, height: 12, alt: 'New photo' }
    const success = await publish(body)
    expect(success.response.status).toBe(200)
    const newTree = success.fake.writes.find((write) => write.path.endsWith('/git/trees'))!
    expect(newTree.body.tree).toContainEqual({
      path: `public/images/${name}`,
      mode: '100644',
      type: 'blob',
      sha: asset.sha,
    })
    for (const receipt of [
      body.assets[0] + 'tampered',
      await seal(asset, env.ADMIN_SESSION_SECRET, -1),
      await seal({ ...asset, id: '99' }, env.ADMIN_SESSION_SECRET, 3600),
      await seal({ ...asset, path: '.env' }, env.ADMIN_SESSION_SECRET, 3600),
    ]) {
      const result = await publish({ ...body, assets: [receipt] })
      expect(result.response.status).toBe(400)
      expect(result.fake.writes).toHaveLength(0)
    }
  })
  it('rejects a branch race without force or a second commit and keeps uncertain operation identity', async () => {
    for (const status of [422, 500]) {
      const fake = github()
      const fetcher = vi.fn(async (url: string | URL | Request, init?: RequestInit) =>
        init?.method === 'PATCH' ? json({}, status) : fake.fetcher(url, init),
      ) as typeof fetch
      const body = payload()
      const result = await publish(body, { ...fake, fetcher })
      expect(result.response.status).toBe(status === 422 ? 409 : 503)
      const data = await result.response.json()
      expect(data.code).toBe(status === 422 ? 'CONFLICT' : 'PUBLISH_UNCERTAIN')
      expect(fake.writes.filter((write) => write.path.endsWith('/git/commits'))).toHaveLength(1)
    }
  })
  it('refuses unsupported client schema versions and oversized JSON', async () => {
    expect(
      (await publish({ ...payload(), content: { ...defaultContent, schemaVersion: 2 } })).response
        .status,
    ).toBe(426)
    expect((await publish({ ...payload(), padding: 'x'.repeat(500 * 1024) })).response.status).toBe(
      413,
    )
  })
  it('marks live only from the exact production marker sha', async () => {
    const operationId = randomUUID()
    for (const [marker, state] of [
      [commit, 'live'],
      [head, 'pending'],
    ] as const) {
      const response = await handleAdmin(
        await request(`publication&sha=${commit}&operationId=${operationId}`),
        env,
        github({ current: commit, marker, status: 'success' }).fetcher,
      )
      expect(await response.json()).toMatchObject({ sha: commit, state })
    }
  })
  it('handles failed, superseded and unavailable polls without claiming production success', async () => {
    const operationId = randomUUID()
    for (const [fake, state] of [
      [github({ current: commit, status: 'failure' }), 'failed'],
      [github({ current: head }), 'pending'],
      [github({ current: tree, marker: tree }), 'superseded'],
    ] as const) {
      const response = await handleAdmin(
        await request(`publication&sha=${commit}&operationId=${operationId}`),
        env,
        fake.fetcher,
      )
      expect(await response.json()).toMatchObject({ state })
    }
    const fake = github()
    const fetcher = vi.fn(async (url: string | URL | Request, init?: RequestInit) =>
      String(url).endsWith('/user')
        ? fake.fetcher(url, init)
        : Promise.reject(new Error('offline')),
    ) as typeof fetch
    const response = await handleAdmin(
      await request(`publication&sha=${commit}&operationId=${operationId}`),
      env,
      fetcher,
    )
    expect(await response.json()).toMatchObject({ state: 'committed' })
  })
})
