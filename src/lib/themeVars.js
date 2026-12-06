export function applyThemeVars(theme) {
  const root = document.documentElement.style
  root.setProperty('--pick-bg', theme.pickBg)
  root.setProperty('--pick-ink', theme.pickInk)
  root.setProperty('--pick-sunburst', theme.pickSunburst)
  root.setProperty('--hero-bg', theme.heroBg)
  root.setProperty('--hero-sunburst', theme.heroSunburst)
  root.setProperty('--hero-ink', theme.heroInk)
  // Màu nhấn của mẫu đang chọn cho các section sau #chon-mau
  root.setProperty('--accent', theme.envelope)
  root.setProperty('--accent-soft', theme.petal)
}
