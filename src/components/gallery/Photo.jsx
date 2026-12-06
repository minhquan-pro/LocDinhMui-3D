import IMAGES from '../../data/gallery-images.json'
import { imgUrl, sizesFor, srcSet } from '../../lib/gallery.js'

const TRACK_H = {
  sm: 'lg:motion-safe:h-[30vh]',
  md: 'lg:motion-safe:h-[40vh]',
  lg: 'lg:motion-safe:h-[52vh]',
  xl: 'lg:motion-safe:h-[58vh]',
}

export default function Photo({ item, index, onOpen, onFocus, className = '' }) {
  const { id, title, caption, alt, crop, tilt, polaroid, tape } = item
  const img = IMAGES[id]
  const sizes = sizesFor(item)
  return (
    <figure
      className={`group relative lg:motion-safe:w-min ${polaroid ? 'bg-white p-2 pb-3 shadow-[0_10px_30px_-12px_rgba(26,26,26,0.45)] md:p-3 md:pb-4' : ''} ${className}`}
      style={tilt ? { rotate: `${tilt}deg` } : undefined}
    >
      {tape && (
        <span
          aria-hidden="true"
          className="absolute -top-3 left-6 z-10 h-6 w-20 -rotate-6 bg-[#f3e2b8]/80 shadow-sm mix-blend-multiply md:w-24"
        />
      )}
      <button
        type="button"
        data-index={index}
        onClick={() => onOpen(index)}
        onFocus={onFocus}
        className={`block w-full overflow-hidden bg-cover bg-center lg:motion-safe:w-auto ${TRACK_H[item.size]} focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-son`}
        style={{ aspectRatio: crop.aspect, backgroundImage: `url(${img.lqip})` }}
      >
        <picture>
          <source type="image/avif" srcSet={srcSet(id, 'avif', img.widths)} sizes={sizes} />
          <source type="image/webp" srcSet={srcSet(id, 'webp', img.widths)} sizes={sizes} />
          <img
            src={imgUrl(id, 640, 'webp')}
            width={img.w}
            height={img.h}
            alt={alt}
            loading="lazy"
            decoding="async"
            data-parallax
            className="size-full object-cover transition-[scale] duration-500 group-hover:scale-[1.03]"
          />
        </picture>
      </button>
      {/* Polaroid: chữ trên viền trắng nên giữ mực/son; ảnh trần: chữ trên nền section nên theo màu nền (--ink, --kk-accent) */}
      <figcaption className={`mt-3 max-w-[34ch] lg:motion-safe:max-w-none ${polaroid ? 'text-muc' : ''}`}>
        <p className={`font-mono text-[0.7rem] font-medium tracking-[0.2em] uppercase ${polaroid ? 'text-son' : 'text-(--kk-accent,var(--color-son))'}`}>
          {id} / {title}
        </p>
        <p className="mt-1 text-sm leading-snug lg:motion-safe:w-0 lg:motion-safe:min-w-full">
          {caption}
        </p>
      </figcaption>
    </figure>
  )
}
