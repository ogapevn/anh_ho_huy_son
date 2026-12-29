import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ContentProvider } from '../../content/content-context'
import type { ManagedContent } from '../../content/managed-schema'
import { editableCandidates, elementKey } from './bindings'
import type { EditableField } from './bindings'
import { getValue } from '../admin/model'
import type { FieldIssue, FieldPath, Publication } from '../admin/model'
import './inline-editor.css'
interface Props {
  content: ManagedContent
  draft: unknown
  images: Record<string, string>
  children: ReactNode
  disabled: boolean
  demo: boolean
  dirty: boolean
  busy: boolean
  issues: FieldIssue[]
  message: string
  publication: Publication | null
  canPublish: boolean
  uncertain: boolean
  hasOlderDraft: boolean
  onEdit: (path: FieldPath, value: unknown) => void
  onUpload: (file: Blob) => Promise<void>
  onPublish: () => void
  onExit: () => void
  onLogout: () => void
  onRestore: () => void
  onReload: () => void
  onExport: () => void
}
interface Selection {
  element: Element
  key: string
  fields: EditableField[]
  x: number
  y: number
}
export default function InlineSurface(props: Props) {
  const { content, images, disabled, onEdit: editSource } = props
  const [undo, setUndo] = useState<ManagedContent[]>([])
  const [redo, setRedo] = useState<ManagedContent[]>([])
  const [hiddenList, setHiddenList] = useState(false)
  const onEdit = useCallback(
    (path: FieldPath, value: unknown) => {
      if (disabled) return
      setUndo((history) => [...history, content].slice(-50))
      setRedo([])
      editSource(path, value)
    },
    [disabled, editSource, content],
  )
  const undoEdit = () => {
    const previous = undo.at(-1)
    if (!previous) return
    setRedo((history) => [...history, content])
    setUndo((history) => history.slice(0, -1))
    props.onEdit([], previous)
  }
  const redoEdit = () => {
    const next = redo.at(-1)
    if (!next) return
    setUndo((history) => [...history, content])
    setRedo((history) => history.slice(0, -1))
    props.onEdit([], next)
  }
  const root = useRef<HTMLDivElement>(null)
  const [selection, setSelection] = useState<Selection | null>(null)
  const [tab, setTab] = useState<'content' | 'style'>('content')
  const [editing, setEditing] = useState(true)
  const [library, setLibrary] = useState<FieldPath | null>(null)
  const [search, setSearch] = useState('')
  const [pendingImage, setPendingImage] = useState<FieldPath | null>(null)
  const [publishOpen, setPublishOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const beforeMedia = useRef<Set<string>>(new Set())
  const upload = useRef<HTMLInputElement>(null)
  const selectedStyle = selection ? content.appearance[selection.key] : undefined
  const select = useCallback(
    (element: Element, x: number, y: number) => {
      const node =
        element instanceof SVGElement
          ? element.closest('a,button') || element.closest('svg') || element
          : element
      const target = node.closest('[data-cms-node]') || node
      const key = elementKey(target)
      if (!key) return
      const fields = editableCandidates(target, content)
      setSelection({ element: target, key, fields, x, y })
      setTab(fields.length ? 'content' : 'style')
      setLibrary(null)
    },
    [content],
  )
  useEffect(() => {
    if (!root.current || !editing) return
    const context = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return
      event.preventDefault()
      event.stopPropagation()
      select(event.target, event.clientX, event.clientY)
    }
    let hovered: Element | null = null
    const hover = (event: MouseEvent) => {
      const target =
        event.target instanceof Element ? event.target.closest('[data-cms-node]') : null
      if (target === hovered) return
      hovered?.removeAttribute('data-cms-hover')
      target?.setAttribute('data-cms-hover', 'true')
      hovered = target
    }
    const element = root.current
    element.addEventListener('mousemove', hover)
    element.addEventListener('contextmenu', context, true)
    return () => {
      element.removeEventListener('contextmenu', context, true)
      element.removeEventListener('mousemove', hover)
      hovered?.removeAttribute('data-cms-hover')
    }
  }, [editing, select])
  useEffect(() => {
    if (!selection) return
    selection.element.setAttribute('data-cms-selected', 'true')
    return () => selection.element.removeAttribute('data-cms-selected')
  }, [selection])
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelection(null)
        setLibrary(null)
        setPublishOpen(false)
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    if (!pendingImage || disabled) return
    const name = Object.keys(content.media).find((name) => !beforeMedia.current.has(name))
    if (name) {
      onEdit(pendingImage, name)
      setPendingImage(null)
      setLibrary(null)
    }
  }, [content.media, pendingImage, onEdit, disabled])
  const style = (key: keyof ManagedContent['appearance'][string], value: unknown) => {
    if (!selection) return
    onEdit(['appearance', selection.key], {
      ...(content.appearance[selection.key] || {}),
      [key]: value,
    })
  }
  const imageSource = (name: string) => images[name] || `/images/${name}`
  const fieldValue = (field: EditableField) => {
    const value = getValue(props.draft, field.path)
    return typeof value === 'string' ? value : field.value
  }
  const chooseParent = () => {
    const parent = selection?.element.parentElement?.closest('[data-cms-node]')
    if (parent && selection) select(parent, selection.x, selection.y)
  }
  const status =
    props.publication?.state === 'live'
      ? 'Website đã cập nhật'
      : props.publication?.state === 'failed'
        ? 'Source đã lưu; Vercel triển khai lỗi'
        : props.publication
          ? 'Source đã lưu, đang chờ Vercel'
          : props.dirty
            ? 'Có thay đổi chưa xuất bản'
            : 'Đã đồng bộ nội dung'
  return (
    <>
      <ContentProvider content={content} images={images} preview>
        <div ref={root} data-cms-website data-cms-editable={editing || undefined}>
          {props.children}
        </div>
      </ContentProvider>
      <div
        className="inline-editor-bar"
        data-cms-toolbar
        role="toolbar"
        aria-label="Chỉnh sửa trực tiếp website"
      >
        <div>
          <strong>
            MINOLUX <span>Sửa trực tiếp</span>
          </strong>
          <small>{props.demo ? 'Xem thử · không ghi Git' : status}</small>
        </div>
        <button
          aria-pressed={editing}
          onClick={() => {
            setEditing((value) => !value)
            setSelection(null)
          }}
        >
          {editing ? 'Chuột phải để sửa' : 'Bật chỉnh sửa'}
        </button>
        <button
          disabled={!undo.length || props.disabled}
          onClick={undoEdit}
          aria-label="Hoàn tác chỉnh sửa"
        >
          ↶
        </button>
        <button
          disabled={!redo.length || props.disabled}
          onClick={redoEdit}
          aria-label="Làm lại chỉnh sửa"
        >
          ↷
        </button>
        {Object.values(content.appearance).some((style) => style.hidden) && (
          <button onClick={() => setHiddenList(true)}>Đối tượng đã ẩn</button>
        )}
        {props.hasOlderDraft && <button onClick={props.onRestore}>Khôi phục nháp</button>}
        <button onClick={() => setPublishOpen(true)} className="inline-publish">
          {props.uncertain ? 'Khôi phục xuất bản' : `Xuất bản${props.dirty ? ' •' : ''}`}
        </button>
        <button onClick={() => setLogoutOpen(true)} aria-label="Đóng chế độ chỉnh sửa">
          ×
        </button>
      </div>
      {editing && !selection && (
        <p className="inline-editor-hint">
          Chuột phải vào chữ, ảnh, nút hoặc khối bất kỳ để chỉnh sửa. Thay đổi được xem ngay trên
          trang.
        </p>
      )}
      {selection && (
        <aside
          className="inline-inspector"
          data-cms-toolbar
          aria-label="Chỉnh sửa đối tượng"
          style={{
            left: Math.max(12, Math.min(selection.x, window.innerWidth - 380)),
            top: Math.max(82, Math.min(selection.y, window.innerHeight - 540)),
            maxHeight: Math.max(
              180,
              window.innerHeight -
                Math.max(82, Math.min(selection.y, window.innerHeight - 540)) -
                16,
            ),
          }}
        >
          <header>
            <div>
              <small>ĐỐI TƯỢNG ĐANG CHỌN</small>
              <h2>
                {selection.element.tagName.toLocaleLowerCase('vi')} ·{' '}
                {selection.element.textContent?.trim().slice(0, 32) || 'Hình ảnh / khối'}
              </h2>
            </div>
            <button onClick={() => setSelection(null)} aria-label="Đóng chỉnh sửa đối tượng">
              ×
            </button>
          </header>
          <nav aria-label="Loại chỉnh sửa">
            <button aria-pressed={tab === 'content'} onClick={() => setTab('content')}>
              Nội dung
            </button>
            <button aria-pressed={tab === 'style'} onClick={() => setTab('style')}>
              Giao diện
            </button>
            <button onClick={chooseParent}>Chọn khối cha ↑</button>
          </nav>
          <fieldset disabled={props.disabled}>
            {tab === 'content' ? (
              <div className="inline-inspector-fields">
                {!selection.fields.length && (
                  <p>
                    Khối này không có trường chữ hoặc ảnh riêng. Mở Giao diện để đổi màu, kích thước
                    và khoảng cách; hoặc chọn phần tử con.
                  </p>
                )}
                {selection.fields.map((field, index) => (
                  <div className="inline-field" key={JSON.stringify(field.path)}>
                    <label htmlFor={`inline-field-${index}`}>
                      {field.kind === 'image'
                        ? 'Hình ảnh'
                        : field.kind === 'link'
                          ? 'Liên kết'
                          : field.kind === 'color'
                            ? 'Màu nền cảnh'
                            : field.label}
                    </label>
                    {field.kind === 'image' ? (
                      <>
                        <img
                          src={imageSource(
                            fieldValue(field).includes('.')
                              ? fieldValue(field)
                              : `${fieldValue(field)}.jpg`,
                          )}
                          alt="Ảnh hiện tại"
                        />
                        <button
                          onClick={() => {
                            setLibrary(field.path)
                            setSearch('')
                          }}
                        >
                          Đổi ảnh
                        </button>
                      </>
                    ) : field.kind === 'color' ? (
                      <input
                        id={`inline-field-${index}`}
                        type="color"
                        value={fieldValue(field)}
                        onChange={(event) => onEdit(field.path, event.target.value)}
                      />
                    ) : field.kind === 'link' ? (
                      <input
                        id={`inline-field-${index}`}
                        type="text"
                        value={fieldValue(field)}
                        onChange={(event) => onEdit(field.path, event.target.value)}
                      />
                    ) : (
                      <textarea
                        id={`inline-field-${index}`}
                        aria-label={`Sửa chữ ${index + 1}`}
                        value={fieldValue(field)}
                        rows={fieldValue(field).length > 180 ? 5 : 3}
                        onChange={(event) => onEdit(field.path, event.target.value)}
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="inline-inspector-fields">
                <div className="inline-style-grid">
                  <label>
                    Màu chữ
                    <input
                      type="color"
                      aria-label="Màu chữ đối tượng"
                      value={selectedStyle?.color || '#292B27'}
                      onChange={(event) => style('color', event.target.value)}
                    />
                  </label>
                  <label>
                    Màu nền
                    <input
                      type="color"
                      aria-label="Màu nền đối tượng"
                      value={selectedStyle?.backgroundColor || '#FFFFFF'}
                      onChange={(event) => style('backgroundColor', event.target.value)}
                    />
                  </label>
                </div>
                <label>
                  Cỡ chữ (px)
                  <input
                    type="number"
                    min="8"
                    max="160"
                    aria-label="Cỡ chữ đối tượng"
                    value={selectedStyle?.fontSize ?? ''}
                    placeholder="Theo thiết kế"
                    onChange={(event) => {
                      if (event.target.value) style('fontSize', Number(event.target.value))
                    }}
                  />
                </label>
                <label>
                  Độ đậm
                  <select
                    value={selectedStyle?.fontWeight || '400'}
                    onChange={(event) => style('fontWeight', event.target.value)}
                  >
                    {['300', '400', '500', '600', '700', '800'].map((weight) => (
                      <option key={weight}>{weight}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Căn chữ
                  <select
                    value={selectedStyle?.textAlign || 'left'}
                    onChange={(event) => style('textAlign', event.target.value)}
                  >
                    <option value="left">Trái</option>
                    <option value="center">Giữa</option>
                    <option value="right">Phải</option>
                  </select>
                </label>
                {(
                  [
                    ['paddingTop', 'Khoảng đệm trên'],
                    ['paddingBottom', 'Khoảng đệm dưới'],
                    ['marginTop', 'Khoảng cách trên'],
                    ['marginBottom', 'Khoảng cách dưới'],
                    ['borderRadius', 'Bo góc'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key}>
                    {label} (px)
                    <input
                      type="range"
                      min="0"
                      max={key === 'borderRadius' ? 160 : 240}
                      value={selectedStyle?.[key] ?? 0}
                      onChange={(event) => style(key, Number(event.target.value))}
                    />
                    <small>{selectedStyle?.[key] ?? 0}px</small>
                  </label>
                ))}
                <label>
                  Chiều rộng (%)
                  <input
                    type="range"
                    min="5"
                    max="100"
                    value={selectedStyle?.widthPercent ?? 100}
                    onChange={(event) => style('widthPercent', Number(event.target.value))}
                  />
                </label>
                <label className="inline-check">
                  <input
                    type="checkbox"
                    checked={selectedStyle?.hidden || false}
                    onChange={(event) => style('hidden', event.target.checked)}
                  />
                  Ẩn đối tượng này
                </label>
                <button onClick={() => onEdit(['appearance', selection.key], {})}>
                  Khôi phục giao diện gốc
                </button>
              </div>
            )}
          </fieldset>
          <footer>
            <small>Đổi ngay trên trang · tự lưu nháp</small>
            <button onClick={() => setSelection(null)}>Xong</button>
          </footer>
        </aside>
      )}
      {library && (
        <div className="inline-modal-backdrop" data-cms-toolbar>
          <section
            className="inline-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Đổi ảnh trực tiếp"
          >
            <header>
              <h2>Chọn ảnh thay thế</h2>
              <button
                onClick={() => {
                  setLibrary(null)
                  setPendingImage(null)
                }}
                aria-label="Đóng thư viện ảnh"
              >
                ×
              </button>
            </header>
            <div className="inline-media-tools">
              <input
                aria-label="Tìm ảnh thay thế"
                type="search"
                placeholder="Tìm ảnh…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button
                disabled={props.demo || props.disabled}
                onClick={() => upload.current?.click()}
              >
                Tải ảnh mới
              </button>
              <input
                hidden
                ref={upload}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) {
                    beforeMedia.current = new Set(Object.keys(content.media))
                    setPendingImage(library)
                    void props.onUpload(file)
                  }
                  event.target.value = ''
                }}
              />
            </div>
            <div className="inline-media-grid">
              {Object.entries(content.media)
                .filter(([name, meta]) =>
                  (name + ' ' + meta.alt)
                    .toLocaleLowerCase('vi')
                    .includes(search.toLocaleLowerCase('vi')),
                )
                .map(([name, meta]) => (
                  <button
                    key={name}
                    disabled={props.disabled}
                    onClick={() => {
                      onEdit(library, name)
                      setLibrary(null)
                    }}
                  >
                    <img src={imageSource(name)} alt="" loading="lazy" />
                    <span>{meta.alt || name}</span>
                  </button>
                ))}
            </div>
          </section>
        </div>
      )}
      {publishOpen && (
        <div className="inline-modal-backdrop" data-cms-toolbar>
          <section
            className="inline-modal inline-confirm"
            role="dialog"
            aria-modal="true"
            aria-label="Xuất bản thay đổi trực tiếp"
          >
            <header>
              <h2>Xuất bản thay đổi</h2>
              <button onClick={() => setPublishOpen(false)} aria-label="Đóng xuất bản">
                ×
              </button>
            </header>
            <p>{status}</p>
            {props.message && <p role="status">{props.message}</p>}
            {props.issues.length > 0 && (
              <div role="alert">
                <strong>Cần sửa {props.issues.length} lỗi trước khi xuất bản</strong>
                <ul>
                  {props.issues.slice(0, 12).map((issue, index) => (
                    <li key={index}>
                      {issue.path.join(' › ')}: {issue.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {props.demo && (
              <p>
                Chế độ xem thử: chưa có quyền ghi Git. Cấu hình đăng nhập GitHub trên Vercel để xuất
                bản thật.
              </p>
            )}
            <div className="inline-confirm-actions">
              <button onClick={props.onExport}>Tải bản nháp JSON</button>
              <button
                className="inline-publish"
                disabled={(!props.canPublish && !props.uncertain) || props.busy || props.demo}
                onClick={props.onPublish}
              >
                {props.busy
                  ? 'Đang lưu…'
                  : props.uncertain
                    ? 'Thử lại cùng thao tác'
                    : 'Xuất bản lên GitHub'}
              </button>
            </div>
            {props.publication?.url && (
              <a href={props.publication.url} target="_blank" rel="noreferrer">
                Xem commit GitHub ↗
              </a>
            )}
            <button onClick={props.onReload} disabled={props.uncertain || props.busy}>
              Tải lại nội dung đã xuất bản
            </button>
          </section>
        </div>
      )}
      {hiddenList && (
        <div className="inline-modal-backdrop" data-cms-toolbar>
          <section
            className="inline-modal inline-confirm"
            role="dialog"
            aria-modal="true"
            aria-label="Khôi phục đối tượng đã ẩn"
          >
            <header>
              <h2>Đối tượng đã ẩn</h2>
              <button onClick={() => setHiddenList(false)} aria-label="Đóng danh sách đã ẩn">
                ×
              </button>
            </header>
            {Object.entries(content.appearance)
              .filter(([, style]) => style.hidden)
              .map(([key, style], index) => (
                <div key={key}>
                  <span>Đối tượng {index + 1}</span>
                  <button onClick={() => onEdit(['appearance', key], { ...style, hidden: false })}>
                    Hiện lại đối tượng {index + 1}
                  </button>
                </div>
              ))}
          </section>
        </div>
      )}
      {logoutOpen && (
        <div className="inline-modal-backdrop" data-cms-toolbar>
          <section
            className="inline-modal inline-confirm"
            role="dialog"
            aria-modal="true"
            aria-label="Thoát sửa trực tiếp"
          >
            <h2>Thoát chế độ chỉnh sửa?</h2>
            <p>
              Nháp vẫn được giữ trên trình duyệt này. Thay đổi chỉ công khai sau khi xuất bản thành
              công.
            </p>
            <div className="inline-confirm-actions">
              <button onClick={() => setLogoutOpen(false)}>Tiếp tục sửa</button>
              <button onClick={props.onLogout}>Đăng xuất GitHub</button>
              <button onClick={props.onExit}>Về chế độ xem website</button>
            </div>
          </section>
        </div>
      )}
      {props.message && !publishOpen && (
        <div className="inline-editor-notice" data-cms-toolbar role="status">
          {props.message}
        </div>
      )}
    </>
  )
}
