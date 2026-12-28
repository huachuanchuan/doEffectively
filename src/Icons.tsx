import type { ButtonHTMLAttributes } from 'react'

const paths = {
  plus: 'M12 5v14M5 12h14',
  check: 'm5 12 4 4L19 6',
  back: 'M19 12H5m7-7-7 7 7 7',
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 5 5',
  mini: 'M4 8h16M4 16h16M8 4l4 4 4-4M8 20l4-4 4 4',
  expand: 'M4 10V4h6m4 16h6v-6M4 4l6 6m4 4 6 6',
  settings: 'm9 4 .7-2h4.6l.7 2 2 1.2 2.1-.4 2.3 4-1.4 1.6v3.2l1.4 1.6-2.3 4-2.1-.4-2 1.2-.7 2H9.7L9 20l-2-1.2-2.1.4-2.3-4L4 13.6v-3.2L2.6 8.8l2.3-4L7 5.2 9 4ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  focus: 'M20.5 13.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM10 2h4m-2 0v3m6 2 1.5-1.5M12 14l3-4',
  more: 'M5 12h.1m6.9 0h.1m6.9 0h.1',
  close: 'm6 6 12 12M18 6 6 18',
  pin: 'm8 3 8.5.1L16 5l-1 1 .5 5 3 3v1h-13v-1l3-3 .5-5-1-1V3Zm4 12v6',
  edit: 'm4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5Zm10-10 4 4',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7',
  sort: 'M4 6h16M4 12h11M4 18h6',
  calendar: 'M7 3v4m10-4v4M3 10h18M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 14h2m4 0h2m-8 3h2',
  folder: 'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
  arrow: 'M12 20V4m-7 7 7-7 7 7',
  play: 'M7 4v16l13-8Z',
  pause: 'M8 5v14m8-14v14',
  stop: 'M5 5h14v14H5z',
  sliders: 'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  right: 'm9 5 7 7-7 7',
  flag: 'M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
}
type Name = keyof typeof paths
export function Icon({ name, size = 18 }: { name: Name, size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={name === 'more' ? 3.5 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
}

export function IconButton({ name, label, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { name: Name, label: string }) {
  return <button type="button" className="icon-button" aria-label={label} title={label} {...props}><Icon name={name} /></button>
}

export function EmptyList() {
  return <svg className="empty-art" width="100" height="72" viewBox="0 0 100 72" fill="none" aria-hidden="true">
    <rect x="28" y="8" width="42" height="52" rx="8" fill="var(--surface)" stroke="currentColor" strokeWidth="2" />
    <path d="M39 22h20M39 32h14M39 42h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <circle cx="67" cy="48" r="14" fill="currentColor" stroke="var(--surface)" strokeWidth="3" />
    <path d="m61 48 4 4 8-8" stroke="var(--surface)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}
