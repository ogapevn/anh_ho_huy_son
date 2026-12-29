import type { SVGProps } from 'react'

const paths = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  search: 'm21 21-5-5m2-6a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M6 18 18 6',
  heart:
    'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  check: 'm5 12 4 4L19 6',
  chevron: 'm8 4 8 8-8 8',
  palette:
    'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 0-4h-1a2 2 0 0 1 0-4h4a5 5 0 0 0 0-10ZM7 8h.01M12 6h.01M17 8h.01M6 13h.01',
  calculator: 'M6 3h12v18H6ZM8 6h8M9 10h.01M15 10h.01M9 14h.01M15 14h.01M9 18h.01M15 18h.01',
  home: 'm3 11 9-8 9 8M5 9v12h14V9M9 21v-8h6v8',
  shield: 'M12 3 3 7v5c0 6 9 10 9 10s9-4 9-10V7ZM8 12l3 3 5-6',
  phone: 'M5 3h4l2 5-3 2a13 13 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
} satisfies Record<string, string>

export type IconName = keyof typeof paths
export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-cms-node="components.ui.Icon.2"
      data-cms-instance="root"
      {...props}
    >
      <path d={paths[name]} data-cms-node="components.ui.Icon.1" data-cms-instance="root" />
    </svg>
  )
}
