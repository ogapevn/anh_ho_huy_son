import { useState } from 'react'
import { defaultContent } from '../../content/managed-content'
import copyFields from '../../content/copy-fields.json'
import { fieldLabel } from './labels'
import { fieldId, getValue, isRecord, type FieldIssue, type FieldPath } from './model'

const choices: Record<string, readonly string[]> = {
  region: ['coastal', 'urban', 'highland'],
  area: ['coastal', 'urban', 'highland'],
  collection: ['coastal', 'urban', 'highland'],
  group: ['white-cream', 'green', 'orange-earth', 'blue', 'grey-neutral', 'yellow', 'red-pink'],
  mode: ['direct', 'floor'],
}
const optionLabels: Record<string, string> = {
  coastal: 'Ven biển',
  urban: 'Đô thị',
  highland: 'Vùng cao',
  decorative: 'Sơn trang trí',
  stone: 'Sơn đá',
  sports: 'Sơn thể thao',
  exterior: 'Ngoại thất',
  interior: 'Nội thất',
  direct: 'Nhập diện tích tường',
  floor: 'Tính theo diện tích sàn',
  'white-cream': 'Trắng & kem',
  green: 'Xanh lá',
  'orange-earth': 'Cam & đất',
  blue: 'Xanh dương',
  'grey-neutral': 'Xám trung tính',
  yellow: 'Vàng',
  'red-pink': 'Đỏ & hồng',
}

