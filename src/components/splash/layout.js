export const PETALS = 12

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

export function scatter(points, seed) {
  const rand = seeded(seed)
  return points.map(([x, y]) => ({
    x,
    y,
    rotate: rand() * 72,
    scale: 0.7 + rand() * 0.55,
    bud: rand() < 0.22,
  }))
}

export function parallaxOffset(x, y, w, h) {
  return [(x / w) * 2 - 1, (y / h) * 2 - 1]
}

export function petalDrops(seed) {
  const rand = seeded(seed)
  return Array.from({ length: PETALS }, (_, i) => {
    const left = rand() * 23 + (i % 2 ? 76 : 1)
    return {
      left,
      kind: left < 50 ? 'dao' : 'mai',
      delay: rand() * 10,
      duration: 9 + rand() * 6,
      drift: (rand() - 0.5) * 120,
    }
  })
}

export const BANH_SPOTS = {
  desktop: { chung: { x: 0.37, y: 0.2 }, tet: { x: 0.67, y: 0.2 } },
  mobile: { chung: { x: 0.5, y: 0.16 } },
}

export const CUT_CAPTION = 'Ăn miếng bánh chưng, cả năm no đủ!'
