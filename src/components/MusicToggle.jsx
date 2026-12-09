import { useRef, useState } from 'react'
import { useStore } from '../store.js'

const VOLUME = 0.4

export default function MusicToggle() {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const splashOpened = useStore((s) => s.splashOpened)

  const toggle = async () => {
    const audio = audioRef.current
    if (audio.paused) {
      try {
        await audio.play()
      } catch {
        setFailed(true)
      }
    } else {
      audio.pause()
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src="/music/nhac-tet.mp3"
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
        onLoadedMetadata={(event) => { event.currentTarget.volume = VOLUME }}
      />
      <button
        type="button"
        onClick={toggle}
        inert={!splashOpened}
        aria-pressed={playing}
        aria-label={playing ? 'Tắt nhạc xuân' : 'Bật nhạc xuân'}
        disabled={failed}
        className={`fixed right-4 bottom-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full border border-current/25 bg-(--page-bg) px-4 font-bold text-(--page-ink) shadow-lg transition-[opacity,translate] md:right-6 md:bottom-6 ${splashOpened ? '' : 'pointer-events-none translate-y-4 opacity-0'}`}
      >
        <span aria-hidden="true">{playing ? '♫' : '♪'}</span>
        {failed ? 'Không tải được nhạc' : playing ? 'Tắt nhạc' : 'Bật nhạc'}
      </button>
    </>
  )
}
