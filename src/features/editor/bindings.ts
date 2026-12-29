import type { ManagedContent } from '../../content/managed-schema'
import copyFields from '../../content/copy-fields.json' with { type: 'json' }
import { fieldLabel } from '../admin/labels'
import { editorInstance } from '../../content/editor-instance'
import { isRecord, getValue } from '../admin/model'
import type { FieldPath } from '../admin/model'
export interface EditableField {
  path: FieldPath
  label: string
  value: string
  kind: 'text' | 'image' | 'link' | 'color' | 'video'
}
const textFields = new Set([
  'name',
  'title',
  'subtitle',
  'description',
  'intro',
  'climate',
  'approach',
  'body',
  'label',
  'tagline',
  'contactEmail',
  'contactPhone',
  'contactAddress',
  'slogan',
  'alt',
])
const imageFields = new Set(['image', 'secondaryImage', 'texture'])
const normalize = (value: string) => value.replace(/\s+/g, ' ').trim().toLocaleLowerCase('vi')
export function elementKey(element: Element): string {
  const chain: string[] = []
  let node: Element | null = element
  while (node && !node.hasAttribute('data-cms-website')) {
    const route = node.getAttribute('data-cms-route')
    if (route) chain.unshift(`@${encodeURIComponent(route)}`)
    const name = node.getAttribute('data-cms-node')
    const instance = node.getAttribute('data-cms-instance') || 'root'
    if (name) chain.unshift(`${name}~${instance}`)
    node = node.parentElement
  }
  return chain.join('/')
}
export function styleSheet(appearance: ManagedContent['appearance']): string {
  return Object.entries(appearance)
    .map(([key, style]) => {
      const selector = key
        .split('/')
        .map((part) => {
          if (part.startsWith('@')) return `[data-cms-route="${decodeURIComponent(part.slice(1))}"]`
          const [node, instance] = part.split('~')
          return `[data-cms-node="${node}"][data-cms-instance="${instance}"]`
        })
        .join(' ')
      const rules = Object.entries(style)
        .map(([property, value]) => {
          if (property === 'hidden') return value ? 'display:none!important' : ''
          if (property === 'widthPercent') return `width:${value}%!important`
          const name = property.replace(/[A-Z]/g, (char) => '-' + char.toLowerCase())
          const unit = typeof value === 'number' && property !== 'opacity' ? 'px' : ''
          return `${name}:${value}${unit}!important`
        })
        .filter(Boolean)
        .join(';')
      return `${selector}{${rules}}`
    })
    .join('\n')
}
export function editableCandidates(element: Element, content: ManagedContent): EditableField[] {
  const fields: EditableField[] = []
  const seen = new Set<string>()
  const all: EditableField[] = []
  const classifications: Record<string, string> = copyFields
  const add = (path: FieldPath, kind: EditableField['kind'], direct = false) => {
    const value = getValue(content, path)
    const key = JSON.stringify(path)
    if (typeof value !== 'string' || seen.has(key)) return
    const field = {
      path,
      value,
      kind,
      label: path[0] === 'copy' ? value.slice(0, 70) || String(path.at(-1)) : fieldLabel(path),
    }
    if (direct) {
      seen.add(key)
      fields.push(field)
    } else all.push(field)
  }
  const scan = (value: unknown, path: FieldPath = []) => {
    if (typeof value === 'string') {
      if (path[0] === 'copy') {
        const kind = classifications[String(path[1])]
        if (kind === 'template') return
        add(
          path,
          kind === 'image'
            ? 'image'
            : kind === 'link'
              ? 'link'
              : kind === 'video'
                ? 'video'
                : 'text',
        )
      } else if (textFields.has(String(path.at(-1)))) add(path, 'text')
      else if (imageFields.has(String(path.at(-1)))) add(path, 'image')
      else if (path.at(-1) === 'to') add(path, 'link')
    } else if (Array.isArray(value)) value.forEach((entry, index) => scan(entry, [...path, index]))
    else if (isRecord(value))
      for (const [key, entry] of Object.entries(value))
        if (!['appearance', 'media', 'seo'].includes(String(path[0] ?? key)))
          scan(entry, [...path, key])
  }
  scan(content)
  if (element instanceof HTMLAnchorElement) {
    const href = element.getAttribute('href')
    const caption = normalize(element.textContent || '')
    content.site.navigation.forEach((item, index) => {
      if (item.to === href && normalize(item.label) === caption) {
        add(['site', 'navigation', index, 'label'], 'text', true)
        add(['site', 'navigation', index, 'to'], 'link', true)
      }
      item.children?.forEach((child, childIndex) => {
        if (child.to === href && normalize(child.label) === caption) {
          add(['site', 'navigation', index, 'children', childIndex, 'label'], 'text', true)
          add(['site', 'navigation', index, 'children', childIndex, 'to'], 'link', true)
        }
      })
    })
  }

  for (const [attribute, kind] of [
    ['data-cms-text', 'text'],
    ['data-cms-image', 'image'],
    ['data-cms-alt', 'text'],
    ['data-cms-link', 'link'],
    ['data-cms-background', 'color'],
  ] as const) {
    const raw = element.getAttribute(attribute)
    if (!raw) continue
    try {
      const parsed: unknown = JSON.parse(raw)
      const paths = attribute === 'data-cms-text' ? parsed : [parsed]
      if (Array.isArray(paths))
        for (const path of paths)
          if (
            Array.isArray(path) &&
            path.every((item) => typeof item === 'string' || typeof item === 'number')
          )
            add(path, kind, true)
    } catch {
      /* Invalid DOM bindings never become content paths. */
    }
  }
  const instance = element.getAttribute('data-cms-instance')
  const boundRecord = (field: EditableField) =>
    instance &&
    instance !== 'root' &&
    editorInstance(getValue(content, field.path.slice(0, -1))) === instance
  const recordImages = all.filter((field) => field.kind === 'image' && boundRecord(field))
  if (element instanceof HTMLImageElement && !fields.some((field) => field.kind === 'image')) {
    const name = element.dataset.cmsImageName
    const src = element.getAttribute('src') || ''
    for (const field of recordImages.length
      ? recordImages
      : all.filter((field) => field.kind === 'image')) {
      const file = field.value.includes('.') ? field.value : `${field.value}.jpg`
      const stem = file.replace(/\.[^.]+$/, '')
      if (
        (name === field.value ||
          name === file ||
          src.includes(`/images/${file}`) ||
          src.includes(`/optimized/${stem}-`)) &&
        !seen.has(JSON.stringify(field.path))
      ) {
        seen.add(JSON.stringify(field.path))
        fields.push(field)
      }
    }
  } else if (!(element instanceof HTMLImageElement)) {
    const text = normalize(element.textContent || '')
    if (text && text.length < 20_000)
      for (const field of all.filter((field) => field.kind === 'text')) {
        const value = normalize(field.value)
        if (
          value &&
          (value === text ||
            (element.tagName === 'H1' && text.includes(value) && value.length > 15)) &&
          !seen.has(JSON.stringify(field.path))
        ) {
          seen.add(JSON.stringify(field.path))
          fields.push(field)
        }
      }
  }
  if (element instanceof HTMLAnchorElement && !fields.some((field) => field.kind === 'link')) {
    const href = element.getAttribute('href')
    for (const field of all.filter((field) => field.kind === 'link' && field.value === href))
      if (!seen.has(JSON.stringify(field.path))) {
        seen.add(JSON.stringify(field.path))
        fields.push(field)
      }
  }
  return fields.slice(0, 30)
}
