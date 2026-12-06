import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { CARD_H, CARD_W, TEX_H, TEX_W, drawBack, drawCard, drawPattern, drawSticker } from './patterns.js'
import { isMobile } from '../lib/device.js'

const SCALE = isMobile() ? 2 : 4

export function createStickerTexture(theme) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  drawSticker(canvas.getContext('2d'), 512, theme)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 16
  return texture
}

// Lót mặt trong nắp bao: màu bao sẫm hơn + lưới hoa thị nhũ vàng (lặp lại theo UV của ShapeGeometry)
export function createLiningTexture(theme) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  g.fillStyle = theme.envelope
  g.fillRect(0, 0, 64, 64)
  g.fillStyle = 'rgba(0, 0, 0, 0.42)'
  g.fillRect(0, 0, 64, 64)
  g.fillStyle = theme.gold
  for (const [x, y] of [[16, 16], [48, 48]]) {
    g.beginPath()
    g.moveTo(x, y - 7)
    g.lineTo(x + 7, y)
    g.lineTo(x, y + 7)
    g.lineTo(x - 7, y)
    g.fill()
  }
  const texture = new CanvasTexture(c)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(7, 7)
  return texture
}

export function createCardTexture(theme) {
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W
  canvas.height = CARD_H
  drawCard(canvas.getContext('2d'), theme)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function repaintCardTexture(texture, theme) {
  drawCard(texture.image.getContext('2d'), theme)
  texture.needsUpdate = true
}

function canvasTexture(theme, mode, scale) {
  const canvas = document.createElement('canvas')
  canvas.width = TEX_W * scale
  canvas.height = TEX_H * scale
  drawPattern(canvas.getContext('2d'), theme, canvas.width, canvas.height, mode)
  const texture = new CanvasTexture(canvas)
  texture.anisotropy = 16
  return texture
}

function repaint(texture, theme, mode) {
  const { width, height } = texture.image
  drawPattern(texture.image.getContext('2d'), theme, width, height, mode)
  texture.needsUpdate = true
}

export function createEnvelopeTextures(theme) {
  const map = createPatternTexture(theme, SCALE)
  return { map, metalnessMap: canvasTexture(theme, 'metal', SCALE / 2), roughnessMap: canvasTexture(theme, 'rough', SCALE / 2) }
}

export function repaintEnvelopeTextures(textures, theme) {
  for (const [key, mode] of [['map', 'color'], ['metalnessMap', 'metal'], ['roughnessMap', 'rough']]) {
    repaint(textures[key], theme, mode)
  }
}

export function createPatternTexture(theme, scale = SCALE / 2) {
  const texture = canvasTexture(theme, 'color', scale)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function repaintPatternTexture(texture, theme) {
  repaint(texture, theme, 'color')
}

export function createBackTexture(theme) {
  const canvas = document.createElement('canvas')
  canvas.width = (TEX_W * SCALE) / 2
  canvas.height = (TEX_H * SCALE) / 2
  drawBack(canvas.getContext('2d'), theme, canvas.width, canvas.height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 16
  return texture
}

export function repaintBackTexture(texture, theme) {
  const { width, height } = texture.image
  drawBack(texture.image.getContext('2d'), theme, width, height)
  texture.needsUpdate = true
}
