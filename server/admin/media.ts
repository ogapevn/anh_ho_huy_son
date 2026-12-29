import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import type { OutputInfo } from 'sharp'
import { z } from 'zod'
import { AdminError, readBoundedBody, seal, unseal } from './security.ts'
import type { AdminConfig } from './security.ts'
import type { Session } from './auth.ts'
import { GitHub } from './github.ts'
import type { ManagedContent } from '../../src/content/managed-schema.ts'

const receiptSchema = z.object({
  kind: z.literal('asset'),
  id: z.string(),
  sha: z.string().regex(/^[a-f\d]{40}$/),
  name: z.string().regex(/^cms-[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}\.webp$/),
  path: z.string(),
  width: z.number().int().positive().max(1600),
  height: z.number().int().positive().max(1600),
})
export type AssetReceipt = z.infer<typeof receiptSchema>

export async function uploadImage(
  request: Request,
  session: Session,
  config: AdminConfig,
  github: GitHub,
): Promise<{
  image: { name: string; width: number; height: number; alt: string }
  receipt: string
}> {
  const mime = request.headers.get('content-type')?.toLowerCase()
  const expected = { 'image/png': 'png', 'image/jpeg': 'jpeg', 'image/webp': 'webp' }[mime ?? '']
  if (!expected)
    throw new AdminError(415, 'Chỉ chấp nhận ảnh PNG, JPEG hoặc WebP.', 'INVALID_IMAGE')
  const raw = await readBoundedBody(request, 2 * 1024 * 1024)
  let output: { data: Buffer; info: OutputInfo }
  try {
    const metadata = await sharp(raw, { limitInputPixels: 24_000_000, animated: true }).metadata()
    if (
      metadata.format !== expected ||
      !metadata.width ||
      !metadata.height ||
      metadata.width * metadata.height > 24_000_000 ||
      (metadata.pages ?? 1) > 1
    )
      throw new Error('Invalid image')
    output = await sharp(raw, { limitInputPixels: 24_000_000 })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer({ resolveWithObject: true })
  } catch {
    throw new AdminError(
      400,
      'Ảnh không hợp lệ, sai định dạng, ảnh động hoặc vượt giới hạn 24 megapixel.',
      'INVALID_IMAGE',
    )
  }
  const name = `cms-${randomUUID()}.webp`
  const sha = await github.blob(output.data.toString('base64'), 'base64')
  const { width, height } = output.info
  const receipt = await seal(
    { kind: 'asset', id: session.id, sha, name, path: `public/images/${name}`, width, height },
    config.secret,
    24 * 3600,
  )
  return { image: { name, width, height, alt: '' }, receipt }
}

export async function verifyAssets(
  tokens: string[],
  content: ManagedContent,
  baseline: ManagedContent,
  session: Session,
  config: AdminConfig,
): Promise<AssetReceipt[]> {
  const receipts: AssetReceipt[] = []
  const byName = new Map<string, AssetReceipt>()
  for (const token of tokens) {
    const result = receiptSchema.safeParse(await unseal(token, config.secret, 'asset'))
    if (
      !result.success ||
      result.data.id !== session.id ||
      result.data.path !== `public/images/${result.data.name}` ||
      byName.has(result.data.name)
    )
      throw new AdminError(
        400,
        'Biên nhận ảnh không hợp lệ, trùng lặp hoặc đã hết hạn. Hãy tải lại ảnh.',
        'INVALID_ASSET',
      )
    byName.set(result.data.name, result.data)
    receipts.push(result.data)
  }
  for (const [name, image] of Object.entries(content.media)) {
    const existing = baseline.media[name]
    if (existing) {
      if (image.width !== existing.width || image.height !== existing.height)
        throw new AdminError(
          400,
          'Không được thay đổi kích thước khai báo của ảnh hiện có.',
          'INVALID_ASSET',
        )
      continue
    }
    const receipt = byName.get(name)
    if (!receipt || receipt.width !== image.width || receipt.height !== image.height)
      throw new AdminError(
        400,
        'Ảnh mới phải có biên nhận tải lên và kích thước hợp lệ.',
        'INVALID_ASSET',
      )
  }
  if (
    receipts.some(
      (receipt) =>
        !Object.hasOwn(content.media, receipt.name) || Object.hasOwn(baseline.media, receipt.name),
    )
  )
    throw new AdminError(400, 'Biên nhận không khớp với ảnh mới trong nội dung.', 'INVALID_ASSET')
  return receipts
}