function newItem(path: FieldPath, items: unknown[]): unknown {
  const key = String(path.at(-1))
  const fallback = getValue(defaultContent, path)
  const source: unknown = items[0] ?? (Array.isArray(fallback) ? fallback[0] : undefined)
  if (isRecord(source)) {
    const copy: Record<string, unknown> = JSON.parse(JSON.stringify(source))
    for (const key of ['id', 'slug', 'code'])
      if (typeof copy[key] === 'string')
        copy[key] = `${copy[key]}-${crypto.randomUUID().slice(0, 6)}`
    return copy
  }
  if (typeof source === 'string') return source
  if (key === 'children') return { label: 'Mục menu mới', to: '/' }
  if (key === 'paragraphs') return { title: 'Đoạn mới', body: '' }
  if (key === 'applications') return 'Ứng dụng mới'
  if (key === 'colorCodes') return defaultContent.catalog.colors[0]?.code || ''
  return ''
}
interface Props {
  value: unknown
  path: FieldPath
  onChange: (path: FieldPath, value: unknown) => void
  issues: FieldIssue[]
  images: Record<string, string>
  media: Record<string, unknown>
}
export function FormEditor({ value, path, onChange, issues, images, media }: Props) {
  const key = String(path.at(-1))
  const id = fieldId(path)
  const label = fieldLabel(path)
  const errors = issues.filter((issue) => JSON.stringify(issue.path) === JSON.stringify(path))
  const props = { onChange, issues, images, media }
  if (Array.isArray(value)) {
    const items: unknown[] = value
    const minimum =
      key === 'slides'
        ? 12
        : [
              'colors',
              'colorGroups',
              'regions',
              'stories',
              'spaces',
              'zones',
              'buckets',
              'navigation',
            ].includes(key)
          ? 1
          : 0
    return (
      <section className="admin-collection" aria-label={label} id={id} tabIndex={-1}>
        <div className="admin-collection-heading">
          <h3>
            {label} <small>{items.length}</small>
          </h3>
          <button type="button" onClick={() => onChange(path, [...items, newItem(path, items)])}>
            Thêm {label.toLocaleLowerCase('vi')}
          </button>
        </div>
        {key === 'slides' && (
          <p className="admin-hint">
            Banner cần ít nhất 12 cảnh; mỗi nhóm luôn cần ít nhất một thùng sơn.
          </p>
        )}
        {items.map((item, index) => (
          <details key={index} className="admin-item" open={items.length < 3 || undefined}>
            <summary>
              {index + 1}.{' '}
              {isRecord(item)
                ? String(
                    item.title ||
                      item.name ||
                      item.label ||
                      item.code ||
                      item.id ||
                      item.slug ||
                      label,
                  )
                : String(item || label)}
            </summary>
            <div className="admin-item-body">
              <div className="admin-item-actions">
                <button
                  type="button"
                  disabled={index === 0}
                  aria-label={`Đưa ${label} ${index + 1} lên`}
                  onClick={() => {
                    const copy = [...items]
                    ;[copy[index - 1], copy[index]] = [copy[index], copy[index - 1]]
                    onChange(path, copy)
                  }}
                >
                  ↑ Lên
                </button>
                <button
                  type="button"
                  disabled={index === items.length - 1}
                  aria-label={`Đưa ${label} ${index + 1} xuống`}
                  onClick={() => {
                    const copy = [...items]
                    ;[copy[index + 1], copy[index]] = [copy[index], copy[index + 1]]
                    onChange(path, copy)
                  }}
                >
                  ↓ Xuống
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange(path, [
                      ...items.slice(0, index + 1),
                      newItem(path, [item]),
                      ...items.slice(index + 1),
                    ])
                  }
                >
                  Nhân bản
                </button>
                <button
                  type="button"
                  className="admin-danger"
                  disabled={items.length <= minimum}
                  onClick={() =>
                    onChange(
                      path,
                      items.filter((_, i) => i !== index),
                    )
                  }
                >
                  Xóa mục
                </button>
              </div>
              <FormEditor {...props} value={item} path={[...path, index]} />
            </div>
          </details>
        ))}
        {errors.map((error) => (
          <p className="admin-error" key={error.message}>
            {error.message}
          </p>
        ))}
      </section>
    )
  }
  if (isRecord(value)) {
    const fields: Record<string, unknown> = { ...value }
    if (path.join('.') === 'site')
      for (const optional of ['contactEmail', 'contactPhone', 'contactAddress'])
        if (!(optional in fields)) fields[optional] = undefined
    if (path.at(-2) === 'navigation' && !('children' in fields)) fields.children = []
    if (path[1] === 'branches')
      for (const optional of ['address', 'phone', 'hours'])
        if (!(optional in fields)) fields[optional] = undefined
    if (path[0] === 'seo' && path.length === 2) {
      if (!('image' in fields)) fields.image = undefined
      if (!('noindex' in fields)) fields.noindex = false
    }
    return (
      <section className="admin-object" id={id} tabIndex={-1}>
        {path.length > 1 && typeof path.at(-1) === 'string' && path[0] !== 'media' && (
          <h3>{label}</h3>
        )}
        <div className="admin-fields">
          {Object.entries(fields).map(([child, entry]) =>
            child === 'schemaVersion' ? null : (
              <div
                key={child}
                className={typeof entry === 'object' ? 'admin-field-group' : undefined}
              >
                <FormEditor {...props} value={entry} path={[...path, child]} />
              </div>
            ),
          )}
        </div>
      </section>
    )
  }
  const inherited = value === undefined
  const numeric = typeof value === 'number' || typeof getValue(defaultContent, path) === 'number'
  const text = typeof value === 'string' ? value : ''
  const fieldTypes: Record<string, string> = copyFields
  const classification = path[0] === 'copy' ? fieldTypes[String(path[1])] : undefined
  const imageField =
    ['image', 'secondaryImage', 'texture'].includes(key) || classification === 'image'
  const fileName = text.includes('.') ? text : `${text}.jpg`
  const options =
    key === 'category'
      ? path[0] === 'hero'
        ? ['decorative', 'stone', 'sports']
        : path[1] === 'spaces'
          ? ['exterior', 'interior']
          : undefined
      : key === 'id' && path[1] === 'regions'
        ? choices.region
        : key === 'value' && path[1] === 'colorGroups'
          ? choices.group
          : choices[key]
  const change = (next: unknown) => onChange(path, next)
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      {inherited && path[0] === 'site' && (
        <small className="admin-hint">
          Giá trị kế thừa từ cấu hình website. Nhập để thay thế; để trống sau khi sửa sẽ xóa giá trị
          công khai.
        </small>
      )}
      {typeof value === 'boolean' ? (
        <input
          id={id}
          type="checkbox"
          checked={value}
          onChange={(event) => change(event.target.checked)}
        />
      ) : numeric ? (
        <input
          id={id}
          type="number"
          step="any"
          value={typeof value === 'number' && Number.isFinite(value) ? value : ''}
          onChange={(event) =>
            change(event.target.value === '' ? null : Number(event.target.value))
          }
          aria-invalid={!!errors.length}
        />
      ) : imageField ? (
        <div className="admin-image-picker">
          <select
            id={id}
            value={text}
            onChange={(event) => change(event.target.value)}
            aria-invalid={!!errors.length}
          >
            <option value="">Chọn ảnh trong thư viện</option>
            {Object.keys(media).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
            {text && !(text in media) && <option value={text}>{text}</option>}
          </select>
          {text && (
            <img
              alt={`Xem trước ${label.toLowerCase()}`}
              loading="lazy"
              src={images[fileName] || `/images/${fileName}`}
            />
          )}
          {path[0] === 'seo' && (
            <button type="button" onClick={() => onChange(path, undefined)}>
              Bỏ ảnh chia sẻ
            </button>
          )}
        </div>
      ) : options ? (
        <select
          id={id}
          value={text}
          onChange={(event) => change(event.target.value)}
          aria-invalid={!!errors.length}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {optionLabels[option] || option}
            </option>
          ))}
        </select>
      ) : ['hex', 'background', 'accent'].includes(key) ? (
        <div className="admin-color">
          <input
            aria-label={`Chọn ${label}`}
            type="color"
            value={/^#[\da-f]{6}$/i.test(text) ? text : '#000000'}
            onChange={(event) => change(event.target.value)}
          />
          <input
            id={id}
            value={text}
            onChange={(event) => change(event.target.value)}
            aria-invalid={!!errors.length}
          />
        </div>
      ) : text.length > 100 ||
        [
          'description',
          'body',
          'intro',
          'climate',
          'approach',
          'path',
          'contactAddress',
          'address',
          'alt',
        ].includes(key) ||
        path[0] === 'copy' ? (
        <textarea
          id={id}
          value={text}
          rows={key === 'path' ? 5 : 3}
          onChange={(event) => change(event.target.value)}
          aria-invalid={!!errors.length}
        />
      ) : (
        <input
          id={id}
          value={text}
          onChange={(event) => change(event.target.value)}
          aria-invalid={!!errors.length}
        />
      )}
      {classification === 'link' && (
        <small className="admin-hint">Đường dẫn nội bộ hoặc HTTPS.</small>
      )}
      {classification === 'video' && (
        <small className="admin-hint">
          Chọn URL HTTPS hoặc video đang có trong thư mục website; API tải ảnh không nhận video.
        </small>
      )}
      {classification === 'template' && (
        <small className="admin-hint">Giữ nguyên các biến trong dấu ngoặc nhọn.</small>
      )}
      {errors.map((error) => (
        <p className="admin-error" key={error.message}>
          {error.message}
        </p>
      ))}
    </div>
  )
}
const pageTitles: Record<string, string> = {
  Home: 'Trang chủ',
  BrandPages: 'Giới thiệu & chính sách',
  CatalogPages: 'Danh mục sản phẩm & câu chuyện',
  ColorPages: 'Bảng màu',
  ToolPages: 'Công cụ',
  WarrantyPage: 'Bảo hành',
  BranchPages: 'Chi nhánh',
  Header: 'Đầu trang & menu',
  Footer: 'Chân trang',
  Shared: 'Nội dung dùng chung',
  SearchPage: 'Tìm kiếm',
  ColorSimulator: 'Phối màu',
  PaintCalculator: 'Tính lượng sơn',
}
export function CopyEditor(props: Omit<Props, 'path'> & { initialSearch?: string }) {
  const [search, setSearch] = useState(props.initialSearch || '')
  const [group, setGroup] = useState('')
  const [page, setPage] = useState(0)
  const entries = isRecord(props.value) ? Object.entries(props.value) : []
  const groupOf = (key: string) => key.split('.').slice(0, -1).join('.')
  const groups = [...new Set(entries.map(([key]) => groupOf(key)))]
  const filtered = entries.filter(
    ([key, value]) =>
      (!group || groupOf(key) === group) &&
      `${key} ${String(value)}`.toLocaleLowerCase('vi').includes(search.toLocaleLowerCase('vi')),
  )
  const start = Math.min(page * 24, Math.max(0, Math.ceil(filtered.length / 24) - 1) * 24)
  return (
    <>
      <div className="admin-filters">
        <label>
          Tìm nội dung trang
          <input
            type="search"
            aria-label="Tìm nội dung trang"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(0)
            }}
            placeholder="Tìm theo nội dung hoặc khóa…"
          />
        </label>
        <label>
          Nhóm nội dung
          <select
            value={group}
            onChange={(event) => {
              setGroup(event.target.value)
              setPage(0)
            }}
          >
            <option value="">Tất cả trang</option>
            {groups.map((key) => (
              <option key={key} value={key}>
                {pageTitles[key.split('.').at(-1) || ''] || key}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="admin-hint">
        {filtered.length} / {entries.length} nội dung. Các khóa gắn với vị trí trên website; không
        đổi tên khóa.
      </p>
      {filtered.slice(start, start + 24).map(([key, value]) => (
        <section className="admin-copy-card" key={key}>
          <small>{pageTitles[groupOf(key).split('.').at(-1) || ''] || groupOf(key)}</small>
          <FormEditor {...props} value={value} path={['copy', key]} />
        </section>
      ))}
      <div className="admin-pagination">
        <button disabled={!start} onClick={() => setPage(Math.max(0, page - 1))}>
          Trang trước
        </button>
        <span>
          {filtered.length ? start + 1 : 0}–{Math.min(start + 24, filtered.length)}
        </span>
        <button disabled={start + 24 >= filtered.length} onClick={() => setPage(page + 1)}>
          Trang sau
        </button>
      </div>
    </>
  )
}
