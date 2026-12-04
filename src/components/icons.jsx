const base = {
  viewBox: '0 0 64 64',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className: 'size-14',
}

export function EnvelopeIcon() {
  return (
    <svg {...base}>
      <rect x="16" y="6" width="32" height="52" rx="3" />
      <path d="M16 9 L32 24 L48 9" />
      <circle cx="32" cy="38" r="7" />
      <path d="M29 38h6M32 35v6" />
    </svg>
  )
}

export function GreetingIcon() {
  return (
    <svg {...base}>
      <path d="M10 14h36a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H28l-10 9v-9h-8a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" />
      <path d="M28 21l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" />
      <path d="M54 8l1.5 3M58 14l-3 1" />
    </svg>
  )
}

export function FirstFootIcon() {
  return (
    <svg {...base}>
      <path d="M8 58V10a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v48" />
      <path d="M4 58h56" />
      <circle cx="28" cy="34" r="1.6" fill="currentColor" />
      <ellipse cx="44" cy="46" rx="4" ry="6" transform="rotate(-15 44 46)" />
      <ellipse cx="54" cy="34" rx="4" ry="6" transform="rotate(-15 54 34)" />
    </svg>
  )
}

export function FruitTrayIcon() {
  return (
    <svg {...base}>
      <path d="M6 44h52l-6 10H12z" />
      <circle cx="22" cy="34" r="9" />
      <circle cx="42" cy="34" r="9" />
      <circle cx="32" cy="22" r="9" />
      <path d="M32 13c0-4 3-6 6-6" />
    </svg>
  )
}
