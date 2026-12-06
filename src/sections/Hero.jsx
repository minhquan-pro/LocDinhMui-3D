import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import Section from "../components/Section.jsx";
import { useStore } from "../store.js";
import { themes } from "../themes.js";
import { centerOf } from "../lib/screen.js";
import { envelopeKeyProps } from "../three/spin.js";
import { themeNav } from "../lib/themeNav.js";
import { envelopeState } from "../three/envelopeState.js";
import { wobblyCircle } from "../lib/pour.js";

const SUN = "sunburst top-[24svh] left-[70%] md:top-1/2 md:left-[82%]";
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const REVEAL_MS = 700;

// Bấm bao ở hero: màu mẫu kế toả tròn (mép gợn) từ chỗ bấm ra kín section trong 700ms rồi mới đổi mẫu
function useReveal(sunRef) {
  const [reveal, setReveal] = useState(null);
  const layerRef = useRef();
  const busy = useRef(false);

  useEffect(() => {
    if (reduce) return;
    themeNav.heroReveal = (index, origin) => {
      if (busy.current || useStore.getState().transitioning) return;
      busy.current = true;
      // Bao lật sang mẫu mới ngay lúc bấm, không đợi lớp màu toả xong
      envelopeState.flipTo = index;
      const r = document.getElementById("hero").getBoundingClientRect();
      setReveal({
        index,
        origin,
        x: origin.x * window.innerWidth - r.left,
        y: (1 - origin.y) * window.innerHeight - r.top,
        w: r.width,
        h: r.height,
      });
    };
    return () => {
      themeNav.heroReveal = null;
    };
  }, []);

  useEffect(() => {
    if (!reveal) return;
    const el = layerRef.current;
    // Tia nắng của lớp mới quay khớp góc với tia nắng hero để lúc gỡ lớp không bị nhảy
    const own = el.querySelector(".sunburst").getAnimations()[0];
    const hero = sunRef.current.getAnimations()[0];
    if (own && hero) own.currentTime = hero.currentTime;
    const { x, y, w, h } = reveal;
    const maxR = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.1;
    const start = performance.now();
    let raf;
    let timer;
    const step = (now) => {
      const k = Math.min(1, (now - start) / REVEAL_MS);
      el.style.clipPath = wobblyCircle(x, y, (1 - (1 - k) ** 3) * maxR, now / 1000, 0.045 * (1 - k * 0.6));
      if (k < 1) {
        raf = requestAnimationFrame(step);
        return;
      }
      el.style.clipPath = "none";
      useStore.getState().setTheme(reveal.index, reveal.origin);
      // Giữ lớp phủ tới khi nền/tia nắng hero chuyển màu xong (0.6s) rồi mới gỡ
      timer = setTimeout(() => {
        busy.current = false;
        setReveal(null);
      }, 650);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [reveal, sunRef]);

  return reveal && (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-clip"
      style={{ backgroundColor: themes[reveal.index].heroBg, clipPath: "circle(0)" }}
    >
      <div className={SUN} style={{ "--hero-sunburst": themes[reveal.index].heroSunburst, transition: "none" }} />
    </div>
  );
}

export default function Hero() {
  const themeIndex = useStore((s) => s.themeIndex);
  const setTheme = useStore((s) => s.setTheme);
  const splashOpened = useStore((s) => s.splashOpened);
  const groupRef = useRef();
  const sunRef = useRef();
  const revealLayer = useReveal(sunRef);

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      e.key
    ];
    if (!step) return;
    e.preventDefault();
    const buttons = groupRef.current.children;
    const i = (themeIndex + step + themes.length) % themes.length;
    setTheme(i, centerOf(buttons[i]));
    buttons[useStore.getState().themeIndex].focus({ preventScroll: true });
  };

  return (
    <Section
      id="hero"
     
      className="flex min-h-svh flex-col overflow-clip pb-12 md:pb-20"
    >
      <div ref={sunRef} aria-hidden="true" className={SUN} />
      {revealLayer}
      <div
        data-env-anchor
        {...envelopeKeyProps}
        className="env-hit absolute top-[9svh] left-[70%] h-[36svh] w-[20svh] -translate-x-1/2 md:top-[46%] md:left-[82%] md:h-[65svh] md:w-[31.5svh] md:-translate-y-1/2"
      />
      <MotionConfig reducedMotion="user">
        <p
          aria-hidden="true"
          className="pointer-events-none absolute top-[14%] left-1/2 z-0 flex -translate-x-1/2 font-display text-[clamp(9rem,42vw,30rem)] leading-none font-extrabold whitespace-nowrap select-none md:top-[46%] md:left-[max(34rem,40%)] md:translate-x-0 md:-translate-y-1/2 md:text-[clamp(7rem,calc((70vw_-_33rem)_*_0.95),26rem)]"
        >
          {["L", "Ộ", "C"].map((ch, i) => (
            <motion.span
              key={ch}
              className="loc-chu inline-block"
              style={{ animationDelay: `${i * 0.35}s` }}
              initial={{ y: "0.35em", opacity: 0, rotate: i === 1 ? 0 : (i - 1) * 6 }}
              animate={splashOpened ? { y: 0, opacity: 1, rotate: 0 } : undefined}
              transition={{ delay: 0.55 + i * 0.14, duration: 0.9, ease: [0.2, 0.9, 0.25, 1.15] }}
            >
              {ch}
            </motion.span>
          ))}
        </p>
      </MotionConfig>
      <div
        data-anchor="hero-blossom"
        aria-hidden="true"
        className="pointer-events-none absolute top-[13%] left-[3%] size-8 md:top-[16%] md:left-[6%]"
      />
      <div
        data-anchor="hero-lanterns"
        aria-hidden="true"
        className="pointer-events-none absolute top-[9%] right-[8%] hidden size-8 md:block"
      />
      <div
        data-anchor="hero-coins"
        aria-hidden="true"
        className="pointer-events-none absolute top-[24svh] left-[70%] size-8 md:top-1/2 md:left-[82%]"
      />

      <div className="relative z-20 flex flex-1 flex-col justify-end px-4 pt-[48svh] md:justify-center md:px-16 md:pt-28">
        <p className="self-start rounded-full bg-[var(--hero-bg)] px-3 py-1 font-mono text-xs font-medium tracking-[0.25em] uppercase">
          Xuân Đinh Mùi / 2027
        </p>
        <h1 className="mt-4 max-w-xl font-display text-5xl leading-[0.95] font-extrabold tracking-tight text-balance md:text-7xl">
          Tết này trao lộc, mở trọn niềm vui.
        </h1>
        <p className="mt-6 max-w-md text-base leading-relaxed md:text-lg">
          Một chiếc phong bao đỏ thắm thay lời chúc vạn sự như ý đầu xuân. Cùng
          dạo một vòng xem phong tục Tết, chọn mẫu bao hợp ý và gửi lời chúc
          may mắn tới người thân yêu nhé!
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#nhan-li-xi"
            className="hard-shadow inline-flex min-h-12 items-center rounded-full border-2 border-current bg-(--hero-ink) px-7 font-bold text-(--hero-bg) transition-colors duration-700"
          >
            Nhận lì xì
          </a>
          <a
            href="#chon-mau"
            className="inline-flex min-h-12 items-center rounded-full border-2 border-current px-7 font-bold transition-colors hover:bg-(--hero-ink) hover:text-(--hero-bg)"
          >
            Xem các mẫu bao
          </a>
        </div>
      </div>

      <div className="relative z-20 mt-10 flex flex-col items-start px-4 sm:items-end md:px-16">
        <p className="mb-2 font-mono text-[11px] tracking-[0.14em] uppercase max-sm:hidden">
          Chọn mẫu bao / hoặc chạm vào bao
        </p>
        <p aria-hidden="true" className="mb-2 text-sm font-semibold sm:hidden">
          {themes[themeIndex].name}
        </p>
        <MotionConfig reducedMotion="user">
          <div
            ref={groupRef}
            role="radiogroup"
            aria-label="Chọn mẫu bao"
            onKeyDown={onKeyDown}
            className="inline-flex gap-1 rounded-full border border-black/10 bg-giay/90 p-1 shadow-[0_2px_12px_rgba(0,0,0,0.08)] backdrop-blur"
          >
            {themes.map((t, i) => {
              const checked = i === themeIndex;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={checked ? 0 : -1}
                  onClick={(e) => setTheme(i, centerOf(e.currentTarget))}
                  className="relative flex size-11 shrink-0 items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap text-muc/60 transition-colors hover:text-muc focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-muc aria-checked:font-semibold aria-checked:text-muc sm:size-auto sm:px-3.5 sm:py-2"
                >
                  {checked && (
                    <motion.span
                      layoutId="theme-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                      className="absolute inset-0"
                      style={{
                        borderRadius: 9999,
                        backgroundColor: `${t.swatch}26`,
                        boxShadow: `inset 0 0 0 1.5px ${t.swatch}`,
                      }}
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="relative size-7 shrink-0 rounded-full sm:size-2.5"
                    style={{
                      backgroundColor: t.swatch,
                      boxShadow: `0 0 0 3px ${t.swatch}33`,
                    }}
                  />
                  <span className="relative max-sm:sr-only">{t.name}</span>
                </button>
              );
            })}
          </div>
        </MotionConfig>
      </div>
    </Section>
  );
}
