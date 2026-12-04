import { Suspense, lazy, useEffect, useRef } from 'react'
import { Analytics } from '@vercel/analytics/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useStore } from './store.js'
import { themes } from './themes.js'
import Hero from './sections/Hero.jsx'
import YearOfGoat from './sections/YearOfGoat.jsx'
import LunarCalendar from './sections/LunarCalendar.jsx'
import Customs from './sections/Customs.jsx'
import Moments from './sections/Moments.jsx'
import MamNguQua from './sections/MamNguQua.jsx'
import PickDesign from './sections/PickDesign.jsx'
import LuckyMoney from './sections/LuckyMoney.jsx'
import Fortune from './sections/Fortune.jsx'
import Countdown from './sections/Countdown.jsx'
import Cursor from './components/Cursor.jsx'
import InAppBanner from './components/InAppBanner.jsx'
import MusicToggle from './components/MusicToggle.jsx'
import Splash from './components/Splash.jsx'
import { BanhLoader } from './components/splash/BanhIcon.jsx'
import FallbackEnvelope from './components/FallbackEnvelope.jsx'
import { hasWebGL, isMobile } from './lib/device.js'
import { applyThemeVars } from './lib/themeVars.js'
import { setLenis } from './lib/scroll.js'

const Stage = lazy(() => import('./three/Stage.jsx'))

const webgl = hasWebGL()
const mobile = isMobile()
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion) return
    const lenis = new Lenis({ anchors: true })
    setLenis(lenis)
    const raf = (time) => lenis.raf(time * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      setLenis(null)
      lenis.destroy()
    }
  }, [])
}

function useThemeVars() {
  const themeIndex = useStore((s) => s.themeIndex)
  useEffect(() => {
    applyThemeVars(themes[themeIndex])
    const id = setTimeout(() => useStore.getState().finishTransition(), 600)
    return () => clearTimeout(id)
  }, [themeIndex])
}

export default function App() {
  useThemeVars()
  useSmoothScroll()
  const mainRef = useRef()
  return (
    <main ref={mainRef} className="relative font-sans">
      <Analytics />
      <Cursor />
      <InAppBanner />
      <MusicToggle />
      <Splash />
      {webgl ? (
        <Suspense fallback={<BanhLoader />}>
          <Stage eventSource={mainRef} mobile={mobile} reducedMotion={reducedMotion} />
        </Suspense>
      ) : (
        <FallbackEnvelope />
      )}
      <Hero />
      <YearOfGoat />
      <LunarCalendar />
      <Customs />
      <Moments />
      <MamNguQua />
      <PickDesign />
      <LuckyMoney />
      <Fortune />
      <Countdown />
    </main>
  )
}
