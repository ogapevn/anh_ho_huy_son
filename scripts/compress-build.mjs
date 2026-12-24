import { readdir, readFile, writeFile } from 'node:fs/promises'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

async function compress(directory) {
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const path = `${directory}/${item.name}`
    if (item.isDirectory()) await compress(path)
    else if (/\.(html|js|css|json|svg|xml|txt)$/.test(item.name)) {
      const input = await readFile(path)
      if (input.byteLength < 512) continue
      await writeFile(
        `${path}.br`,
        brotliCompressSync(input, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } }),
      )
      await writeFile(`${path}.gz`, gzipSync(input, { level: 9 }))
    }
  }
}
await compress('dist')
console.log('Prepared Brotli and gzip variants for static text assets.')
