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
import XuaNay from './sections/XuaNay.jsx'
import AmThuc from './sections/AmThuc.jsx'
import PickDesign from './sections/PickDesign.jsx'
import LuckyMoney from './sections/LuckyMoney.jsx'
import Countdown from './sections/Countdown.jsx'
import Cursor from './components/Cursor.jsx'
import InAppBanner from './components/InAppBanner.jsx'
import MusicToggle from './components/MusicToggle.jsx'
import Splash from './components/Splash.jsx'
import { BanhLoader } from './components/splash/BanhIcon.jsx'
import FallbackEnvelope from './components/FallbackEnvelope.jsx'
import PageColors from './components/PageColors.jsx'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import { hasWebGL, isMobile } from './lib/device.js'
import { applyThemeVars } from './lib/themeVars.js'
import { noteScroll, onAnchorClick, setLenis } from './lib/scroll.js'

const Stage = lazy(() => import('./three/Stage.jsx'))

const webgl = hasWebGL()
const mobile = isMobile()
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion) return
    const lenis = new Lenis({ anchors: true, lerp: 0.08, wheelMultiplier: 0.85 })
    setLenis(lenis)
    const raf = (time) => lenis.raf(time * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    lenis.on('scroll', noteScroll)
    document.addEventListener('click', onAnchorClick, true)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      document.removeEventListener('click', onAnchorClick, true)
      setLenis(null)
      lenis.destroy()
    }
  }, [])
}

// Đăng ký thẳng vào store (không qua hook) để đổi mẫu không re-render cả App — từng gây khựng ~40ms giữa lúc cuộn #chon-mau
function useThemeVars() {
  useEffect(() => {
    let id
    const apply = (i) => {
      applyThemeVars(themes[i])
      clearTimeout(id)
      id = setTimeout(() => useStore.getState().finishTransition(), 600)
    }
    apply(useStore.getState().themeIndex)
    const unsub = useStore.subscribe((s, prev) => s.themeIndex !== prev.themeIndex && apply(s.themeIndex))
    return () => {
      unsub()
      clearTimeout(id)
    }
  }, [])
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
      <Nav />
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
      <XuaNay />
      <AmThuc />
      <PickDesign />
      <LuckyMoney />
      <Countdown />
      <Footer />
      <PageColors />
    </main>
  )
}
