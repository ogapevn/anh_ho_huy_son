import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'

const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
}

function preferredEncoding(header: string) {
  const accepted = new Map(
    header
      .toLowerCase()
      .split(',')
      .map((part) => {
        const [name, ...parameters] = part.trim().split(';')
        const quality = parameters
          .map((value) => value.trim())
          .find((value) => value.startsWith('q='))
        const number = quality === undefined ? 1 : Number(quality.slice(2))
        return [name, Number.isFinite(number) && number >= 0 && number <= 1 ? number : 0] as const
      }),
  )
  const quality = (name: string) => accepted.get(name) ?? accepted.get('*') ?? 0
  return ['br', 'gzip']
    .filter((name) => quality(name) > 0)
    .sort((a, b) => quality(b) - quality(a))[0]
}

export function serveCompressed(
  file: string,
  request: IncomingMessage,
  response: ServerResponse,
): boolean {
  const type = contentTypes[extname(file)]
  if (!type || request.headers.range || !existsSync(file) || !statSync(file).isFile()) return false
  const encoding = preferredEncoding(request.headers['accept-encoding'] || '')
  const compressed = `${file}.${encoding === 'br' ? 'br' : 'gz'}`
  const useCompression = Boolean(encoding && existsSync(compressed))
  const representation = useCompression ? compressed : file
  response.setHeader('Content-Type', type)
  if (useCompression && encoding) response.setHeader('Content-Encoding', encoding)
  response.setHeader('Content-Length', statSync(representation).size)
  response.setHeader('Vary', 'Accept-Encoding')
  response.setHeader('Cache-Control', 'no-cache')
  if (request.method === 'HEAD') response.end()
  else
    createReadStream(representation)
      .on('error', () => response.destroy())
      .pipe(response)
  return true
}
