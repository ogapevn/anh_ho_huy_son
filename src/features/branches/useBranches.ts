import { useEffect, useState } from 'react'
import { useCatalog, useSite } from '../../content/content-context'
import imageManifest from '../../content/image-manifest.json' with { type: 'json' }
import type { Branch } from '../../content/types'
import { ApiError, requestJson } from '../../services/api'
import { isRecord } from '../../services/storage'

export function isBranch(value: unknown): value is Branch {
  if (
    !isRecord(value) ||
    typeof value.slug !== 'string' ||
    !/^[a-z0-9-]{1,100}$/.test(value.slug) ||
    !['name', 'province', 'image', 'description'].every(
      (key) => typeof value[key] === 'string' && String(value[key]).length <= 2000,
    ) ||
    typeof value.demonstration !== 'boolean' ||
    !['coastal', 'urban', 'highland'].includes(String(value.area))
  )
    return false
  const file = `${value.image}${String(value.image).includes('.') ? '' : '.jpg'}`
  return (
    Object.hasOwn(imageManifest, file) &&
    ['address', 'phone', 'hours'].every(
      (key) => value[key] === undefined || typeof value[key] === 'string',
    )
  )
}

export function useBranches(slug?: string) {
  const { branches } = useCatalog()
  const site = useSite()
  const path = slug ? `/branches/${encodeURIComponent(slug)}` : '/branches'
  const [version, setVersion] = useState(0)
  const [response, setResponse] = useState<{
    key: string
    version: number
    data: Branch[]
    error?: string
    status?: number
  }>()
  useEffect(() => {
    if (!site.apiUrl) return
    const controller = new AbortController()
    requestJson(path, { signal: controller.signal })
      .then((value) => {
        const data = slug ? [value] : value
        if (!Array.isArray(data) || data.length > 10_000 || !data.every(isBranch))
          throw new ApiError('Thông tin chi nhánh trả về không hợp lệ.')
        if (!controller.signal.aborted) setResponse({ key: path, version, data })
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setResponse({
            key: path,
            version,
            data: [],
            error: cause instanceof Error ? cause.message : 'Không tải được chi nhánh.',
            status: cause instanceof ApiError ? cause.status : 0,
          })
      })
    return () => controller.abort()
  }, [path, slug, version, site.apiUrl])
  const current = response?.key === path && response.version === version ? response : undefined
  return {
    data: site.apiUrl
      ? current?.data || []
      : branches.filter((branch) => !slug || branch.slug === slug),
    loading: Boolean(site.apiUrl && !current),
    error: current?.error,
    status: current?.status,
    retry: () => setVersion((value) => value + 1),
  }
}
