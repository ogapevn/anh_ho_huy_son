import { loadEnv } from 'vite'
import type { Plugin, ViteDevServer } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

export function adminApi(): Plugin {
  let env: NodeJS.ProcessEnv = {}
  let dev: ViteDevServer | undefined
  const middleware = async (
    request: IncomingMessage,
    response: ServerResponse,
    next: () => void,
  ) => {
    if (new URL(request.url ?? '/', 'http://localhost').pathname !== '/api/admin') return next()
    try {
      const module = dev
        ? await dev.ssrLoadModule('/api/admin.ts')
        : await import(pathToFileURL(resolve('.admin-server/admin.js')).href)
      await module.handleNodeAdmin(request, response, env)
    } catch {
      response.statusCode = 503
      response.setHeader('Content-Type', 'application/json')
      response.setHeader('Cache-Control', 'no-store')
      response.end(
        JSON.stringify({
          error: 'API quản trị chưa khởi động được. Kiểm tra cấu hình server.',
          code: 'API_UNAVAILABLE',
        }),
      )
    }
  }
  return {
    name: 'minolux-admin-api',
    configResolved(config) {
      env = { ...process.env, ...loadEnv(config.mode, config.root, '') }
    },
    configureServer(server) {
      dev = server
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}
