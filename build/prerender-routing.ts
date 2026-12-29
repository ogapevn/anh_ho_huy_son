import { existsSync } from 'node:fs'
import { extname, relative, resolve, sep } from 'node:path'
import type { Plugin } from 'vite'
import { serveCompressed } from './preview-compression.ts'

function pagePath(raw: string | undefined) {
  try {
    const url = new URL(raw || '/', 'http://localhost')
    const path = decodeURIComponent(url.pathname)
    if (path.includes('\\') || path.includes('\0') || path.split('/').includes('..'))
      return undefined
    return { path, query: url.search }
  } catch {
    return undefined
  }
}

export function prerenderRouting(): Plugin {
  return {
    name: 'minolux-prerender-routing',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (
          !['GET', 'HEAD'].includes(request.method || '') ||
          !request.headers.accept?.includes('text/html')
        )
          return next()
        const page = pagePath(request.url)
        if (!page) {
          response.statusCode = 400
          response.end('Invalid URL')
          return
        }
        if (!page.path.startsWith('/api/') && !extname(page.path))
          request.url = `/index.html${page.query}`
        next()
      })
    },
    configurePreviewServer(server) {
      const directory = resolve(server.config.root, server.config.build.outDir)
      server.middlewares.use((request, response, next) => {
        if (!['GET', 'HEAD'].includes(request.method || '')) return next()
        const accepts = request.headers.accept || ''
        if (!accepts.includes('text/html') && accepts !== '*/*') return next()
        const page = pagePath(request.url)
        if (!page) {
          response.statusCode = 400
          response.end('Invalid URL')
          return
        }
        if (extname(page.path)) return next()
        const file = resolve(directory, `.${page.path}`, 'index.html')
        if (existsSync(file))
          request.url = `/${relative(directory, file).split(sep).join('/')}${page.query}`
        else if (
          /^\/(bao-hanh\/phieu|phoi-mau\/phuong-an)\//.test(page.path) ||
          page.path === '/admin' ||
          page.path.startsWith('/admin/')
        )
          request.url = `/app-shell.html${page.query}`
        else {
          request.url = '/404.html'
          response.statusCode = 404
        }
        next()
      })
      server.middlewares.use((request, response, next) => {
        if (!['GET', 'HEAD'].includes(request.method || '')) return next()
        const page = pagePath(request.url)
        if (!page) return next()
        const file = resolve(directory, `.${page.path}`)
        if (!serveCompressed(file, request, response)) next()
      })
    },
  }
}
