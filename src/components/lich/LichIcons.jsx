const base = {
  viewBox: '0 0 64 64',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className: 'size-16',
}

export function CaChep() {
  return (
    <svg {...base}>
      <path d="M12 36c6-12 18-17 30-13 4 1 7 4 9 7-3 4-7 7-12 8-11 3-21 2-27-2z" />
      <path d="M12 36l-7-9 1 11-5 8 11-5" />
      <path d="M28 23c2-5 7-8 12-8-1 4-2 7-4 9" />
      <circle cx="44" cy="29" r="1.6" fill="currentColor" />
      <path d="M50 36c3 2 6 2 9 1" />
    </svg>
  )
}
