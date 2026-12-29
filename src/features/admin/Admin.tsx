import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { z } from 'zod'
import { defaultContent } from '../../content/managed-content'
import { contentSchema, type ManagedContent } from '../../content/managed-schema'
import { CopyEditor, FormEditor } from './FormEditor'
import { labels } from './labels'
import {
  AdminError,
  changedSections,
  contentResponseSchema,
  deleteImages,
  downloadDraft,
  draftKey,
  draftPrefix,
  fieldId,
  getValue,
  isRecord,
  loadImage,
  mediaResponseSchema,
  publicationSchema,
  readDrafts,
  request,
  sessionSchema,
  setValue,
  storeImage,
  type FieldIssue,
  type FieldPath,
  type Publication,
  type PublishPayload,
  type SavedDraft,
  type Session,
} from './model'
import './admin.css'
import InlineSurface from '../editor/InlineSurface'

const sections = [
  ['overview', 'Tổng quan'],
  ['site', 'Thương hiệu & menu'],
  ['hero', 'Trang chủ & banner'],
  ['copy', 'Các trang'],
  ['products', 'Sản phẩm'],
  ['stories', 'Câu chuyện'],
  ['regions', 'Vùng miền'],
  ['colors', 'Bảng màu'],
  ['spaces', 'Không gian'],
  ['branches', 'Chi nhánh'],
  ['media', 'Thư viện'],
  ['seo', 'SEO'],
  ['settings', 'Cài đặt'],
  ['publish', 'Xuất bản'],
] as const
const catalogSections = ['products', 'stories', 'regions', 'colors', 'spaces', 'branches']
interface Workspace {
  content: unknown
  base: ManagedContent
  revision: string
  receipts: Record<string, string>
  operation: PublishPayload | null
}
function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Không thể hoàn thành yêu cầu.'
}
function Dialog({
  title,
  children,
  close,
  wide = false,
}: {
  title: string
  children: ReactNode
  close: () => void
  wide?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const before = document.activeElement
    ref.current?.focus()
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
      if (event.key !== 'Tab') return
      const focusable = ref.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled),input,textarea,select,iframe,a[href]',
      )
      if (!focusable?.length) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === ref.current)
      ) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('keydown', key)
      if (before instanceof HTMLElement) before.focus()
    }
  }, [close])
  return (
    <div className="admin-overlay">
      <div
        className={`admin-dialog ${wide ? 'admin-dialog-wide' : ''}`}
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <div className="admin-dialog-title">
          <h2>{title}</h2>
          <button onClick={close} aria-label={`Đóng ${title}`}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
function Preview({
  content,
  images,
  close,
}: {
  content: ManagedContent
  images: Record<string, string>
  close: () => void
}) {
  const [nonce] = useState(() => crypto.randomUUID())
  const [path, setPath] = useState('/')
  const frame = useRef<HTMLIFrameElement>(null)
  const safePath =
    /^\/(?!\/)[\w/?.=&%#-]*$/.test(path) && !path.includes('..') && !path.startsWith('/admin')
      ? path
      : '/'
  const post = useCallback(
    () =>
      frame.current?.contentWindow?.postMessage(
        { type: 'minolux-admin-preview', nonce, content, images, path: safePath },
        location.origin,
      ),
    [nonce, content, images, safePath],
  )
  useEffect(() => {
    post()
    const ready = (event: MessageEvent<unknown>) => {
      if (
        event.origin !== location.origin ||
        event.source !== frame.current?.contentWindow ||
        !isRecord(event.data) ||
        event.data.type !== 'minolux-preview-ready' ||
        event.data.nonce !== nonce
      )
        return
      post()
    }
    window.addEventListener('message', ready)
    return () => window.removeEventListener('message', ready)
  }, [post, nonce])
  return (
    <Dialog title="Xem trước bản nháp" close={close} wide>
      <label className="admin-preview-path">
        Đường dẫn xem trước
        <input
          value={path}
          onChange={(event) => setPath(event.target.value)}
          placeholder="/san-pham"
        />
      </label>
      {path !== safePath && <p className="admin-error">Chỉ nhập đường dẫn nội bộ của website.</p>}
      <p className="admin-hint">Bản nháp trên thiết bị này. Chưa xuất bản.</p>
      <iframe
        ref={frame}
        title="Website với nội dung nháp"
        sandbox="allow-scripts allow-same-origin"
        src={`/admin/preview?nonce=${nonce}`}
        onLoad={post}
      />
    </Dialog>
  )
}
export default function Admin({
  mode = 'panel',
  renderWebsite,
  onInlineReady,
  onInlineExit,
}: {
  mode?: 'panel' | 'inline'
  renderWebsite?: () => ReactNode
  onInlineReady?: () => void
  onInlineExit?: () => void
} = {}) {
  const [session, setSession] = useState<Session | null>(null)
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [section, setSection] = useState('overview')
  const [demo, setDemo] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [storageNotice, setStorageNotice] = useState('')
  const [serverIssues, setServerIssues] = useState<FieldIssue[]>([])
  const [conflict, setConflict] = useState(false)
  const [olderDraft, setOlderDraft] = useState<SavedDraft | null>(null)
  const [preview, setPreview] = useState(false)
  const [dialog, setDialog] = useState<'logout' | 'reload' | null>(null)
  const [publication, setPublication] = useState<Publication | null>(null)
  const [polling, setPolling] = useState(false)
  const pollDeadline = useRef(0)
  const [images, setImages] = useState<Record<string, string>>({})
  const files = useRef(new Map<string, Blob>())
  const objectUrls = useRef(new Set<string>())
  const [commitMessage, setCommitMessage] = useState('Cập nhật nội dung website')
  const [seoRoute, setSeoRoute] = useState('')
  const [copyFocus, setCopyFocus] = useState<{ key: string; id: string } | null>(null)
  const [mediaSearch, setMediaSearch] = useState('')
  const [mediaPage, setMediaPage] = useState(0)
  const [advanced, setAdvanced] = useState('')
  const [advancedError, setAdvancedError] = useState('')
  const lifetime = useRef(new AbortController())
  const savingEnabled = useRef(true)
  const [lastValid, setLastValid] = useState(defaultContent)
  const validation = useMemo(
    () => contentSchema.safeParse(workspace?.content),
    [workspace?.content],
  )
  const issues: FieldIssue[] = [
    ...(validation.success || !workspace
      ? []
      : validation.error.issues.map((issue) => ({
          path: issue.path.map((part) => (typeof part === 'number' ? part : String(part))),
          message: issue.message,
        }))),
    ...serverIssues,
  ]
  const changes = workspace ? changedSections(workspace.base, workspace.content) : []
  const dirty = changes.length > 0
  const locked = !!workspace?.operation || busy
  const mediaValue = getValue(workspace?.content, ['media'])
  const media = isRecord(mediaValue) ? mediaValue : {}
  const userId = session?.user?.id
  const inlineReady = mode === 'inline' && Boolean(workspace)
  useEffect(() => {
    if (inlineReady) onInlineReady?.()
  }, [inlineReady, onInlineReady])

  function registerImage(name: string, file: Blob) {
    files.current.set(name, file)
    const url = URL.createObjectURL(file)
    objectUrls.current.add(url)
    setImages((previous) => ({ ...previous, [name]: url }))
  }
  async function restoreImages(receipts: Record<string, string>, id: string, signal?: AbortSignal) {
    for (const name of Object.keys(receipts)) {
      try {
        const file = await loadImage(id, name)
        if (!signal?.aborted && file) registerImage(name, file)
        else if (!signal?.aborted)
          setStorageNotice(
            'Một số ảnh nháp không còn trên thiết bị. Hãy chọn lại ảnh và tải lại trước khi receipt hết hạn.',
          )
      } catch {
        if (!signal?.aborted)
          setStorageNotice(
            'Ảnh nháp chưa được khôi phục. Hãy chọn lại tệp trong Thư viện khi cần tải lại.',
          )
      }
    }
  }
  async function loadContent(activeSession: Session, signal?: AbortSignal, restore = true) {
    const remote = await request('content', contentResponseSchema, {}, signal)
    if (signal?.aborted) return
    let saved: SavedDraft | undefined
    if (restore && activeSession.user) {
      try {
        const drafts = readDrafts(activeSession.user.id)
        saved = drafts.find((draft) => draft.revision === remote.revision)
        setOlderDraft(drafts.find((draft) => draft.revision !== remote.revision) || null)
      } catch {
        setStorageNotice('Không thể đọc bộ nhớ trình duyệt. Dùng Xuất JSON để giữ bản nháp.')
      }
    }
    setWorkspace(
      saved
        ? { ...saved }
        : {
            content: remote.content,
            base: remote.content,
            revision: remote.revision,
            receipts: {},
            operation: null,
          },
    )
    if (saved) {
      setNotice('Đã khôi phục bản nháp trên trình duyệt này.')
      if (saved.operation)
        setError('Có thao tác xuất bản chưa xác định kết quả. Chỉ thử lại đúng thao tác cũ.')
      if (activeSession.user) void restoreImages(saved.receipts, activeSession.user.id, signal)
    }
  }
  useEffect(() => {
    const controller = new AbortController()
    lifetime.current = controller
    const urls = objectUrls.current
    void (async () => {
      try {
        const result = await request('session', sessionSchema, {}, controller.signal)
        if (controller.signal.aborted) return
        setSession(result)
        if (result.authenticated && result.user && result.csrfToken)
          await loadContent(result, controller.signal)
      } catch (failure) {
        if (!controller.signal.aborted) setError(messageOf(failure))
      }
    })()
    return () => {
      controller.abort()
      for (const url of urls) URL.revokeObjectURL(url)
    }
  }, [])
  useEffect(() => {
    if (!workspace || !userId || demo || !savingEnabled.current) return
    try {
      localStorage.setItem(
        draftKey(userId, workspace.revision),
        JSON.stringify({ ...workspace, savedAt: new Date().toISOString() }),
      )
    } catch {
      // Local storage failures must be visible so editors can export their draft.
      // oxlint-disable-next-line react/set-state-in-effect
      setStorageNotice(
        'Không thể lưu nháp trên trình duyệt. Xuất JSON để tránh mất thay đổi; ảnh nháp cần tải riêng.',
      )
    }
  }, [workspace, userId, demo])
  useEffect(() => {
    if (!dirty && !workspace?.operation) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty, workspace?.operation])
  useEffect(() => {
    if (!polling || !publication) return
    const controller = new AbortController()
    let timer: number
    const poll = async () => {
      if (Date.now() >= pollDeadline.current) {
        setPolling(false)
        setNotice('Đã dừng theo dõi sau 5 phút; trạng thái website chưa được xác nhận.')
        return
      }
      try {
        const result = await request(
          `publication&sha=${encodeURIComponent(publication.sha)}&operationId=${encodeURIComponent(publication.operationId || '')}`,
          publicationSchema,
          {},
          controller.signal,
        )
        if (controller.signal.aborted) return
        if (result.sha !== publication.sha)
          throw new Error('Trạng thái trả về không khớp commit đang theo dõi.')
        setPublication({ ...result, operationId: publication.operationId })
        if (['live', 'failed', 'superseded'].includes(result.state)) {
          setPolling(false)
          return
        }
        timer = window.setTimeout(poll, 5000)
      } catch (failure) {
        if (!controller.signal.aborted) {
          setPolling(false)
          setNotice(`Đã dừng theo dõi: ${messageOf(failure)} Có thể tiếp tục kiểm tra.`)
        }
      }
    }
    timer = window.setTimeout(poll, 5000)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [polling, publication])
  function edit(path: FieldPath, value: unknown) {
    if (locked) return
    if (validation.success) setLastValid(validation.data)
    setWorkspace((previous) =>
      previous
        ? {
            ...previous,
            content: setValue(
              previous.content,
              path,
              path.length === 0 &&
                isRecord(value) &&
                isRecord(value.media) &&
                isRecord(previous.content) &&
                isRecord(previous.content.media)
                ? { ...value, media: { ...previous.content.media, ...value.media } }
                : value,
            ),
          }
        : previous,
    )
    setServerIssues([])
    setNotice('')
  }
  function focusIssue(issue: FieldIssue) {
    const first = String(issue.path[0])
    const next = first === 'catalog' ? String(issue.path[1]) : first
    setSection(next)
    if (first === 'copy') setCopyFocus({ key: String(issue.path[1]), id: crypto.randomUUID() })
    if (first === 'media') {
      setMediaSearch(String(issue.path[1]))
      setMediaPage(0)
    }
    window.setTimeout(() => {
      const field = document.getElementById(fieldId(issue.path))
      let parent = field?.parentElement
      while (parent) {
        if (parent instanceof HTMLDetailsElement) parent.open = true
        parent = parent.parentElement
      }
      field?.focus()
      field?.scrollIntoView?.({ block: 'center' })
    }, 50)
  }
  async function submitPublish() {
    if (!workspace || !session?.csrfToken || demo || busy || conflict) return
    const parsed = contentSchema.safeParse(workspace.content)
    if (!parsed.success) {
      setSection('publish')
      return
    }
    const operation: PublishPayload = workspace.operation || {
      content: parsed.data,
      revision: workspace.revision,
      operationId: crypto.randomUUID(),
      message: commitMessage.trim() || 'Cập nhật nội dung website',
      assets: Object.values(workspace.receipts),
    }
    if (userId) {
      try {
        localStorage.setItem(
          draftKey(userId, workspace.revision),
          JSON.stringify({ ...workspace, operation, savedAt: new Date().toISOString() }),
        )
      } catch {
        setStorageNotice(
          'Không thể lưu mã thao tác trên thiết bị. Giữ trang này mở nếu kết nối bị gián đoạn; xuất JSON để giữ nội dung.',
        )
      }
    }
    setWorkspace((previous) => (previous ? { ...previous, operation } : previous))
    setBusy(true)
    setError('')
    setServerIssues([])
    try {
      const result = await request(
        'publish',
        publicationSchema,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrfToken },
          body: JSON.stringify(operation),
        },
        lifetime.current.signal,
      )
      if (lifetime.current.signal.aborted) return
      setPublication({ ...result, operationId: operation.operationId })
      setWorkspace((previous) =>
        previous ? { ...previous, operation: null, receipts: {} } : previous,
      )
      setNotice('Đã cập nhật source. Đang kiểm tra bản website production.')
      if (result.state === 'committed' || result.state === 'pending') {
        pollDeadline.current = Date.now() + 300_000
        setPolling(true)
      }
      try {
        const remote = await request('content', contentResponseSchema, {}, lifetime.current.signal)
        if (!lifetime.current.signal.aborted) {
          if (remote.revision !== result.sha) {
            setConflict(true)
            setError(
              'GitHub đã có revision mới hơn sau commit của bạn. Nháp được giữ để đối chiếu; hãy xuất JSON rồi tải bản đã xuất bản.',
            )
          } else
            setWorkspace((previous) =>
              previous
                ? { ...previous, base: remote.content, revision: remote.revision }
                : previous,
            )
        }
      } catch (failure) {
        if (!lifetime.current.signal.aborted)
          setNotice(
            `Source đã có commit; chưa tải được revision mới. ${messageOf(failure)} Hãy tải bản đã xuất bản trước lần xuất bản tiếp theo.`,
          )
        setConflict(true)
      }
    } catch (failure) {
      if (lifetime.current.signal.aborted) return
      setError(messageOf(failure))
      if (failure instanceof AdminError) {
        setServerIssues(failure.issues)
        if (failure.status === 409) {
          setConflict(true)
          setWorkspace((previous) => (previous ? { ...previous, operation: null } : previous))
        } else if ([400, 401, 403, 404, 413, 415, 422].includes(failure.status))
          setWorkspace((previous) => (previous ? { ...previous, operation: null } : previous))
        if (failure.status === 401 || failure.status === 403)
          setNotice(
            'Phiên đăng nhập có thể đã hết hạn. Xuất JSON rồi đăng nhập lại; nháp vẫn còn trên thiết bị.',
          )
      }
    } finally {
      if (!lifetime.current.signal.aborted) setBusy(false)
    }
  }
  async function upload(file: Blob, oldName?: string) {
    if (!workspace || !session?.csrfToken || !userId || demo || locked) return
    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      file.size > 2 * 1024 * 1024 ||
      !file.size
    ) {
      setError('Chọn ảnh PNG, JPEG hoặc WebP không quá 2 MiB.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await request(
        'media',
        mediaResponseSchema,
        {
          method: 'POST',
          headers: { 'Content-Type': file.type, 'X-CSRF-Token': session.csrfToken },
          body: file,
        },
        lifetime.current.signal,
      )
      if (lifetime.current.signal.aborted) return
      const { name, width, height, alt } = result.image
      registerImage(name, file)
      setWorkspace((previous) => {
        if (!previous) return previous
        const previousAlt = oldName
          ? getValue(previous.content, ['media', oldName, 'alt'])
          : undefined
        let content = setValue(previous.content, ['media', name], {
          width,
          height,
          alt: typeof previousAlt === 'string' ? previousAlt : alt,
        })
        const receipts = { ...previous.receipts, [name]: result.receipt }
        if (oldName && oldName !== name) {
          // Replace exact media references while keeping all other JSON text intact.
          const replace = (value: unknown): unknown =>
            typeof value === 'string'
              ? value === oldName || value === oldName.replace(/\.[^.]+$/, '')
                ? name
                : value
              : Array.isArray(value)
                ? value.map(replace)
                : isRecord(value)
                  ? Object.fromEntries(
                      Object.entries(value).map(([key, item]) => [key, replace(item)]),
                    )
                  : value
          content = replace(content)
          delete receipts[oldName]
          const registry = getValue(content, ['media'])
          if (isRecord(registry))
            content = setValue(
              content,
              ['media'],
              Object.fromEntries(Object.entries(registry).filter(([key]) => key !== oldName)),
            )
        }
        return { ...previous, content, receipts }
      })
      try {
        await storeImage(userId, name, file)
        if (!lifetime.current.signal.aborted)
          setStorageNotice(
            'Ảnh nháp đã lưu trên thiết bị bằng IndexedDB. Chưa đồng bộ thiết bị khác.',
          )
      } catch {
        if (!lifetime.current.signal.aborted)
          setStorageNotice(
            'Ảnh chỉ được giữ trong phiên này: trình duyệt không lưu được tệp. Giữ tệp gốc để tải lại sau khi đóng trang.',
          )
      }
      setNotice(`Đã tải ảnh ${name}; ảnh sẽ được commit cùng nội dung khi xuất bản.`)
    } catch (failure) {
      if (!lifetime.current.signal.aborted) setError(messageOf(failure))
    } finally {
      if (!lifetime.current.signal.aborted) setBusy(false)
    }
  }
  async function reloadPublished() {
    if (!session || workspace?.operation) return
    setBusy(true)
    setError('')
    try {
      await loadContent(session, lifetime.current.signal, false)
      if (!lifetime.current.signal.aborted) {
        setConflict(false)
        setOlderDraft(null)
        setNotice('Đã tải nội dung mới nhất. Nháp cũ có thể khôi phục từ bản JSON bạn đã xuất.')
        setDialog(null)
      }
    } catch (failure) {
      setError(messageOf(failure))
    } finally {
      setBusy(false)
    }
  }
  async function logout(keep: boolean) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      if (!demo && session?.csrfToken)
        await request(
          'logout',
          z.unknown(),
          { method: 'POST', headers: { 'X-CSRF-Token': session.csrfToken } },
          lifetime.current.signal,
        )
      savingEnabled.current = false
      if (!keep && userId) {
        try {
          for (const key of Object.keys(localStorage))
            if (key.startsWith(draftPrefix(userId))) localStorage.removeItem(key)
          await deleteImages(userId)
        } catch {
          setStorageNotice(
            'Không thể xóa hết nháp ảnh. Bạn có thể xóa dữ liệu website trong cài đặt trình duyệt.',
          )
        }
      }
      for (const url of objectUrls.current) URL.revokeObjectURL(url)
      objectUrls.current.clear()
      files.current.clear()
      setImages({})
      setWorkspace(null)
      setSession({ configured: session?.configured ?? true, authenticated: false })
      setDemo(false)
      setDialog(null)
      setPublication(null)
      setPolling(false)
      setNotice('Đã đăng xuất.')
      setOlderDraft(null)
    } catch (failure) {
      setError(messageOf(failure))
    } finally {
      setBusy(false)
    }
  }
  const formProps = { onChange: edit, issues, images, media }
  const sectionPath: FieldPath = catalogSections.includes(section)
    ? ['catalog', section]
    : [section]
  const activeTitle = sections.find(([key]) => key === section)?.[1] || 'Quản trị'
  const publicationText =
    publication?.state === 'live'
      ? 'Website đã cập nhật'
      : publication?.state === 'failed'
        ? 'Source đã cập nhật — triển khai thất bại; website cũ vẫn hoạt động.'
        : publication?.state === 'superseded'
          ? 'Commit này đã được bản mới hơn thay thế.'
          : publication
            ? 'Đã cập nhật source — đang chờ Vercel'
            : ''

  if (!workspace)
    return (
      <div className="admin-shell admin-login">
        <main className="admin-login-card">
          <a href="/" className="admin-wordmark">
            MINOLUX<span>QUẢN TRỊ NỘI DUNG</span>
          </a>
          <h1>{mode === 'inline' ? 'Chỉnh sửa trực tiếp website' : 'Không gian quản trị'}</h1>
          <p>
            {mode === 'inline'
              ? 'Đăng nhập, mở website và chuột phải vào đối tượng muốn thay đổi.'
              : 'Chỉnh sửa nội dung, xem trước và xuất bản website từ một nơi.'}
          </p>
          {error && (
            <p role="alert" className="admin-error">
              {error}
            </p>
          )}
          {notice && <p role="status">{notice}</p>}
          {!session ? (
            <p role="status">Đang kiểm tra phiên đăng nhập…</p>
          ) : !session.configured ? (
            <>
              <h2>Chưa cấu hình quản trị</h2>
              <ol>
                <li>
                  Tạo GitHub OAuth App với callback production{' '}
                  <code>/api/admin?action=callback</code>.
                </li>
                <li>
                  Trong Vercel, thêm biến môi trường server theo{' '}
                  <a
                    href="https://github.com/ogapevn/anh_ho_huy_son/blob/main/docs/admin.md"
                    target="_blank"
                    rel="noreferrer"
                  >
                    hướng dẫn cấu hình admin
                  </a>
                  : origin, OAuth, danh sách ID admin, repository token và session secret.
                </li>
                <li>
                  Kết nối production branch với Vercel và triển khai lại; sau đó đăng nhập bằng
                  GitHub.
                </li>
              </ol>
              {session.missing?.length ? (
                <p className="admin-hint">Còn thiếu: {session.missing.join(', ')}</p>
              ) : null}
              <button
                onClick={() => {
                  setDemo(true)
                  setWorkspace({
                    content: defaultContent,
                    base: defaultContent,
                    revision: 'demo',
                    receipts: {},
                    operation: null,
                  })
                  setSection('overview')
                  savingEnabled.current = false
                }}
              >
                {mode === 'inline' ? 'Xem thử sửa trực tiếp' : 'Xem giao diện quản trị'}
              </button>
            </>
          ) : (
            <>
              <a className="admin-primary admin-login-link" href="/api/admin?action=login">
                Đăng nhập bằng GitHub
              </a>
              {session.authenticated && (
                <button
                  onClick={() => {
                    setError('')
                    void loadContent(session, lifetime.current.signal).catch((failure) =>
                      setError(messageOf(failure)),
                    )
                  }}
                >
                  Tải lại nội dung
                </button>
              )}
            </>
          )}
          <a href="/" className="admin-back">
            ← Về website
          </a>
        </main>
      </div>
    )

  if (mode === 'inline')
    return (
      <InlineSurface
        content={validation.success ? validation.data : lastValid}
        draft={workspace.content}
        images={images}
        disabled={locked}
        demo={demo}
        dirty={dirty}
        busy={busy}
        issues={issues}
        message={[error, notice, storageNotice].filter(Boolean).join(' ')}
        publication={publication}
        canPublish={!demo && !locked && !conflict && validation.success && dirty && !polling}
        uncertain={!!workspace.operation}
        hasOlderDraft={!!olderDraft}
        onEdit={edit}
        onUpload={upload}
        onPublish={() => void submitPublish()}
        onExit={() => onInlineExit?.()}
        onLogout={() => setDialog('logout')}
        onRestore={() => {
          if (olderDraft) {
            setWorkspace({ ...olderDraft })
            setConflict(!olderDraft.operation)
            setOlderDraft(null)
            if (userId) void restoreImages(olderDraft.receipts, userId, lifetime.current.signal)
          }
        }}
        onReload={() => setDialog('reload')}
        onExport={() => downloadDraft(workspace.content)}
      >
        {renderWebsite?.()}
        {dialog === 'logout' && (
          <Dialog title="Đăng xuất" close={() => setDialog(null)}>
            <p>Chọn giữ hoặc xóa nháp trên trình duyệt này.</p>
            <button onClick={() => void logout(true)}>Giữ nháp và đăng xuất</button>
            <button disabled={!!workspace.operation} onClick={() => void logout(false)}>
              Xóa nháp và đăng xuất
            </button>
          </Dialog>
        )}
        {dialog === 'reload' && (
          <Dialog title="Tải bản đã xuất bản" close={() => setDialog(null)}>
            <p>Nháp hiện tại sẽ được thay bằng nội dung mới nhất. Hãy xuất JSON nếu cần giữ lại.</p>
            <button onClick={() => void reloadPublished()}>Thay nháp bằng bản mới nhất</button>
          </Dialog>
        )}
      </InlineSurface>
    )
  return (
    <div className="admin-shell">
      <a className="admin-skip" href="#admin-workspace">
        Đến nội dung quản trị
      </a>
      <aside className="admin-sidebar">
        <a className="admin-wordmark" href="/">
          MINOLUX<span>QUẢN TRỊ NỘI DUNG</span>
        </a>
        <div className="admin-user">
          <span className="admin-avatar">
            {demo ? 'M' : (session?.user?.login || 'A')[0].toUpperCase()}
          </span>
          <div>
            <strong>{demo ? 'Xem thử' : session?.user?.login}</strong>
            <small>{demo ? 'Chế độ xem giao diện' : 'Quản trị viên'}</small>
          </div>
        </div>
        <nav aria-label="Các mục quản trị">
          {sections.map(([key, title], i) => (
            <button
              key={key}
              aria-current={section === key ? 'page' : undefined}
              onClick={() => {
                setSection(key)
                setServerIssues([])
              }}
            >
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              {title}
            </button>
          ))}
        </nav>
        <button className="admin-logout" onClick={() => setDialog('logout')}>
          {demo ? 'Kết thúc xem thử' : 'Đăng xuất'}
        </button>
      </aside>
      <div className="admin-main">
        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">KHÔNG GIAN BIÊN TẬP</p>
            <h1>{activeTitle}</h1>
          </div>
          <div className="admin-header-actions">
            <span className={`admin-draft-badge ${dirty ? 'admin-dirty' : ''}`}>
              {dirty ? 'Có thay đổi chưa xuất bản' : 'Đã đồng bộ nội dung'}
            </span>
            <button onClick={() => setPreview(true)} disabled={!validation.success}>
              Xem trước
            </button>
          </div>
        </header>
        <main id="admin-workspace" className="admin-workspace">
          {demo && (
            <div className="admin-banner">
              Đây là giao diện xem thử với dữ liệu công khai. Bạn có thể thử chỉnh sửa; xuất bản và
              tải ảnh đã khóa.
            </div>
          )}
          {error && (
            <div className="admin-alert" role="alert">
              {error}
              {workspace.operation && (
                <p>
                  Không thay đổi nội dung thao tác này. Thử lại dùng cùng mã để tránh commit trùng.
                </p>
              )}
            </div>
          )}
          {notice && (
            <p className="admin-notice" role="status">
              {notice}
            </p>
          )}
          {storageNotice && <p className="admin-banner">{storageNotice}</p>}
          {olderDraft && (
            <div className="admin-banner">
              <strong>Có bản nháp từ revision khác.</strong>
              <p>
                Nháp {olderDraft.revision.slice(0, 12)} không tự thay thế nội dung mới nhất. Khôi
                phục sẽ giữ revision gốc và cần đối chiếu trước khi xuất bản.
              </p>
              <button
                disabled={locked}
                onClick={() => {
                  setWorkspace({ ...olderDraft })
                  setOlderDraft(null)
                  setConflict(!olderDraft.operation)
                  setNotice(
                    olderDraft.operation
                      ? 'Đã khôi phục thao tác xuất bản chưa xác định kết quả. Thử lại thao tác cũ để kiểm tra cùng mã trước khi tiếp tục chỉnh sửa.'
                      : 'Đã khôi phục nháp cũ. Xuất JSON để đối chiếu rồi tải bản đã xuất bản.',
                  )
                  if (userId)
                    void restoreImages(olderDraft.receipts, userId, lifetime.current.signal)
                }}
              >
                Khôi phục nháp cũ
              </button>
              <button onClick={() => downloadDraft(olderDraft.content)}>Xuất nháp cũ JSON</button>
              <button onClick={() => setOlderDraft(null)}>Để sau</button>
            </div>
          )}
          {issues.length > 0 && (
            <section className="admin-validation" aria-label="Lỗi nội dung">
              <h2>Cần sửa {issues.length} lỗi trước khi xuất bản</h2>
              <ul>
                {issues.map((issue, index) => (
                  <li key={`${JSON.stringify(issue.path)}-${index}`}>
                    <button onClick={() => focusIssue(issue)}>
                      {issue.path.join('.')} — {issue.message}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {section === 'overview' ? (
            <>
              <section className="admin-card admin-welcome">
                <p className="admin-eyebrow">NỘI DUNG CỦA BẠN</p>
                <h2>Mỗi thay đổi, một câu chuyện mới.</h2>
                <p>
                  Chọn mục bên trái để chỉnh sửa. Xem trước bản nháp và kiểm tra thay đổi trước khi
                  xuất bản.
                </p>
                <button className="admin-primary" onClick={() => setSection('hero')}>
                  Chỉnh sửa trang chủ →
                </button>
              </section>
              <div className="admin-stat-grid">
                {[
                  ['Sản phẩm', 'products'],
                  ['Câu chuyện', 'stories'],
                  ['Sắc màu', 'colors'],
                  ['Chi nhánh', 'branches'],
                ].map(([title, key]) => {
                  const value = getValue(workspace.content, ['catalog', key])
                  return (
                    <button
                      className="admin-card admin-stat"
                      key={key}
                      onClick={() => setSection(key)}
                    >
                      <strong>{Array.isArray(value) ? value.length : 0}</strong>
                      <span>{title}</span>
                    </button>
                  )
                })}
              </div>
              <section className="admin-card">
                <h2>Luồng biên tập</h2>
                <ol className="admin-steps">
                  <li>
                    <b>01 · Chỉnh sửa</b>
                    <p>Nháp được lưu trên trình duyệt này, gắn với tài khoản và revision.</p>
                  </li>
                  <li>
                    <b>02 · Xem trước</b>
                    <p>Xem dữ liệu nháp bằng đúng giao diện website.</p>
                  </li>
                  <li>
                    <b>03 · Xuất bản</b>
                    <p>Tạo commit GitHub, sau đó theo dõi deployment Vercel.</p>
                  </li>
                </ol>
              </section>
            </>
          ) : section === 'copy' ? (
            <section className="admin-card">
              <h2>Nội dung theo trang</h2>
              <fieldset disabled={locked}>
                <CopyEditor
                  key={copyFocus?.id}
                  initialSearch={copyFocus?.key}
                  {...formProps}
                  value={getValue(workspace.content, ['copy'])}
                />
              </fieldset>
            </section>
          ) : section === 'publish' ? (
            <>
              <section className="admin-card">
                <h2>Kiểm tra trước khi xuất bản</h2>
                <p>
                  Revision đang chỉnh: <code>{workspace.revision}</code>
                </p>
                <p>
                  {changes.length
                    ? `${changes.length} nhóm nội dung đã thay đổi:`
                    : 'Chưa có thay đổi nội dung.'}
                </p>
                <ul className="admin-change-list">
                  {changes.map((key) => (
                    <li key={key}>{labels[key] || key}</li>
                  ))}
                </ul>
                <label className="admin-field">
                  Thông điệp commit
                  <input
                    value={commitMessage}
                    maxLength={200}
                    disabled={locked}
                    onChange={(event) => setCommitMessage(event.target.value)}
                  />
                </label>
                <p className="admin-hint">
                  Xuất bản ghi nội dung và ảnh vào GitHub. Website cập nhật khi deployment
                  production của đúng commit đã được xác nhận.
                </p>
                <div className="admin-actions">
                  <button
                    className="admin-primary"
                    onClick={() => void submitPublish()}
                    disabled={
                      demo || busy || locked || !validation.success || !dirty || conflict || polling
                    }
                  >
                    Xuất bản lên GitHub
                  </button>
                  <button onClick={() => downloadDraft(workspace.content)}>
                    Xuất bản nháp JSON
                  </button>
                  <button
                    disabled={busy || !!workspace.operation}
                    onClick={() => setDialog('reload')}
                  >
                    Tải bản đã xuất bản
                  </button>
                </div>
                {workspace.operation && (
                  <button
                    className="admin-primary"
                    disabled={busy}
                    onClick={() => void submitPublish()}
                  >
                    Thử lại thao tác cũ
                  </button>
                )}
                {conflict && (
                  <p className="admin-error">
                    Nháp đang được giữ. Xuất JSON để đối chiếu; tải bản đã xuất bản sẽ thay nháp
                    trên màn hình. Không tự ghi đè revision.
                  </p>
                )}
              </section>
              {publication && (
                <section className="admin-card" aria-label="Trạng thái xuất bản">
                  <h2>{publicationText}</h2>
                  <p>
                    Commit <code>{publication.sha}</code>
                  </p>
                  {publication.url && /^https:\/\/github\.com\//.test(publication.url) && (
                    <a href={publication.url} target="_blank" rel="noreferrer">
                      Xem commit GitHub ↗
                    </a>
                  )}
                  <p>
                    {polling ? 'Đang kiểm tra mỗi 5 giây, tối đa 5 phút.' : 'Đã dừng theo dõi.'}
                  </p>
                  {!polling && ['pending', 'committed'].includes(publication.state) && (
                    <button
                      onClick={() => {
                        pollDeadline.current = Date.now() + 300_000
                        setPolling(true)
                      }}
                    >
                      Tiếp tục kiểm tra triển khai
                    </button>
                  )}
                </section>
              )}
            </>
          ) : section === 'media' ? (
            <section className="admin-card">
              <h2>Thư viện ảnh</h2>
              <p>PNG, JPEG hoặc WebP · tối đa 2 MiB. Ảnh được ghi cùng nội dung khi xuất bản.</p>
              <label className="admin-upload">
                Tải ảnh mới
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={demo || locked}
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) void upload(file)
                    event.target.value = ''
                  }}
                />
              </label>
              <label className="admin-field">
                Tìm ảnh
                <input
                  type="search"
                  value={mediaSearch}
                  onChange={(event) => {
                    setMediaSearch(event.target.value)
                    setMediaPage(0)
                  }}
                />
              </label>
              <div className="admin-media-grid">
                {Object.entries(media)
                  .filter(([name, value]) =>
                    `${name} ${isRecord(value) ? value.alt : ''}`
                      .toLocaleLowerCase('vi')
                      .includes(mediaSearch.toLocaleLowerCase('vi')),
                  )
                  .slice(mediaPage * 18, mediaPage * 18 + 18)
                  .map(([name, value]) => (
                    <article className="admin-media-card" key={name}>
                      <img
                        src={images[name] || `/images/${name}`}
                        alt={isRecord(value) && typeof value.alt === 'string' ? value.alt : name}
                        loading="lazy"
                      />
                      <strong>{name}</strong>
                      <fieldset disabled={locked}>
                        <FormEditor {...formProps} value={value} path={['media', name]} />
                      </fieldset>
                      {workspace.receipts[name] && (
                        <>
                          <small>Ảnh nháp · chưa xuất bản</small>
                          <button
                            disabled={locked || demo || !images[name]}
                            onClick={() => {
                              const file = files.current.get(name)
                              if (file) void upload(file, name)
                            }}
                          >
                            Tải lại để gia hạn receipt
                          </button>
                          <label>
                            Chọn lại tệp gốc
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              disabled={locked || demo}
                              onChange={(event) => {
                                const file = event.target.files?.[0]
                                if (file) void upload(file, name)
                                event.target.value = ''
                              }}
                            />
                          </label>
                        </>
                      )}
                    </article>
                  ))}
              </div>
              <div className="admin-pagination">
                <button disabled={!mediaPage} onClick={() => setMediaPage((value) => value - 1)}>
                  Trang trước
                </button>
                <span>Trang {mediaPage + 1}</span>
                <button
                  disabled={
                    (mediaPage + 1) * 18 >=
                    Object.entries(media).filter(([name, value]) =>
                      `${name} ${isRecord(value) ? value.alt : ''}`
                        .toLocaleLowerCase('vi')
                        .includes(mediaSearch.toLocaleLowerCase('vi')),
                    ).length
                  }
                  onClick={() => setMediaPage((value) => value + 1)}
                >
                  Trang sau
                </button>
              </div>
            </section>
          ) : (
            <section className="admin-card">
              <h2>{activeTitle}</h2>
              {section === 'spaces' && (
                <p className="admin-hint">
                  Kích thước ảnh phải khớp mặt nạ SVG. Mã màu phải tồn tại trong bảng màu.
                </p>
              )}
              {section === 'colors' && (
                <p className="admin-hint">
                  Nếu đổi hoặc xóa mã màu, hãy cập nhật các sản phẩm, câu chuyện và vùng tô đang
                  tham chiếu. Hệ thống chặn xuất bản khi tham chiếu bị thiếu.
                </p>
              )}
              {section === 'seo' && (
                <div className="admin-seo-add">
                  <label>
                    Đường dẫn trang mới
                    <input
                      value={seoRoute}
                      placeholder="/san-pham/ten-san-pham"
                      onChange={(event) => setSeoRoute(event.target.value)}
                      disabled={locked}
                    />
                  </label>
                  <button
                    disabled={locked}
                    onClick={() => {
                      if (
                        !/^\/(?!\/)[\w/.-]*$/.test(seoRoute) ||
                        seoRoute.includes('..') ||
                        seoRoute.startsWith('/admin')
                      ) {
                        setError('Nhập đường dẫn nội bộ hợp lệ, ví dụ /gioi-thieu.')
                        return
                      }
                      const seo = getValue(workspace.content, ['seo'])
                      if (isRecord(seo) && seoRoute in seo) {
                        setError('Trang này đã có cấu hình SEO.')
                        return
                      }
                      edit(['seo', seoRoute], {
                        title: 'Tiêu đề trang',
                        description: '',
                        noindex: false,
                      })
                      setSeoRoute('')
                    }}
                  >
                    Thêm trang SEO
                  </button>
                </div>
              )}
              <fieldset disabled={locked}>
                <FormEditor
                  {...formProps}
                  value={getValue(workspace.content, sectionPath)}
                  path={sectionPath}
                />
                {section === 'colors' && (
                  <FormEditor
                    {...formProps}
                    value={getValue(workspace.content, ['catalog', 'colorGroups'])}
                    path={['catalog', 'colorGroups']}
                  />
                )}
              </fieldset>
            </section>
          )}
          <details
            className="admin-card admin-advanced"
            onToggle={(event) => {
              if (event.currentTarget.open) {
                setAdvanced(JSON.stringify(workspace.content, null, 2))
                setAdvancedError('')
              }
            }}
          >
            <summary>Dữ liệu nâng cao (JSON)</summary>
            <p className="admin-hint">
              Dành cho chỉnh sửa hàng loạt. Schema version cố định là 1; mọi lỗi vẫn phải sửa trước
              khi xuất bản.
            </p>
            <label>
              Nội dung JSON
              <textarea
                aria-label="Nội dung JSON"
                value={advanced}
                rows={18}
                spellCheck={false}
                disabled={locked}
                onChange={(event) => setAdvanced(event.target.value)}
              />
            </label>
            {advancedError && <p className="admin-error">{advancedError}</p>}
            <button
              disabled={locked}
              onClick={() => {
                try {
                  const next: unknown = JSON.parse(advanced)
                  if (!isRecord(next) || next.schemaVersion !== 1) {
                    setAdvancedError('schemaVersion phải bằng 1.')
                    return
                  }
                  edit([], next)
                  setAdvancedError('')
                  setNotice('Đã áp dụng JSON vào nháp. Kiểm tra các lỗi trước khi xuất bản.')
                } catch {
                  setAdvancedError('JSON không hợp lệ; bản nháp hiện tại chưa thay đổi.')
                }
              }}
            >
              Áp dụng JSON vào nháp
            </button>
          </details>
        </main>
        <footer className="admin-sticky">
          <div>
            <strong>{dirty ? 'Bản nháp trên thiết bị này' : 'Nội dung đã đồng bộ'}</strong>
            <small>
              {demo
                ? 'Xem thử · không lưu và không xuất bản'
                : `${changes.length} nhóm thay đổi · chưa đồng bộ thiết bị khác`}
            </small>
          </div>
          <div className="admin-actions">
            <button onClick={() => downloadDraft(workspace.content)}>Xuất JSON</button>
            <button
              className="admin-primary"
              disabled={busy || !!workspace.operation || !validation.success || polling}
              onClick={() => setSection('publish')}
            >
              Kiểm tra & xuất bản →
            </button>
          </div>
        </footer>
      </div>
      {preview && validation.success && (
        <Preview content={validation.data} images={images} close={() => setPreview(false)} />
      )}
      {dialog === 'logout' && (
        <Dialog
          title="Đăng xuất quản trị"
          close={() => {
            if (!busy) setDialog(null)
          }}
        >
          <p>
            {workspace.operation
              ? 'Có thao tác xuất bản chưa xác định kết quả. Giữ nháp để có thể kiểm tra lại cùng mã thao tác.'
              : 'Giữ bản nháp công khai trên trình duyệt này để tiếp tục sau, hoặc xóa khỏi thiết bị.'}
          </p>
          <div className="admin-actions">
            <button disabled={busy} onClick={() => void logout(true)}>
              Giữ nháp và đăng xuất
            </button>
            <button
              className="admin-danger"
              disabled={busy || !!workspace.operation}
              onClick={() => void logout(false)}
            >
              Xóa nháp và đăng xuất
            </button>
          </div>
        </Dialog>
      )}
      {dialog === 'reload' && (
        <Dialog
          title="Tải bản đã xuất bản"
          close={() => {
            if (!busy) setDialog(null)
          }}
        >
          <p>
            Nội dung mới nhất từ GitHub sẽ thay thế bản nháp đang mở. Hãy xuất JSON trước nếu cần
            giữ thay đổi để đối chiếu.
          </p>
          <div className="admin-actions">
            <button onClick={() => downloadDraft(workspace.content)}>Xuất bản nháp JSON</button>
            <button
              className="admin-primary"
              disabled={busy}
              onClick={() => void reloadPublished()}
            >
              Thay nháp bằng bản mới nhất
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
