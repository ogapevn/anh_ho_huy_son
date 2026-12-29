// @vitest-environment node
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { expect, it } from 'vitest'

it('rejects a prerender route escaping the dist directory before writing its HTML', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'minolux-prerender-'))
  try {
    await mkdir(join(directory, '.prerender'))
    await mkdir(join(directory, 'dist', '.vite'), { recursive: true })
    await writeFile(join(directory, 'package.json'), ' {"type":"module"}')
    await writeFile(
      join(directory, '.prerender', 'entry-server.js'),
      `export const site={origin:''}; export const prerenderRoutes=['/../escaped']; export const render=()=>'<main></main>'; export const getMetadata=()=>({title:'Test',description:'Test'});`,
    )
    await writeFile(
      join(directory, 'dist', 'index.html'),
      '<title>Test</title><!--page-meta--><div id="root"></div>',
    )
    await writeFile(join(directory, 'dist', '.vite', 'manifest.json'), '{}')
    const result = spawnSync(process.execPath, [resolve('scripts/prerender.mjs')], {
      cwd: directory,
      encoding: 'utf8',
    })
    expect(result.status).toBe(1)
    await expect(readFile(join(directory, 'escaped', 'index.html'))).rejects.toMatchObject({
      code: 'ENOENT',
    })
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})
