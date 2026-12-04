export function hasWebGL(doc = document) {
  try {
    const canvas = doc.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function isMobile(win = window) {
  return win.matchMedia('(pointer: coarse)').matches || win.innerWidth < 768
}

const IN_APP = /Barcelona|Instagram|FBAN|FBAV|FB_IAB|Zalo|Line\//

export function isInAppBrowser(ua = navigator.userAgent) {
  return IN_APP.test(ua)
}
