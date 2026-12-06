import { useLayoutEffect, useRef } from 'react'

// fit: cuộn nằm trong lớp cố định (màn mở thiệp) → co chữ cho tới khi cả cuộn lọt khung nhìn, không cắt chữ cuối
export function CoupletScroll({ text, className = '', fit = false }) {
  const ref = useRef()

  useLayoutEffect(() => {
    if (!fit) return
    const box = ref.current
    const p = box.querySelector('p')
    const run = () => {
      p.style.fontSize = ''
      for (let i = 0; i < 12; i++) {
        const r = box.getBoundingClientRect()
        const scale = Math.min(1, (window.innerHeight - 12 - r.top) / r.height, (window.innerWidth - 4 - Math.max(0, r.left)) / r.width)
        if (scale >= 0.995) return
        p.style.fontSize = `${parseFloat(getComputedStyle(p).fontSize) * scale * 0.98}px`
      }
    }
    run()
    document.fonts?.ready.then(run)
    window.addEventListener('resize', run)
    return () => window.removeEventListener('resize', run)
  }, [fit])

  return (
    <div ref={ref} className={`splash-shadow flex flex-col items-center ${className}`}>
      <div className="h-2.5 w-[calc(100%+14px)] rounded-full bg-[#4a2c1d]" />
      {/* Mỗi chữ một dòng; cỡ chữ co theo cả chiều rộng lẫn chiều cao màn hình để không bị cắt chữ cuối */}
      <p className="flex flex-col items-center gap-[0.3em] border-2 border-nhu bg-[#b5121b] px-[0.5em] py-[0.6em] text-center font-script text-[clamp(0.85rem,min(2.1vw,4.4svh),1.9rem)] leading-[1.15] whitespace-nowrap text-mai">
        {text.split(" ").map((word, i) => (
          <span key={i}>{word}</span>
        ))}
      </p>
      <div className="h-2.5 w-[calc(100%+14px)] rounded-full bg-[#4a2c1d]" />
    </div>
  )
}
