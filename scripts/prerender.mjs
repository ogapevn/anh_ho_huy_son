import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const { render, getMetadata, prerenderRoutes, site } = await import(
  pathToFileURL(resolve('.prerender/entry-server.js')).href
)
const template = await readFile('dist/index.html', 'utf8')
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
const stylesheets = [...new Set(Object.values(manifest).flatMap((entry) => entry.css || []))]
const extraStyles = stylesheets
  .filter((path) => !template.includes(path))
  .map((path) => `<link rel="stylesheet" href="/${path}" />`)
  .join('')
const escape = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
await writeFile(
  'dist/app-shell.html',
  template.replace('<!--page-meta-->', '<meta name="robots" content="noindex, nofollow" />'),
)
await mkdir('dist/admin', { recursive: true })
await writeFile(
  'dist/admin/index.html',
  template
    .replace(/<title>.*?<\/title>/, '<title>Quản trị nội dung | MINOLUX</title>')
    .replace('<!--page-meta-->', '<meta name="robots" content="noindex, nofollow" />'),
)
await mkdir('dist/.well-known', { recursive: true })
await writeFile(
  'dist/.well-known/minolux-build.json',
  JSON.stringify({
    sha: /^[a-f0-9]{40}$/i.test(process.env.VERCEL_GIT_COMMIT_SHA || '')
      ? process.env.VERCEL_GIT_COMMIT_SHA
      : null,
    environment: process.env.VERCEL_ENV || 'local',
  }) + '\n',
)
if (site.origin) {
  const url = new URL(site.origin)
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== '/'
  )
    throw new Error('VITE_SITE_URL must be an HTTP(S) origin without credentials, a path or query.')
}
for (const route of [...prerenderRoutes, '/404']) {
  const outputRoot = resolve('dist')
  const path = resolve(outputRoot, `.${route}`)
  if (
    !/^\/(?:[\w-]+(?:\/[\w-]+)*)?$/.test(route) ||
    (path !== outputRoot && !path.startsWith(outputRoot + sep)) ||
    /^\/(?:api|admin|assets)(?:\/|$)/.test(route)
  )
    throw new Error('Invalid prerender output route')
  const metadata = getMetadata(route)
  const title = `${metadata.title} | ${site.name}`
  const html = await render(route)
  if (
    html.includes('loading-page') ||
    html.includes('<div hidden id="S:') ||
    html.includes('<script>')
  )
    throw new Error(`Route ${route} still contains a client-dependent streaming shell`)
  const canonical = site.origin
    ? `<link rel="canonical" href="${escape(site.origin + route)}" />`
    : ''
  const openGraph = `<meta property="og:type" content="website" /><meta property="og:title" content="${escape(title)}" /><meta property="og:description" content="${escape(metadata.description)}" />${metadata.image && site.origin ? `<meta property="og:image" content="${escape(site.origin + metadata.image)}" />` : ''}`
  const document = template
    .replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`)
    .replace(
      '<!--page-meta-->',
      `<meta name="description" content="${escape(metadata.description)}" /><meta name="robots" content="${metadata.noindex || !site.origin ? 'noindex, nofollow' : 'index, follow'}" />${canonical}${openGraph}${extraStyles}`,
    )
    .replace('<div id="root"></div>', `<div id="root" data-route="${escape(route)}">${html}</div>`)
  await mkdir(path, { recursive: true })
  await writeFile(`${path}/index.html`, document)
  if (route === '/404') await writeFile('dist/404.html', document)
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${
  site.origin
    ? prerenderRoutes
        .filter((route) => !getMetadata(route).noindex)
        .map((route) => `<url><loc>${escape(site.origin + route)}</loc></url>`)
        .join('')
    : ''
}</urlset>`
await writeFile('dist/sitemap.xml', sitemap)
await writeFile(
  'dist/robots.txt',
  site.origin
    ? `User-agent: *\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /bao-hanh\nDisallow: /mau-da-luu\nDisallow: /phoi-mau/phuong-an/\nSitemap: ${site.origin}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n',
)
const connectOrigin = site.apiUrl
  ? new URL(site.apiUrl, site.origin || 'http://localhost').origin
  : ''
await writeFile(
  'dist/_headers',
  `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' ${connectOrigin}; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'\n/bao-hanh/*\n  Cache-Control: no-store\n`,
)
await rm('.prerender', { recursive: true, force: true })
console.log(
  `Prerendered ${prerenderRoutes.length} routes and the 404 page.${site.origin ? '' : ' Preview build: indexing disabled until VITE_SITE_URL is set.'}`,
)
