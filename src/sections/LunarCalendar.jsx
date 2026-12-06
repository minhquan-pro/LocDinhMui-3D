import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Section from "../components/Section.jsx";
import { LICH_TET } from "../data/lichTet.js";
import IMAGES from "../data/lich-images.json";
import COLORS from "../data/lich-colors.json";
import { cssOklch, mixScheme } from "../lib/oklch.js";
import { writePageColors } from "../components/PageColors.jsx";
import { imgUrl, srcSet } from "../lib/gallery.js";
import { canChiYear, lunarInfo } from "../lib/amlich.js";
import {
  smoothstep,
  tearOf,
  tearPose,
  todayLine,
  upcomingIndex,
  vnDateKey,
} from "../lib/lichTet.js";
import { easeInOutCubic, scrollToY } from "../lib/scroll.js";
import { playRustle } from "../lib/boom.js";
import { useStore } from "../store.js";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Biến màu của một tờ (src/data/lich-colors.json, sinh bởi scripts/lich-colors.mjs)
const varsOf = (c) => ({
  "--bg": cssOklch(c.bg),
  "--lich-bg-deep": cssOklch(c.bgDeep),
  "--lich-accent": cssOklch(c.accent),
  "--lich-ink": c.ink,
});
// Dải băng nằm trên giấy: chữ ngược tông với tường (nền tối → accent sáng, chữ mực)
const bandStyle = (id) => {
  const c = COLORS[id];
  return {
    background: cssOklch(c.accent),
    color: c.ink === "#2B1D14" ? "#fdf8ea" : "#2B1D14",
  };
};

const MONTHS = [
  "MỘT",
  "HAI",
  "BA",
  "TƯ",
  "NĂM",
  "SÁU",
  "BẢY",
  "TÁM",
  "CHÍN",
  "MƯỜI",
  "MƯỜI MỘT",
  "MƯỜI HAI",
];
const WEEKDAYS = [
  "CHỦ NHẬT",
  "THỨ HAI",
  "THỨ BA",
  "THỨ TƯ",
  "THỨ NĂM",
  "THỨ SÁU",
  "THỨ BẢY",
];
const TEARS = LICH_TET.length; // tờ hôm nay + 7 mốc đầu bị xé, tờ Rằm ở lại
const NIGHT_AT = 1 + LICH_TET.findIndex((m) => m.id === "giao-thua");
const PHOTO_SIZES = "(min-width: 1024px) 45vh, 40vw";
// Mảnh giấy vụn ở mép xé: vị trí theo % bề ngang, hướng bay (px), độ xoay
const SCRAPS = [
  [12, -70, -40, -220],
  [26, -30, -75, 150],
  [40, -10, -55, -100],
  [53, 18, -85, 230],
  [66, 40, -50, -170],
  [79, 62, -70, 130],
  [90, 80, -30, -250],
];

function sheetOf(key, extra) {
  const [y, m, d] = key.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { date: key, y, m, d, wd, lunar: lunarInfo(key), ...extra };
}

function buildSheets(today) {
  const over = upcomingIndex(LICH_TET, today) === -1;
  const last = LICH_TET.length - 1;
  const nextYear = +LICH_TET[last].date.slice(0, 4) + 1;
  return [
    sheetOf(today, {
      id: "hom-nay",
      band: "HÔM NAY",
      line: todayLine(LICH_TET, today),
    }),
    ...LICH_TET.map((m, i) =>
      sheetOf(m.date, {
        ...m,
        line:
          over && i === last
            ? `Hẹn gặp lại Tết ${canChiYear(nextYear)} ${nextYear}`
            : null,
      }),
    ),
  ];
}

const speak = (s) =>
  s.id === "hom-nay"
    ? `Tờ hôm nay, ${s.d}/${s.m}/${s.y}. ${s.line}`
    : `${s.title}: ${s.d}/${s.m}/${s.y}, ${s.lunar.dayName} ${s.lunar.monthName.toLowerCase()}`;

