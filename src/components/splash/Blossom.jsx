const COLORS = {
  dao: { petal: '#F9B4CE', edge: '#EE7FA6', heart: '#C2185B', stamen: '#FFE08A' },
  mai: { petal: '#FFD23F', edge: '#F5A800', heart: '#F28C28', stamen: '#E8590C' },
}

export function Blossom({ x, y, rotate, scale, bud, kind }) {
  const c = COLORS[kind]
  if (bud) {
    return (
      <g transform={`translate(${x} ${y}) rotate(${rotate * 5}) scale(${scale})`}>
        <ellipse cx="0" cy="-3" rx="4.5" ry="6.5" fill={c.edge} />
        <path d="M-4 1 Q0 7 4 1 Q0 3 -4 1Z" fill="#5c7a2e" />
      </g>
    )
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-7.5" rx="6" ry="8" fill={c.petal} stroke={c.edge} strokeWidth="0.8" transform={`rotate(${a})`} />
      ))}
      <circle r="3.4" fill={c.heart} />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx="0" cy="-4.6" r="0.9" fill={c.stamen} transform={`rotate(${a})`} />
      ))}
    </g>
  )
}
