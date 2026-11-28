// Small authored icons in one stroke weight (2px, round caps).

const common = {
  width: 20,
  height: 20,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export function SunIcon() {
  return (
    <svg {...common}>
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4" />
    </svg>
  )
}

export function MoonIcon() {
  return (
    <svg {...common}>
      <path d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5Z" />
    </svg>
  )
}

export function RestartIcon() {
  return (
    <svg {...common}>
      <path d="M3.5 10a6.5 6.5 0 1 0 2-4.7" />
      <path d="M3.5 3v3.5H7" />
    </svg>
  )
}

/** The Komitaj mark: two lines meeting at an interchange. */
export function Mark() {
  return (
    <svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true">
      <path d="M2 16 H28" stroke="var(--line-0)" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M6 16 L14 6 H24"
        stroke="var(--line-1)"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="6" cy="16" r="3.5" fill="var(--bar)" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="6" r="3.5" fill="var(--bar)" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

export function BackIcon() {
  return (
    <svg {...common}>
      <path d="M12 4 6 10l6 6" />
    </svg>
  )
}

/** A five-point star; `filled` for earned stars, outline for missing ones. */
export function StarIcon({ filled, size = 20 }: { filled: boolean; size?: number }) {
  return (
    <svg {...common} width={size} height={size} strokeWidth={1.75}>
      <path
        d="M10 2.5l2.3 4.8 5.2.7-3.8 3.6.9 5.2L10 14.3l-4.6 2.5.9-5.2-3.8-3.6 5.2-.7Z"
        fill={filled ? 'currentColor' : 'none'}
      />
    </svg>
  )
}

export function GearIcon() {
  return (
    <svg {...common}>
      <circle cx="10" cy="10" r="2.75" />
      <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" />
      <circle cx="10" cy="10" r="5.5" />
    </svg>
  )
}

/** An open book: the command reference. */
export function BookIcon() {
  return (
    <svg {...common}>
      <path d="M10 5.5C8.5 4.2 6.2 3.8 3 4v11c3.2-.2 5.5.2 7 1.5 1.5-1.3 3.8-1.7 7-1.5V4c-3.2-.2-5.5.2-7 1.5Z" />
      <path d="M10 5.5v11" />
    </svg>
  )
}
