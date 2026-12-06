const clamp = (v) => Math.min(100, Math.max(0, v))

// Vị trí thanh trượt (%) theo toạ độ con trỏ trong khung
export const posFromPointer = (clientX, rect) => clamp(((clientX - rect.left) / rect.width) * 100)

const KEYS = { ArrowLeft: (p) => p - 5, ArrowDown: (p) => p - 5, ArrowRight: (p) => p + 5, ArrowUp: (p) => p + 5, Home: () => 0, End: () => 100 }

// null = phím không thuộc thanh trượt
export const posFromKey = (pos, key) => (KEYS[key] ? clamp(KEYS[key](pos)) : null)