function Sheet({ s, hidden, style, sheetRef }) {
  const red = s.tet || s.wd === 0;
  const { lunar } = s;
  return (
    <article
      ref={sheetRef}
      aria-hidden={hidden || undefined}
      style={style}
      className="lich-sheet absolute inset-0 flex flex-col px-[5.5cqw] pt-[5.5cqh] pb-[3cqh] text-muc"
    >
      <header className="flex items-baseline justify-between font-mono text-[3.1cqh] font-bold tracking-[0.1em]">
        <span>
          THÁNG {MONTHS[s.m - 1]} {s.y}
        </span>
        <span className={red ? "text-son" : ""}>{WEEKDAYS[s.wd]}</span>
      </header>
      <p
        className={`mt-[1cqh] text-center font-display text-[42cqh] leading-[0.92] font-extrabold tracking-[-0.04em] ${red ? "text-son" : ""}`}
      >
        <span className="sr-only">Ngày </span>
        {s.d}
      </p>
      <p
        style={bandStyle(s.id)}
        className="mx-auto mt-[0.5cqh] px-[3cqh] py-[0.6cqh] text-center font-display text-[3.6cqh] leading-tight font-extrabold tracking-[0.06em] [clip-path:polygon(0_0,100%_0,96%_50%,100%_100%,0_100%,4%_50%)]">
        {s.band}
      </p>
      {s.note && (
        <p className="mt-[0.6cqh] text-center font-mono text-[2.3cqh] text-son">
          {s.note}
        </p>
      )}
      <div className="mt-auto grid grid-cols-[1fr_auto] gap-[2cqw] border-t border-dashed border-muc/40 pt-[1.4cqh] text-[2.3cqh] leading-snug">
        <div>
          <p className="font-bold text-son">
            {lunar.monthName} · Ngày {lunar.day}
          </p>
          <p>Ngày {lunar.canChi.day}</p>
          <p>
            Tháng {lunar.canChi.month} · Năm {lunar.canChi.year}
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold">Giờ hoàng đạo</p>
          <p>{lunar.gioHoangDao.slice(0, 3).join(" · ")}</p>
          <p>{lunar.gioHoangDao.slice(3).join(" · ")}</p>
        </div>
      </div>
      <p
        className={`mt-[1.2cqh] min-h-[5.2cqh] text-center text-[2.3cqh] leading-snug ${s.line ? "font-bold text-son" : "italic text-muc/80"}`}
      >
        {s.line ?? s.quote}
      </p>
    </article>
  );
}

// Bìa đỏ son treo đinh, gáy kim loại; children = chồng tờ lịch (đặt trong khung có container-type để chữ co theo cqh)
function Board({ children, stackProps, hang = true, depth = 0 }) {
  return (
    <div className="relative">
      {hang && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            className="absolute -top-10 left-0 h-10 w-full overflow-visible"
          >
            <path
              d="M22 40 L50 4 L78 40"
              fill="none"
              stroke="#5a3a1a"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span
            aria-hidden="true"
            className="absolute -top-11.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ddd,#555)] shadow-[0_3px_4px_rgb(60_30_0/0.4)]"
          />
        </>
      )}
      <div className="lich-board rounded-lg px-[calc(var(--sheet-h)*0.05)] pt-[calc(var(--sheet-h)*0.075)] pb-[calc(var(--sheet-h)*0.03)]">
        <div className="relative">
          {/* Mép các tờ phía sau: cuốn lịch mỏng dần khi xé */}
          {Array.from({ length: depth }, (_, k) => (
            <span
              key={k}
              aria-hidden="true"
              className="absolute inset-0 rounded-b-[2px] border-b border-[#cdbb92] bg-[#efe3c4]"
              style={{
                transform: `translateY(${(k + 1) * 3}px) scaleX(${1 - (k + 1) * 0.006})`,
              }}
            />
          ))}
          <div
            {...stackProps}
            className={`relative h-(--sheet-h) w-[calc(var(--sheet-h)*0.74)] [container-type:size] [perspective:1400px] ${stackProps?.className ?? ""}`}
          >
            {children}
          </div>
          <span
            aria-hidden="true"
            className="lich-binding absolute -top-[calc(var(--sheet-h)*0.045)] right-[4%] left-[4%] z-10 h-[calc(var(--sheet-h)*0.055)] rounded-[3px]"
          />
        </div>
        <p
          aria-hidden="true"
          className="mt-[calc(var(--sheet-h)*0.025+14px)] text-center font-display text-[calc(var(--sheet-h)*0.032)] font-bold tracking-[0.3em] text-nhu"
        >
          XUÂN {canChiYear(2027).toUpperCase()}
        </p>
      </div>
    </div>
  );
}

