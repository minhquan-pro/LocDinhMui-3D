const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" stroke="#1a1a1a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`

const LEAF = '#3f8f3a'

export const FRUIT_ICONS = {
  chuoi: svg(
    [-36, -12, 12, 36]
      .map((r) => `<path transform="rotate(${r} 32 12)" fill="#8cc63f" d="M32 12c-10 10-10 30-2 42 4 3 7 1 6-2-6-11-5-27 0-38z"/>`)
      .join('') + `<path d="M28 8h8v6h-8z" fill="#5d8a2a"/>`,
  ),
  buoi: svg(`<circle cx="32" cy="36" r="22" fill="#d8e36a"/><path d="M32 14v-6" fill="none"/><path d="M33 10c6-6 14-4 16 0-5 4-12 4-16 0z" fill="${LEAF}"/><circle cx="24" cy="30" r="1.5" fill="#1a1a1a" stroke="none"/><circle cx="38" cy="42" r="1.5" fill="#1a1a1a" stroke="none"/>`),
  quat: svg(`<path d="M22 22c-6-8-2-14 4-16 2 6 0 12-4 16zM42 20c4-8 12-8 16-4-4 6-10 7-16 4z" fill="${LEAF}"/><circle cx="20" cy="40" r="11" fill="#f39c1f"/><circle cx="42" cy="38" r="12" fill="#f7a823"/><circle cx="32" cy="52" r="9" fill="#ee8f15"/>`),
  hong: svg(`<ellipse cx="32" cy="38" rx="24" ry="19" fill="#ef5a24"/><path d="M32 22l-9-6 4 9-11 1 10 4M32 22l9-6-4 9 11 1-10 4" fill="${LEAF}"/><path d="M32 22v-8" fill="none"/>`),
  // Phật thủ: củ tròn phía trên, nhiều ngón mảnh uốn cong xoè xuống (khác nải chuối: ngón thẳng, to bản)
  'phat-thu': svg(
    (() => {
      const fingers = [
        'M20 24c-6 6-9 14-6 22 1 4-2 6-4 5',
        'M24 27c-3 8-4 17 0 24 2 3 0 6-3 6',
        'M29 28c-1 9 0 18 3 24 1 3-1 5-3 5',
        'M35 28c1 9 1 17-1 23-1 3 1 5 4 4',
        'M40 27c3 7 5 15 3 22-1 3 2 5 4 3',
        'M44 24c6 5 9 12 8 19 0 3 3 5 5 3',
      ]
      const path = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`
      return (
        fingers.map((d) => path(d, '#1a1a1a', 8)).join('') +
        fingers.map((d) => path(d, '#f6cf3a', 4.5)).join('') +
        `<ellipse cx="32" cy="21" rx="15" ry="10" fill="#f2bf1f"/><path d="M32 11V6" fill="none"/><path d="M33 8c5-5 13-4 15 0-5 4-11 4-15 0z" fill="${LEAF}"/>`
      )
    })(),
  ),
  'mang-cau': svg(`<path d="M32 10c14 0 22 12 20 26-2 13-11 20-20 20s-18-7-20-20C10 22 18 10 32 10z" fill="#9cc65b"/><path d="M18 24c6 4 22 4 28 0M14 36c8 5 28 5 36 0M18 48c6 3 22 3 28 0M26 12c-4 12-4 32 0 43M38 12c4 12 4 32 0 43" fill="none" stroke-width="1.6"/><path d="M32 10V4" fill="none"/>`),
  sung: svg(`<path d="M10 14c14 2 30 10 44 4" fill="none" stroke="#7a4b2a" stroke-width="3"/>${[[18, 26], [30, 30], [42, 26], [24, 42], [38, 42], [31, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#a3c45a"/>`).join('')}`),
  dua: svg(`<path d="M32 8c14 0 24 12 24 26S46 58 32 58 8 48 8 34 18 8 32 8z" fill="#5f9e3c"/><path d="M24 12c4-4 12-4 16 0-3 4-13 4-16 0z" fill="#c9a36b"/><path d="M20 30c2 12 8 20 14 22" fill="none" stroke="#b9d98a"/>`),
  'du-du': svg(`<path d="M30 8c10 0 18 10 20 24 2 16-6 26-18 26S12 48 14 32C16 18 22 8 30 8z" fill="#f29a3a"/><path d="M30 8c-6 8-8 20-6 32" fill="none" stroke="#6fae45" stroke-width="4"/><path d="M30 8V3" fill="none"/>`),
  xoai: svg(`<path d="M20 14c14-6 32 4 34 20 2 14-8 24-22 24-12 0-20-10-22-20-1-10 2-20 10-24z" fill="#f8c630"/><path d="M22 14c-2-4 0-8 4-10" fill="none"/><path d="M26 6c6-4 14-2 16 2-6 3-12 2-16-2z" fill="${LEAF}"/><path d="M42 22c4 3 6 8 6 12" fill="none" stroke="#fff3b0"/>`),
}

export const fruitIconUrl = (id) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(FRUIT_ICONS[id])}`
