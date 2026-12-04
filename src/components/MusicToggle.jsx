import { useEffect, useRef, useState } from 'react'

const EVENTS = ['pointerdown', 'touchend', 'keydown']

export default function MusicToggle() {
  const ref = useRef()
  const btnRef = useRef()
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const audio = ref.current
    audio.volume = 0.4
    const start = (e) => {
      if (e && btnRef.current?.contains(e.target)) return
      audio.play().catch(() => {})
    }
    const off = () => EVENTS.forEach((name) => window.removeEventListener(name, start))
    EVENTS.forEach((name) => window.addEventListener(name, start))
    audio.addEventListener('play', off)
    start()
    return () => {
      off()
      audio.removeEventListener('play', off)
    }
  }, [])

  const toggle = () => {
    const audio = ref.current
    if (audio.paused) audio.play().catch(() => {})
    else audio.pause()
  }

  return (
    <>
      <audio
        ref={ref}
        src="/music/nhac-tet.mp3"
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      {!failed && (
        <button
          ref={btnRef}
          type="button"
          onClick={toggle}
          aria-pressed={playing}
          aria-label={playing ? 'Tắt nhạc' : 'Bật nhạc'}
          className="sr-only"
        >
          {playing ? '🔊' : '🔇'}
        </button>
      )}
    </>
  )
}