function Photo({ m, eager }) {
  const key = `lich-${m.id}`;
  const img = IMAGES[key];
  return (
    <figure className="relative h-full min-h-0 shrink-0 lg:flex lg:items-center">
      {/* Quầng sáng màu ảnh toả sau khung để nền "ăn" màu ảnh */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[35%] bg-[radial-gradient(closest-side,var(--lich-accent),transparent)] opacity-[0.18]"
      />
      <div className="lich-frame relative h-full rotate-2 p-1.5 shadow-[0_2px_3px_rgb(60_30_0/0.3),0_22px_40px_-16px_rgb(60_30_0/0.55)] lg:h-auto lg:p-2.5">
        <div
          className="aspect-[4/5] h-full overflow-hidden lg:h-[min(66vh,calc(100svh-15rem))] bg-cover bg-center shadow-[inset_0_0_0_1px_rgb(0_0_0/0.35)]"
          style={{ backgroundImage: `url(${img.lqip})` }}
        >
          <picture>
            <source
              type="image/avif"
              srcSet={srcSet(key, "avif", img.widths)}
              sizes={PHOTO_SIZES}
            />
            <source
              type="image/webp"
              srcSet={srcSet(key, "webp", img.widths)}
              sizes={PHOTO_SIZES}
            />
            <img
              src={imgUrl(key, 640, "webp")}
              width={img.w}
              height={img.h}
              alt={m.photo.alt}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              className="size-full object-cover"
              style={{ objectPosition: m.photo.position }}
            />
          </picture>
        </div>
      </div>
    </figure>
  );
}

function Story({ m }) {
  return (
    <div className="flex h-full min-h-0 items-start gap-4 lg:items-center lg:gap-7">
      <Photo m={m} />
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-2xl leading-tight font-extrabold tracking-tight md:text-3xl lg:text-4xl lg:leading-[1.05] 2xl:text-5xl">
          {m.title}
        </h3>
        <p className="mt-2 text-[0.95rem] leading-snug md:text-lg lg:mt-4 lg:text-xl lg:leading-relaxed">
          {m.custom}
        </p>
        <p className="mt-2 font-mono text-[0.7rem] tracking-wide opacity-75 lg:mt-4 lg:text-xs">
          Ảnh:{" "}
          <a
            href={m.photo.pexelsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-son"
          >
            {m.photo.author}
          </a>{" "}
          / Pexels
        </p>
      </div>
    </div>
  );
}

function Intro({ line }) {
  return (
    <div className="flex h-full max-w-md flex-col justify-center">
      <p className="text-base leading-relaxed md:text-lg lg:text-2xl lg:leading-snug">
        Tám cái hẹn từ ngày đưa ông Táo tới Rằm tháng Giêng, mỗi hẹn một tờ
        lịch.
      </p>
      <p className="mt-3 text-sm leading-relaxed opacity-80 md:text-base">
        {line}. Cuộn xuống, hoặc nắm tờ lịch kéo xuống, để xé từng ngày. Ngày âm
        và can chi tính theo lịch Việt Nam, giờ +7.
      </p>
    </div>
  );
}

function Header() {
  return (
    <>
      <h2 className="mt-2 font-display text-[1.6rem] leading-[0.95] font-extrabold tracking-tight md:text-5xl lg:text-6xl">
        Tết có lịch, vui có hẹn.
      </h2>
    </>
  );
}

function Fireworks() {
  return [
    ["18%", "20%", "#ffd23f", "0s"],
    ["62%", "14%", "#ff6b6b", "-0.9s"],
    ["40%", "48%", "#8fe3ff", "-1.7s"],
    ["75%", "58%", "#ffd23f", "-2.2s"],
  ].map(([left, top, color, delay]) => (
    <span
      key={left}
      className="lich-fw"
      style={{ left, top, color, animationDelay: delay }}
    />
  ));
}

// shortcut: chọn bố cục một lần lúc tải; đổi prefers-reduced-motion giữa chừng cần tải lại trang
const motionOK = window.matchMedia(
  "(prefers-reduced-motion: no-preference)",
).matches;

function PinnedCalendar({ sheets }) {
  const [cur, setCur] = useState(0);
  const pinRef = useRef();
  const sheetEls = useRef([]);
  const slotEls = useRef([]);
  const scrapEls = useRef([]);
  const stRef = useRef(null);
  const live = useRef({ p: 0, cur: 0, torn: 0, night: -1, bg: "", ink: "" });
  const drag = useRef(null);
  const cols = sheets.map((s) => COLORS[s.id]);

  // Màu tường nội suy OKLCH giữa tờ k và k+1 theo tiến độ xé t (mixScheme: mực chỉ đổi ở giữa, lúc chữ đang mờ nhất)
  const paint = (k, t, force) => {
    const L = live.current;
    const m = mixScheme(cols[k], cols[k + 1], t);
    const bg = cssOklch(m.bg);
    const { ink } = m;
    const wall = pinRef.current;
    const changed = bg !== L.bg || ink !== L.ink;
    if (changed) {
      wall.closest("section").style.setProperty("--bg", bg);
      wall.style.setProperty("--lich-bg-deep", cssOklch(m.bgDeep));
      wall.style.setProperty("--lich-accent", cssOklch(m.accent));
      wall.style.setProperty("--lich-ink", ink);
      L.bg = bg;
      L.ink = ink;
    }
    // Menu, con trỏ, cánh hoa theo màu tường khi Lịch Tết đang là section hiện tại (PageColors nhường phần này)
    if ((changed || force) && useStore.getState().activeSection === "lich-tet") writePageColors(bg, ink);
  };

  const render = (p, force = false) => {
    const L = live.current;
    L.p = p;
    let q = 0;
    let torn = 0;
    sheets.forEach((_, i) => {
      const el = sheetEls.current[i];
      const t = i < TEARS ? tearOf(p, i) : 0;
      q += smoothstep(0, 1, t);
      if (t >= 0.5) torn++;
      el.style.visibility = t >= 1 ? "hidden" : "";
      if (t <= 0) {
        el.style.transform = "";
        el.style.opacity = "";
        el.style.setProperty("--shade", 0);
        return;
      }
      const ps = tearPose(t, i % 2 ? -1 : 1);
      el.style.transform = `translate(${ps.x}%, ${ps.y}%) rotateZ(${ps.rz}deg) rotateX(${ps.rx}deg)`;
      el.style.opacity = ps.opacity;
      el.style.setProperty("--shade", ps.shade);
    });

    const k = Math.min(Math.floor(p), TEARS - 1);
    const s = smoothstep(0.28, 0.9, tearOf(p, k));
    const dir = k % 2 ? -1 : 1;
    SCRAPS.forEach(([, dx, dy, r], j) => {
      const el = scrapEls.current[j];
      el.style.opacity = s > 0 && s < 1 ? 1 - s * s : 0;
      el.style.transform = `translate(${dx * s * dir}px, ${dy * s + 220 * s * s}px) rotate(${r * s}deg)`;
    });

    // Ảnh + chữ trượt theo cùng tiến độ: cũ ra trái, mới vào từ phải
    slotEls.current.forEach((el, i) => {
      const d = i - q;
      el.style.opacity = Math.max(0, 1 - Math.abs(d) * 1.6);
      el.style.transform = `translateX(${d * 14}%)`;
      el.style.visibility = Math.abs(d) >= 1 ? "hidden" : "";
    });

    // Làm tròn + chỉ ghi khi đổi: --night ở gốc cây nên mỗi lần ghi là tính lại style cả section
    const night =
      Math.round(Math.max(0, 1 - Math.abs(q - NIGHT_AT) * 1.3) * 100) / 100;
    const wall = pinRef.current;
    if (night !== L.night) {
      L.night = night;
      wall.style.setProperty("--night", night);
      wall.toggleAttribute("data-night", night > 0.05);
    }
    paint(k, smoothstep(0.125, 0.875, tearOf(p, k)), force);

    if (torn > L.torn) playRustle();
    L.torn = torn;
    const c = Math.round(q);
    if (c !== L.cur) {
      L.cur = c;
      setCur(c);
    }
  };

  const yOf = (k) => {
    const st = stRef.current;
    return st.start + (k / TEARS) * (st.end - st.start);
  };

  const go = (k) => {
    if (!stRef.current) return;
    const to = Math.min(Math.max(k, 0), TEARS);
    const steps = Math.abs(to - live.current.p);
    scrollToY(yOf(to), Math.min(0.55 + steps * 0.3, 2.2), {
      easing: easeInOutCubic,
      lock: true,
    });
  };

  useGSAP(() => {
    const seg = () =>
      window.innerHeight * (window.innerWidth >= 1024 ? 1.2 : 1);
    const st = ScrollTrigger.create({
      trigger: pinRef.current,
      start: "top top",
      end: () => `+=${seg() * TEARS}`,
      pin: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => render(self.progress * TEARS),
      onRefresh: (self) => render(self.progress * TEARS),
    });
    stRef.current = st;
    render(st.progress * TEARS);
    return () => {
      stRef.current = null;
    };
  });

  // Vừa vào section: vẽ màu trang sau khi PageColors đã dừng tween của section trước
  useEffect(
    () =>
      useStore.subscribe((s, o) => {
        if (s.activeSection === "lich-tet" && o.activeSection !== "lich-tet")
          requestAnimationFrame(() => stRef.current && render(live.current.p, true));
      }),
    [],
  );

  // Kéo tờ bằng chuột/bút: cuộn trang theo tay kéo (một nguồn: vị trí cuộn), thả > 40% chiều cao thì xé.
  // Cảm ứng không cần: vuốt dọc đã là cuộn, tự xé.
  const onPointerDown = (e) => {
    const st = stRef.current;
    if (!st || e.pointerType === "touch" || e.button !== 0) return;
    if (
      window.scrollY < st.start - window.innerHeight * 0.35 ||
      window.scrollY > st.end
    )
      return;
    drag.current = {
      y0: e.clientY,
      base: Math.round(live.current.p),
      h: e.currentTarget.offsetHeight,
      r: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    d.r = Math.min(
      Math.max((e.clientY - d.y0) / d.h, d.base > 0 ? -1 : 0),
      d.base < TEARS ? 1 : 0,
    );
    scrollToY(yOf(d.base + d.r), 0, { immediate: true });
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    go(d.base + (d.r > 0.4 ? 1 : d.r < -0.4 ? -1 : 0));
  };

  return (
    <div
      ref={pinRef}
      style={varsOf(cols[0])}
      className="lich-wall relative h-svh overflow-clip"
    >
      <div
        aria-hidden="true"
        className="lich-noise pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="lich-window pointer-events-none absolute top-[30%] left-[2.5%] hidden h-[46%] w-[15%] overflow-hidden rounded-sm lg:block"
      >
        <div className="lich-window-light absolute inset-0" />
        <div className="lich-window-sky absolute inset-0">
          <Fireworks />
        </div>
      </div>

      <header className="lich-ink absolute top-20 left-4 z-10 md:left-16 lg:top-19">
        <Header />
      </header>

      <div className="absolute inset-x-0 top-[9.5rem] bottom-0 flex flex-col gap-4 px-4 pb-4 md:px-16 lg:top-[11.5rem] lg:grid lg:grid-cols-12 lg:gap-6 lg:pr-10 lg:pb-8">
        <div className="relative z-10 flex shrink-0 flex-col items-center pt-10 lg:col-span-5 lg:justify-center">
          <Board
            depth={Math.min(4, sheets.length - 1 - cur)}
            stackProps={{
              onPointerDown,
              onPointerMove,
              onPointerUp,
              onPointerCancel: onPointerUp,
              className: "cursor-grab select-none active:cursor-grabbing",
            }}
          >
            {sheets.map((s, i) => (
              <Sheet
                key={s.id}
                s={s}
                hidden={i !== cur}
                style={{ zIndex: sheets.length - i }}
                sheetRef={(el) => (sheetEls.current[i] = el)}
              />
            ))}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-50"
            >
              {SCRAPS.map(([x], j) => (
                <span
                  key={x}
                  ref={(el) => (scrapEls.current[j] = el)}
                  className="lich-scrap"
                  style={{ left: `${x}%` }}
                />
              ))}
            </div>
          </Board>
        </div>

        <div className="lich-ink relative min-h-0 flex-1 lg:col-span-7">
          {sheets.map((s, i) => (
            <div
              key={s.id}
              ref={(el) => (slotEls.current[i] = el)}
              aria-hidden={i !== cur || undefined}
              className="absolute inset-0 will-change-[transform,opacity]"
            >
              {i === 0 ? <Intro line={s.line} /> : <Story m={s} />}
            </div>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {speak(sheets[cur])}
      </p>
    </div>
  );
}

// prefers-reduced-motion: không ghim, không xé — tám tờ lịch xếp dọc như tám tấm thiệp
function StackedCards({ sheets }) {
  return (
    <div
      style={varsOf(COLORS["hom-nay"])}
      className="lich-wall relative px-4 pt-24 md:px-16"
    >
      <div
        aria-hidden="true"
        className="lich-noise pointer-events-none absolute inset-0"
      />
      <div className="relative max-w-xl">
        <Header />
        <Intro line={sheets[0].line} />
      </div>
      {/* Mỗi tờ một dải màu riêng: đổi màu tức thì khi sang tờ (không chuyển mượt) */}
      <ol className="relative -mx-4 mt-16 grid md:-mx-16">
        {sheets.slice(1).map((s) => (
          <li
            key={s.id}
            style={varsOf(COLORS[s.id])}
            className="lich-ink grid items-center gap-8 bg-(--bg) px-4 py-8 last:pb-28 md:px-16 md:py-10 md:last:pb-36 [--sheet-h:min(26rem,120vw)] md:grid-cols-[auto_1fr] md:gap-14"
          >
            <div className="justify-self-center pt-10">
              <Board>
                <Sheet s={s} />
              </Board>
            </div>
            <div className="h-[min(26rem,60vw)] max-md:h-48 lg:h-auto">
              <Story m={s} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function LunarCalendar() {
  const [sheets] = useState(() => buildSheets(vnDateKey(Date.now())));
  return (
    <Section id="lich-tet">
      {motionOK ? (
        <PinnedCalendar sheets={sheets} />
      ) : (
        <StackedCards sheets={sheets} />
      )}
    </Section>
  );
}
