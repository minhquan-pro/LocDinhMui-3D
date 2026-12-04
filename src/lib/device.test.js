import { describe, it, expect } from 'vitest'
import { hasWebGL, isMobile, isInAppBrowser } from './device.js'

const docWith = (getContext) => ({ createElement: () => ({ getContext }) })

describe('hasWebGL', () => {
  it('is false when no context is available', () => {
    expect(hasWebGL(docWith(() => null))).toBe(false)
  })

  it('is true when a webgl context is returned', () => {
    expect(hasWebGL(docWith((type) => (type === 'webgl2' ? {} : null)))).toBe(true)
  })

  it('falls back to webgl1', () => {
    expect(hasWebGL(docWith((type) => (type === 'webgl' ? {} : null)))).toBe(true)
  })

  it('is false when getContext throws', () => {
    expect(
      hasWebGL(
        docWith(() => {
          throw new Error('blocked')
        }),
      ),
    ).toBe(false)
  })
})

describe('isMobile', () => {
  const win = (coarse, innerWidth) => ({ innerWidth, matchMedia: () => ({ matches: coarse }) })

  it('is true for coarse pointers', () => {
    expect(isMobile(win(true, 1200))).toBe(true)
  })

  it('is true for narrow screens', () => {
    expect(isMobile(win(false, 500))).toBe(true)
  })

  it('is false for wide fine-pointer screens', () => {
    expect(isMobile(win(false, 1440))).toBe(false)
  })
})

describe('isInAppBrowser', () => {
  const inApp = {
    threadsIos:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Barcelona 361.0.0.29.106 (iPhone15,3; iOS 18_2; vi_VN)',
    facebookIos:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/490.0.0.40.104;FBBV/123;FBDV/iPhone14,5;FBMD/iPhone;FBSN/iOS;FBSV/18.1]',
    facebookAndroid:
      'Mozilla/5.0 (Linux; Android 14; SM-A546E Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0.0.40.104;]',
    instagram:
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 Instagram 361.0.0.35.82 Android',
    zalo: 'Mozilla/5.0 (Linux; Android 13; M2101K6G) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 Zalo android/12100536 ZaloTheme/light',
  }
  const browsers = {
    chromeMac:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    safariIos:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
    chromeAndroid:
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  }

  it.each(Object.entries(inApp))('detects %s', (_, ua) => {
    expect(isInAppBrowser(ua)).toBe(true)
  })

  it.each(Object.entries(browsers))('leaves %s alone', (_, ua) => {
    expect(isInAppBrowser(ua)).toBe(false)
  })
})
