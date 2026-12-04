import { CanvasTexture, SRGBColorSpace } from 'three'
import { CARD_H, CARD_W, TEX_H, TEX_W, drawCard, drawPattern, drawSticker } from './patterns.js'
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
