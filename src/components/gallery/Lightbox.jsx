import { useEffect, useRef } from 'react'
import IMAGES from '../../data/gallery-images.json'
import { imgUrl, srcSet } from '../../lib/gallery.js'

const block = (e) => e.preventDefault()

function Arrow({ dir, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir < 0 ? 'Ảnh trước' : 'Ảnh sau'}
      className={`absolute bottom-5 z-10 grid size-12 place-items-center md:top-1/2 md:bottom-auto md:-translate-y-1/2 rounded-full border-2 border-giay/60 text-2xl hover:bg-giay hover:text-muc focus-visible:outline-3 focus-visible:outline-mai ${dir < 0 ? 'left-3 md:left-8' : 'right-3 md:right-8'}`}
    >
      {dir < 0 ? '←' : '→'}
    </button>
  )
}

export default function Lightbox({ photo, onClose, onStep, images = IMAGES, label, children }) {
  const ref = useRef()
  const startX = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (photo && !dialog.open) dialog.showModal()
    if (!photo && dialog.open) dialog.close()
  }, [photo])

  useEffect(() => {
    const dialog = ref.current
    dialog.addEventListener('wheel', block, { passive: false })
    dialog.addEventListener('touchmove', block, { passive: false })
    return () => {
      dialog.removeEventListener('wheel', block)
      dialog.removeEventListener('touchmove', block)
    }
  }, [])

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') onStep(-1)
    if (e.key === 'ArrowRight') onStep(1)
  }

  const onPointerUp = (e) => {
    if (startX.current === null) return
    const dx = e.clientX - startX.current
    startX.current = null
    if (Math.abs(dx) > 50) onStep(dx < 0 ? 1 : -1)
  }

  const img = photo && images[photo.id]

  return (
    <dialog
      ref={ref}
      data-lenis-prevent
      aria-label={photo ? (label ?? `${photo.id} / ${photo.title}`) : undefined}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onKeyDown={onKeyDown}
      className="m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain bg-muc/95 p-0 text-giay backdrop:bg-muc/70"
    >
      {photo && (
        <>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="absolute top-4 right-4 z-10 grid size-12 place-items-center rounded-full border-2 border-giay/60 text-xl hover:bg-giay hover:text-muc focus-visible:outline-3 focus-visible:outline-mai md:top-8 md:right-8"
          >
            ✕
          </button>
          <Arrow dir={-1} onClick={() => onStep(-1)} />
          <Arrow dir={1} onClick={() => onStep(1)} />
          <figure
            className="flex h-full touch-none flex-col items-center justify-center gap-4 px-4 py-20 md:px-28"
            onPointerDown={(e) => (startX.current = e.clientX)}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (startX.current = null)}
          >
            <picture key={photo.id} className="flex min-h-0 justify-center">
              <source type="image/avif" srcSet={srcSet(photo.id, 'avif', img.widths)} sizes="100vw" />
              <source type="image/webp" srcSet={srcSet(photo.id, 'webp', img.widths)} sizes="100vw" />
              <img
                src={imgUrl(photo.id, img.widths[1] ?? img.widths[0], 'webp')}
                width={img.w}
                height={img.h}
                alt={photo.alt}
                decoding="async"
                draggable="false"
                className="max-h-full w-auto max-w-full bg-cover object-contain"
                style={{ backgroundImage: `url(${img.lqip})` }}
              />
            </picture>
            {children ?? (
              <figcaption className="max-w-xl text-center">
                <p className="font-mono text-xs font-medium tracking-[0.2em] text-mai uppercase">
                  {photo.id} / {photo.title}
                </p>
                <p className="mt-2 leading-snug">{photo.caption}</p>
                <p className="mt-2 text-xs opacity-70">
                  Ảnh:{' '}
                  <a href={photo.authorUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-mai">
                    {photo.author}
                  </a>{' '}
                  /{' '}
                  <a href={photo.pexelsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-mai">
                    Pexels
                  </a>
                </p>
              </figcaption>
            )}
          </figure>
        </>
      )}
    </dialog>
  )
}
