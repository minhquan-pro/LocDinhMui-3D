import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store.js'

const LINKS = [
  ['lich-tet', 'Lịch Tết'],
  ['phong-tuc', 'Phong tục'],
  ['khoanh-khac', 'Khoảnh khắc'],
  ['tet-xua-nay', 'Xưa & nay'],
  ['am-thuc', 'Ẩm thực'],
  ['chon-mau', 'Mẫu bao'],
]

// Menu dính kiểu viên thuốc; màu tự đảo theo --page-bg (CSS .nav-pill + html[data-page-tone]).
export default function Nav() {
  const shown = useStore((s) => s.splashOpened)
  const active = useStore((s) => s.activeSection)
  const [open, setOpen] = useState(false)
  const ref = useRef()

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onDown = (e) => !ref.current.contains(e.target) && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const close = () => setOpen(false)
  const links = (extra = '') =>
    LINKS.map(([id, label]) => (
      <li key={id}>
        <a href={`#${id}`} onClick={close} aria-current={active === id || undefined} className={`nav-link block rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap ${extra}`}>
          {label}
        </a>
      </li>
    ))

  return (
    <header
      ref={ref}
      inert={!shown}
      className={`pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-4 transition-[opacity,translate] duration-400 ${shown ? '' : '-translate-y-24 opacity-0'}`}
    >
      <nav aria-label="Điều hướng chính" className="nav-pill pointer-events-auto relative flex items-center rounded-full py-1.5 pr-1.5 pl-5 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.45)]">
        <a href="#hero" onClick={close} className="font-display text-sm font-extrabold tracking-tight whitespace-nowrap">
          LỘC ĐINH MÙI
        </a>
        <span aria-hidden="true" className="mx-3 h-5 w-px bg-current opacity-30 max-lg:hidden" />
        <ul className="flex max-lg:hidden">{links()}</ul>
        <a href="#nhan-li-xi" onClick={close} className="ml-2 inline-flex min-h-10 items-center rounded-full bg-son px-4 text-sm font-bold whitespace-nowrap text-giay transition-transform hover:scale-105 max-lg:hidden">
          Nhận lì xì
        </a>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="nav-menu"
          aria-label={open ? 'Đóng menu' : 'Mở menu'}
          onClick={() => setOpen((o) => !o)}
          className="ml-3 grid size-10 place-items-center rounded-full text-xl leading-none lg:hidden"
        >
          <span aria-hidden="true">{open ? '✕' : '☰'}</span>
        </button>
        {open && (
          <div id="nav-menu" className="nav-pill absolute top-full right-0 mt-2 w-56 rounded-3xl p-2 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.45)] lg:hidden">
            <ul>{links('text-base')}</ul>
            <a href="#nhan-li-xi" onClick={close} className="mt-1 flex min-h-11 items-center justify-center rounded-full bg-son font-bold text-giay">
              Nhận lì xì
            </a>
          </div>
        )}
      </nav>
    </header>
  )
}
