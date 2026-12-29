import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Admin from '../src/features/admin/Admin'
import { defaultContent } from '../src/content/managed-content'

const session = {
  configured: true,
  authenticated: true,
  user: { id: '42', login: 'editor' },
  csrfToken: 'test-csrf',
}
function json(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}
let requests: { action: string; body?: unknown; csrf: string | null }[] = []
function server(publish?: (body: unknown) => Promise<Response>) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input), 'https://minolux.test')
      const action = url.searchParams.get('action') || ''
      const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
      requests.push({ action, body, csrf: new Headers(init?.headers).get('X-CSRF-Token') })
      if (action === 'session') return json(session)
      if (action === 'content') return json({ content: defaultContent, revision: 'base-revision' })
      if (action === 'publish' && publish) return publish(body)
      if (action === 'publication') return json({ sha: 'new-sha', state: 'pending' })
      if (action === 'logout') return json({ ok: true })
      return json({ error: 'Unexpected request' }, 500)
    }),
  )
}
async function brand() {
  await screen.findByRole('button', { name: 'Thương hiệu & menu' })
  await userEvent.click(screen.getByRole('button', { name: 'Thương hiệu & menu' }))
  return screen.findByRole('textbox', { name: 'Tên thương hiệu' })
}
async function publishPage() {
  await userEvent.click(screen.getByRole('button', { name: 'Xuất bản' }))
}
beforeEach(() => {
  requests = []
  server()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('admin editing', () => {
  it('offers a clearly labelled demo without requesting content when configuration is missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        json({ configured: false, authenticated: false, missing: ['ADMIN_ORIGIN'] }),
      ),
    )
    render(<Admin />)
    await userEvent.click(await screen.findByRole('button', { name: 'Xem giao diện quản trị' }))
    expect(await screen.findByText('Xem thử')).toBeInTheDocument()
    await publishPage()
    expect(screen.getByRole('button', { name: 'Xuất bản lên GitHub' })).toBeDisabled()
  })

  it('edits public content through forms, exposes inherited contact fields and saves a scoped local draft', async () => {
    render(<Admin />)
    const name = await brand()
    fireEvent.change(name, { target: { value: 'Thương hiệu mới' } })
    expect(screen.getByRole('textbox', { name: 'Email liên hệ' })).toHaveValue('')
    await waitFor(() => {
      const saved = Object.keys(localStorage)
        .map((key) => localStorage.getItem(key) || '')
        .join('')
      expect(saved).toContain('Thương hiệu mới')
      expect(saved).not.toContain('test-csrf')
    })
    expect(screen.getByText('Có thay đổi chưa xuất bản')).toBeInTheDocument()
  })

  it('blocks invalid content and focuses the exact failing form field', async () => {
    render(<Admin />)
    fireEvent.change(await brand(), { target: { value: '' } })
    await publishPage()
    expect(screen.getByRole('button', { name: 'Xuất bản lên GitHub' })).toBeDisabled()
    const errors = screen.getByRole('region', { name: 'Lỗi nội dung' })
    await userEvent.click(within(errors).getByRole('button', { name: /site.name/ }))
    expect(await screen.findByRole('textbox', { name: 'Tên thương hiệu' })).toHaveFocus()
  })

  it('keeps a conflicted draft and never force retries or discards it', async () => {
    server(async () =>
      json({ error: 'Nội dung đã thay đổi trên GitHub.', code: 'revision_conflict' }, 409),
    )
    render(<Admin />)
    fireEvent.change(await brand(), { target: { value: 'Bản nháp giữ lại' } })
    await publishPage()
    await userEvent.click(screen.getByRole('button', { name: 'Xuất bản lên GitHub' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/Nội dung đã thay đổi/)
    expect(screen.getByRole('button', { name: 'Tải bản đã xuất bản' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Thương hiệu & menu' }))
    expect(screen.getByRole('textbox', { name: 'Tên thương hiệu' })).toHaveValue('Bản nháp giữ lại')
  })

  it('reuses the same operation and exact payload after an uncertain network failure', async () => {
    let first = true
    server(async () => {
      if (first) {
        first = false
        throw new TypeError('Network lost')
      }
      return json({
        sha: 'new-sha',
        url: 'https://github.com/example/repo/commit/new-sha',
        operationId: 'same',
        state: 'committed',
      })
    })
    render(<Admin />)
    fireEvent.change(await brand(), { target: { value: 'Bản mới' } })
    await publishPage()
    await userEvent.click(screen.getByRole('button', { name: 'Xuất bản lên GitHub' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Thử lại thao tác cũ' }))
    await screen.findByRole('heading', { name: 'Đã cập nhật source — đang chờ Vercel' })
    const published = requests.filter((item) => item.action === 'publish')
    expect(published).toHaveLength(2)
    expect(published[0].body).toEqual(published[1].body)
    expect(published[0].csrf).toBe('test-csrf')
    expect(screen.queryByText('Website đã cập nhật')).not.toBeInTheDocument()
  })

  it('searches page copy by key and value without exposing every field at once', async () => {
    render(<Admin />)
    await screen.findByRole('button', { name: 'Các trang' })
    await userEvent.click(screen.getByRole('button', { name: 'Các trang' }))
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Tìm nội dung trang' }),
      'components.layout.Footer.18',
    )
    expect(screen.getByRole('textbox', { name: 'components.layout.Footer.18' })).toHaveValue(
      '© 2026 MINOLUX. ',
    )
    expect(
      screen.queryByRole('textbox', { name: 'components.layout.Header.1' }),
    ).not.toBeInTheDocument()
  })
  it('keeps a newer remote revision out of the draft base after publishing', async () => {
    let contentReads = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const action = new URL(String(input), 'https://minolux.test').searchParams.get('action')
        if (action === 'session') return json(session)
        if (action === 'content') {
          contentReads++
          return json({
            content: defaultContent,
            revision: contentReads === 1 ? 'base-revision' : 'someone-else-sha',
          })
        }
        if (action === 'publish') return json({ sha: 'our-sha', state: 'committed' })
        return json({ error: 'Unexpected request' }, 500)
      }),
    )
    render(<Admin />)
    fireEvent.change(await brand(), { target: { value: 'Our changes' } })
    await publishPage()
    await userEvent.click(screen.getByRole('button', { name: 'Xuất bản lên GitHub' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/revision mới hơn/)
    expect(screen.getByRole('button', { name: 'Xuất bản lên GitHub' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Thương hiệu & menu' }))
    expect(screen.getByRole('textbox', { name: 'Tên thương hiệu' })).toHaveValue('Our changes')
  })

  it('restores a draft on the same revision without restoring authentication tokens', async () => {
    const first = render(<Admin />)
    fireEvent.change(await brand(), { target: { value: 'Saved draft' } })
    await waitFor(() => expect(Object.values(localStorage).join('')).toContain('Saved draft'))
    first.unmount()
    render(<Admin />)
    expect(await brand()).toHaveValue('Saved draft')
    expect(screen.getByRole('status')).toHaveTextContent(/khôi phục/)
  })

  it('recovers the exact unresolved operation restored from an older revision after reload', async () => {
    const content = {
      ...defaultContent,
      site: { ...defaultContent.site, name: 'Recovered publication' },
    }
    const operation = {
      content,
      revision: 'older-revision',
      operationId: '5a224ccb-6de4-448f-84c0-58880bcdac93',
      message: 'Original frozen publication message',
      assets: [],
    }
    localStorage.setItem(
      'minolux.admin.draft.42.older-revision',
      JSON.stringify({
        revision: 'older-revision',
        base: defaultContent,
        content,
        receipts: {},
        operation,
        savedAt: '2026-12-29T00:00:00.000Z',
      }),
    )
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const action =
          new URL(String(input), 'https://minolux.test').searchParams.get('action') || ''
        const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
        requests.push({ action, body, csrf: new Headers(init?.headers).get('X-CSRF-Token') })
        if (action === 'session') return json(session)
        if (action === 'content') return json({ content, revision: 'recovered-sha' })
        if (action === 'publish')
          return json({ sha: 'recovered-sha', operationId: operation.operationId, state: 'live' })
        return json({ error: 'Unexpected request' }, 500)
      }),
    )
    render(<Admin />)
    await userEvent.click(await screen.findByRole('button', { name: 'Khôi phục nháp cũ' }))
    await publishPage()
    await userEvent.click(screen.getByRole('button', { name: 'Thử lại thao tác cũ' }))
    expect(await screen.findByRole('heading', { name: 'Website đã cập nhật' })).toBeInTheDocument()
    const recovered = requests.filter((item) => item.action === 'publish')
    expect(recovered).toHaveLength(1)
    expect(recovered[0].body).toEqual(operation)
    expect(recovered[0].csrf).toBe('test-csrf')
  })

  it('blocks a restored older revision draft that has no unresolved operation', async () => {
    const content = { ...defaultContent, site: { ...defaultContent.site, name: 'Older draft' } }
    localStorage.setItem(
      'minolux.admin.draft.42.older-revision',
      JSON.stringify({
        revision: 'older-revision',
        base: defaultContent,
        content,
        receipts: {},
        operation: null,
        savedAt: '2026-12-29T00:00:00.000Z',
      }),
    )
    render(<Admin />)
    await userEvent.click(await screen.findByRole('button', { name: 'Khôi phục nháp cũ' }))
    await publishPage()
    expect(screen.getByRole('button', { name: 'Xuất bản lên GitHub' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Thử lại thao tác cũ' })).not.toBeInTheDocument()
    expect(requests.filter((item) => item.action === 'publish')).toHaveLength(0)
  })

  it('resends preview content only for the ready message from the current iframe and origin', async () => {
    render(<Admin />)
    await brand()
    await userEvent.click(screen.getByRole('button', { name: 'Xem trước' }))
    const frame = screen.getByTitle('Website với nội dung nháp')
    if (!(frame instanceof HTMLIFrameElement)) throw new Error('Expected preview iframe')
    const post = vi.spyOn(frame.contentWindow!, 'postMessage')
    const nonce = new URL(frame.src).searchParams.get('nonce')
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://evil.test',
        source: frame.contentWindow,
        data: { type: 'minolux-preview-ready', nonce },
      }),
    )
    expect(post).not.toHaveBeenCalled()
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: location.origin,
        source: frame.contentWindow,
        data: { type: 'minolux-preview-ready', nonce },
      }),
    )
    expect(post).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'minolux-admin-preview',
        nonce,
        content: expect.objectContaining({ schemaVersion: 1 }),
      }),
      location.origin,
    )
  })
  it('adds products from a valid template and can reorder and remove them through forms', async () => {
    render(<Admin />)
    await screen.findByRole('button', { name: 'Sản phẩm' })
    await userEvent.click(screen.getByRole('button', { name: 'Sản phẩm' }))
    const collection = screen.getByRole('region', { name: 'Sản phẩm' })
    const before = collection.querySelectorAll(':scope > details').length
    await userEvent.click(within(collection).getByRole('button', { name: 'Thêm sản phẩm' }))
    expect(collection.querySelectorAll(':scope > details')).toHaveLength(before + 1)
    const last = collection.querySelectorAll(':scope > details')[before]
    const summary = last.querySelector('summary')
    if (!summary || !(last instanceof HTMLElement)) throw new Error('Missing new product')
    await userEvent.click(summary)
    await userEvent.click(
      within(last).getByRole('button', { name: `Đưa Sản phẩm ${before + 1} lên` }),
    )
    const moved = collection.querySelectorAll(':scope > details')[before - 1]
    if (!(moved instanceof HTMLElement)) throw new Error('Missing moved product')
    const movedSummary = moved.querySelector('summary')
    if (movedSummary) await userEvent.click(movedSummary)
    await userEvent.click(within(moved).getAllByRole('button', { name: 'Xóa mục' })[0])
    expect(collection.querySelectorAll(':scope > details')).toHaveLength(before)
    expect(screen.queryByRole('region', { name: 'Lỗi nội dung' })).not.toBeInTheDocument()
  })

  it('adds an uploaded image without a name metadata field and publishes its receipt with content', async () => {
    vi.stubGlobal(
      'URL',
      class extends URL {
        static createObjectURL() {
          return 'blob:local-preview'
        }
        static revokeObjectURL() {}
      },
    )
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const action =
          new URL(String(input), 'https://minolux.test').searchParams.get('action') || ''
        const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
        requests.push({ action, body, csrf: new Headers(init?.headers).get('X-CSRF-Token') })
        if (action === 'session') return json(session)
        if (action === 'content')
          return json({ content: defaultContent, revision: 'base-revision' })
        if (action === 'media')
          return json({
            image: { name: 'cms-test.webp', width: 640, height: 480, alt: 'Ảnh mới' },
            receipt: 'signed-upload-receipt',
          })
        if (action === 'publish') return json({ sha: 'base-revision', state: 'live' })
        return json({ error: 'Unexpected request' }, 500)
      }),
    )
    render(<Admin />)
    await screen.findByRole('button', { name: 'Thư viện' })
    await userEvent.click(screen.getByRole('button', { name: 'Thư viện' }))
    await userEvent.upload(
      screen.getByLabelText('Tải ảnh mới'),
      new File(['image-bytes'], 'local.png', { type: 'image/png' }),
    )
    await screen.findByText(/Đã tải ảnh cms-test.webp/)
    await publishPage()
    await userEvent.click(screen.getByRole('button', { name: 'Xuất bản lên GitHub' }))
    await screen.findByRole('heading', { name: 'Website đã cập nhật' })
    const published = requests.find((item) => item.action === 'publish')?.body
    expect(published).toMatchObject({
      assets: ['signed-upload-receipt'],
      content: { media: { 'cms-test.webp': { width: 640, height: 480, alt: 'Ảnh mới' } } },
    })
    expect(JSON.stringify(published)).not.toContain('"name":"cms-test.webp"')
    expect(requests.find((item) => item.action === 'media')?.csrf).toBe('test-csrf')
  })

  it('reports live only after the matching publication is verified by the server', async () => {
    let contentReads = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const action = new URL(String(input), 'https://minolux.test').searchParams.get('action')
        if (action === 'session') return json(session)
        if (action === 'content')
          return json({
            content: defaultContent,
            revision: ++contentReads === 1 ? 'base-revision' : 'new-sha',
          })
        if (action === 'publish') return json({ sha: 'new-sha', state: 'committed' })
        if (action === 'publication') return json({ sha: 'new-sha', state: 'live' })
        return json({ error: 'Unexpected request' }, 500)
      }),
    )
    render(<Admin />)
    fireEvent.change(await brand(), { target: { value: 'Pending deploy' } })
    await publishPage()
    vi.useFakeTimers()
    fireEvent.click(screen.getByRole('button', { name: 'Xuất bản lên GitHub' }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1)
    })
    expect(screen.queryByRole('heading', { name: 'Website đã cập nhật' })).not.toBeInTheDocument()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })
    expect(screen.getByRole('heading', { name: 'Website đã cập nhật' })).toBeInTheDocument()
  })
})
