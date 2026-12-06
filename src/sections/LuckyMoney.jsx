import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Section from "../components/Section.jsx";
import Sky from "../components/Sky.jsx";
import NightScene from "../components/NightScene.jsx";
import MaiTree from "../components/MaiTree.jsx";
import { useStore } from "../store.js";
import { themes, pickWish, wishes } from "../themes.js";
import { Blossom } from "../components/splash/Blossom.jsx";
import { Lantern } from "../components/splash/Lantern.jsx";
import {
  MAX_NAME,
  cleanName,
  renderShareImage,
  slugify,
} from "../lib/share.js";
import { hasWebGL, isMobile } from "../lib/device.js";
import { keepInView, lockScroll } from "../lib/scroll.js";
import { playTing } from "../lib/boom.js";
import { drawPattern, loadCanvasFonts } from "../three/patterns.js";
import { envelopeState } from "../three/envelopeState.js";

const SHAKE_MS = 300;
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const mobile = isMobile();
const webgl = hasWebGL();

const RECIPIENTS = [
  ["Bố mẹ", "gia-dinh"],
  ["Ông bà", "gia-dinh"],
  ["Người yêu", "tinh-yeu"],
  ["Bạn thân", "ban-be"],
  ["Sếp", "cong-viec"],
  ["Đồng nghiệp", "cong-viec"],
];
const focus = (el) =>
  requestAnimationFrame(() => el.current?.focus({ preventScroll: true }));

function useShareImage(gift, format) {
  const [image, setImage] = useState(null);
  useEffect(() => {
    let url = null;
    let cancelled = false;
    renderShareImage({
      name: gift.name,
      theme: themes[gift.themeIdx],
      wish: gift.wish,
      sender: gift.sender,
      format,
    })
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setImage({ blob, url });
      })
      .catch(() => !cancelled && setImage({ error: true }));
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
      setImage(null);
    };
  }, [gift, format]);
  return image;
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function NameCard({ tagRef, inputRef, name, chip, sender, onName, onChip, onSender, onSubmit }) {
  return (
    <form
      ref={tagRef}
      onSubmit={onSubmit}
      className="relative mt-6 rounded-xl border-2 border-nhu bg-son p-5 pt-7 text-giay shadow-[6px_6px_0_#1a1a1a]"
    >
      <span
        aria-hidden="true"
        className="absolute top-2.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-dem ring-2 ring-nhu"
      />
      <label
        htmlFor="ten-nguoi-nhan"
        className="font-mono text-xs font-medium tracking-[0.25em] uppercase opacity-85"
      >
        Lì xì cho
      </label>
      <input
        ref={inputRef}
        id="ten-nguoi-nhan"
        name="ten"
        type="text"
        value={name}
        onChange={(e) => onName(e.target.value)}
        maxLength={MAX_NAME}
        autoComplete="off"
        enterKeyHint="done"
        placeholder="Tên người nhận…"
        className="mt-1 w-full border-b-2 border-dashed border-nhu/70 bg-transparent pb-1 font-script text-3xl font-bold text-giay placeholder:text-giay/45 focus-visible:border-solid focus-visible:outline-none"
      />
      <div
        role="group"
        aria-label="Chọn nhanh người nhận"
        className="mt-4 flex flex-wrap gap-1.5"
      >
        {RECIPIENTS.map(([label]) => (
          <button
            key={label}
            type="button"
            aria-pressed={chip === label}
            onClick={() => onChip(label)}
            className="min-h-9 rounded-full border-2 border-giay/60 px-3 text-sm font-bold transition-colors hover:bg-giay/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-nhu aria-pressed:border-nhu aria-pressed:bg-nhu aria-pressed:text-dem"
          >
            {label}
          </button>
        ))}
      </div>
      <label htmlFor="ten-nguoi-gui" className="mt-4 block text-sm font-bold opacity-90">
        Tên người gửi (không bắt buộc)
      </label>
      <input
        id="ten-nguoi-gui"
        name="nguoi-gui"
        type="text"
        value={sender}
        onChange={(e) => onSender(e.target.value)}
        maxLength={MAX_NAME}
        autoComplete="nickname"
        placeholder="In ở chân ảnh: Từ…"
        className="mt-1 w-full rounded-md border-2 border-giay/40 bg-transparent px-3 py-2 text-base text-giay placeholder:text-giay/45 focus-visible:border-nhu focus-visible:outline-none"
      />
      <button
        type="submit"
        className="press mt-5 min-h-12 w-full rounded-full border-2 border-muc bg-nhu px-6 font-bold text-dem focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-giay"
      >
        Treo thẻ lên cây
      </button>
    </form>
  );
}

function PickHint({ hintRef, name, onRandom, onChange }) {
  return (
    <div className="mt-6 rounded-xl border-2 border-giay/25 bg-white/5 p-5">
      <p className="text-sm text-giay/75">
        Thẻ đã treo cho <b className="font-script text-xl text-nhu">{name}</b>
      </p>
      <p
        ref={hintRef}
        tabIndex={-1}
        className="mt-2 text-xl font-bold focus:outline-none"
      >
        Giờ hãy hái một bao lộc{" "}
        <span aria-hidden="true" className="max-md:hidden">
          ↗
        </span>
        <span aria-hidden="true" className="md:hidden">
          ↑
        </span>
      </p>
      <p className="mt-1 text-sm text-giay/70">Bấm, hoặc kéo một bao xuống.</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={onRandom}
          className="press min-h-12 rounded-full border-2 border-muc bg-nhu px-5 font-bold text-dem focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-giay"
        >
          Hái giúp tôi
        </button>
        <button
          type="button"
          onClick={onChange}
          className="min-h-11 text-sm font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-nhu"
        >
          Đổi người nhận
        </button>
      </div>
    </div>
  );
}

function Seal({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`grid size-[4.5rem] place-items-center rounded-lg border-2 border-[#fff8ec] bg-[#b3121f] text-center leading-none text-[#fff4e0] shadow-[0_0_0_2px_#b3121f,0_4px_10px_rgb(90_0_10/0.35)] ${className}`}
    >
      <div className="rounded border border-[#ffd9a0] px-1.5 py-1.5">
        <p className="font-display text-sm font-extrabold">LỘC</p>
        <p className="mt-0.5 text-[0.5rem] font-bold">ĐINH MÙI</p>
        <p className="mt-0.5 font-display text-xs font-extrabold">2027</p>
      </div>
    </div>
  );
}

function Envelope2D({ theme }) {
  const ref = useRef();
  useEffect(() => {
    const paint = () => ref.current && drawPattern(ref.current.getContext("2d"), theme, 256, 512);
    paint();
    loadCanvasFonts().then(paint);
  }, [theme]);
  return <canvas ref={ref} width={256} height={512} className="size-full rounded-md shadow-2xl" />;
}

// Mây cuộn nhũ vàng ở góc thiệp
function Cloud({ className = "" }) {
  return (
    <svg viewBox="0 0 60 28" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M4 22h46a7 7 0 0 0 0-14 9 9 0 0 0-17-3 7 7 0 0 0-12 4 6 6 0 0 0-7 6" />
      <path d="M24 16a4 4 0 1 1 6 0M40 14a3 3 0 1 1 5 0" />
    </svg>
  );
}

function Sprig({ kind, className = "", flip = false, long = false }) {
  const d = long ? "M0 150C70 130 120 110 170 70S250 20 300 8M120 110C130 80 150 60 175 52M210 52C230 70 245 80 270 84" : "M0 6C30 20 60 26 96 22M50 24C58 38 70 46 86 50";
  const pts = long
    ? [[60, 136, 1.6], [120, 108, 1.9], [175, 52, 1.7], [215, 48, 1.5], [270, 84, 1.6], [300, 8, 1.4], [150, 82, 1.3, 1], [245, 26, 1.2, 1], [90, 124, 1.1, 1]]
    : [[30, 16, 0.75], [94, 22, 0.85], [86, 50, 0.7], [62, 32, 0.5, 1]];
  return (
    <svg viewBox={long ? "0 0 310 160" : "0 0 104 58"} aria-hidden="true" className={className} style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d={d} fill="none" stroke="#4a2412" strokeWidth={long ? 7 : 3} strokeLinecap="round" />
      {pts.map(([x, y, s, bud], i) => (
        <Blossom key={i} x={x} y={y} rotate={i * 27} scale={s} bud={Boolean(bud)} kind={kind} />
      ))}
    </svg>
  );
}

function Ticket({ theme, value }) {
  return (
    <div className="relative flex min-w-0 items-stretch rounded-lg text-left shadow-[3px_3px_0_#1a1a1a]" style={{ backgroundColor: theme.envelope, color: theme.envelopeInk }}>
      <span aria-hidden="true" className="absolute top-1/2 -left-2 size-4 -translate-y-1/2 rounded-full bg-[#fff8ec]" />
      <span aria-hidden="true" className="absolute top-1/2 -right-2 size-4 -translate-y-1/2 rounded-full bg-[#fff8ec]" />
      <div className="flex flex-col justify-center border-r-2 border-dashed border-current/50 py-2 pr-2.5 pl-4 font-mono text-[0.6rem] leading-tight font-medium tracking-[0.2em]">
        <span>MỆNH</span>
        <span>GIÁ</span>
      </div>
      <p className="self-center py-2 pr-5 pl-3 font-display text-base leading-tight font-extrabold md:text-lg">{value}</p>
    </div>
  );
}

// Thiệp chui ra từ miệng bao: khung ngoài cắt đúng mép trên thân bao (mép dưới khung), phần thiệp dưới mép coi như nằm trong bao.
function WishCard({ gift, revealed, cardRef }) {
  const theme = themes[gift.themeIdx];
  const t = (delay) => ({ delay, type: "spring", stiffness: 380, damping: 18 });
  return (
    <div ref={cardRef} aria-hidden={!revealed} className="relative z-10 w-[min(460px,86vw)] shrink-0" style={{ clipPath: "inset(-100svh -50vw 0 -50vw)" }}>
      <motion.div
        initial={reducedMotion ? false : { y: "102%", scale: 0.42 }}
        animate={revealed ? { y: 0, scale: 1 } : undefined}
        transition={{ type: "spring", stiffness: 150, damping: 19, mass: 0.8 }}
        style={{ transformOrigin: "50% 100%" }}
        className="-mb-8"
      >
        <div className="giay-noise relative -rotate-2 rounded-2xl border-[3px] border-nhu bg-[#fff8ec] px-7 pt-8 pb-16 text-center text-muc shadow-[0_18px_40px_rgb(0_0_0/0.45)] max-md:px-5">
          <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-xl border border-nhu/80" />
          <Sprig kind="mai" className="absolute -top-6 -left-7 w-28 rotate-[-10deg] md:w-32" />
          <Cloud className="absolute top-4 right-4 w-12 text-nhu" />
          <Cloud className="absolute bottom-20 left-4 w-10 -scale-x-100 text-nhu/80" />
          <p className="font-mono text-xs font-medium tracking-[0.25em] uppercase">Lì xì cho</p>
          <h3 className="mt-1 font-display text-4xl leading-[1.05] font-extrabold tracking-tight break-words md:text-5xl">{gift.name}</h3>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={gift.wish.text}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="mt-4 font-script text-[1.6rem] leading-snug font-bold text-[#7a0f14] md:text-[1.75rem]"
            >
              {gift.wish.text}
            </motion.p>
          </AnimatePresence>
          <svg viewBox="0 0 200 12" aria-hidden="true" className="mx-auto mt-4 w-48 text-nhu">
            <path d="M0 6H84M116 6H200" stroke="currentColor" strokeWidth="1.5" />
            <path d="M100 0l6 6-6 6-6-6z M88 6l3-3 3 3-3 3z M106 6l3-3 3 3-3 3z" fill="currentColor" />
          </svg>
          <div className="mt-6 flex items-end justify-between gap-4">
            <Ticket theme={theme} value={gift.wish.value} />
            <motion.div
              initial={reducedMotion ? false : { scale: 1.3, opacity: 0, rotate: -4 }}
              animate={revealed ? { scale: 1, opacity: 1, rotate: -10 } : undefined}
              transition={t(0.6)}
              className="-mr-10 shrink-0 max-md:-mr-8"
            >
              <Seal />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Trang trí lớp phủ: cành mai/đào hai góc dưới, đèn lồng hai góc trên, cánh mai + pháo giấy rơi theo màu mẫu bao
const FALL = Array.from({ length: 18 }, (_, i) => ({ left: (i * 37 + 7) % 100, dur: 7 + (i % 5) * 1.6, delay: -i * 0.9, drift: `${(i % 2 ? 1 : -1) * (20 + (i % 4) * 18)}px`, petal: i % 3 !== 0 }));

function Decor({ theme }) {
  const confetti = [theme.envelope, theme.gold, "#c8102e", "#ffd23f"];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {!reducedMotion &&
        FALL.map((f, i) => (
          <span
            key={i}
            className={`splash-petal absolute -top-6 ${f.petal ? "size-3 rounded-[50%_0] bg-[#ffd23f]" : "h-3 w-1.5 rounded-[1px]"}`}
            style={{ left: `${f.left}%`, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, "--drift": f.drift, backgroundColor: f.petal ? undefined : confetti[i % confetti.length] }}
          />
        ))}
      <Sprig kind="mai" long className="absolute -bottom-4 -left-10 w-[42vw] max-w-md min-w-48" />
      <Sprig kind="dao" long flip className="absolute -right-10 -bottom-4 w-[42vw] max-w-md min-w-48" />
      {[0, 1].map((k) => (
        <div key={k} className={`absolute top-0 hidden w-10 md:block ${k ? "right-4" : "left-4"}`}>
          <div className="absolute top-[55%] left-1/2 size-40 -translate-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_110_70/0.4),transparent_65%)]" />
          <Lantern className="relative w-full" delay={-k * 1.1} />
        </div>
      ))}
    </div>
  );
}

function Actions({ gift, image, revealed, format, onFormat, onAgain, onChange }) {
  const [note, setNote] = useState("");
  const fileName = `li-xi-${slugify(gift.name)}.png`;
  const file = image?.blob ? new File([image.blob], fileName, { type: "image/png" }) : null;
  const btn = "press inline-flex min-h-12 items-center justify-center rounded-full border-2 border-muc px-1 text-[0.8125rem] font-bold whitespace-nowrap focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-nhu md:px-2 md:text-base";
  const show = (i) => ({
    initial: reducedMotion ? false : { opacity: 0, y: 14 },
    animate: revealed ? { opacity: 1, y: 0 } : undefined,
    transition: { delay: 0.95 + i * 0.09, duration: 0.35 },
  });

  const share = async () => {
    if (file && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Lì xì Tết Đinh Mùi", text: `Lì xì cho ${gift.name}` });
      } catch (err) {
        if (err.name !== "AbortError") console.warn(err);
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      setNote("Đã sao chép link, dán vào tin nhắn để gửi nhé.");
    } catch {
      setNote("Chưa sao chép được link, bạn tải ảnh về để gửi nhé.");
    }
  };

  return (
    <div inert={!revealed} className="relative z-10 mt-5 flex w-[min(460px,86vw)] shrink-0 flex-col items-center">
      <motion.div {...show(0)} role="group" aria-label="Khổ ảnh" className="mb-3 flex gap-1 rounded-full border-2 border-giay/30 p-1 text-sm font-bold">
        {[["post", "Ảnh 4:5"], ["story", "Bản story"]].map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={format === id}
            onClick={() => onFormat(id)}
            className="min-h-9 rounded-full px-4 text-giay transition-colors focus-visible:outline-2 focus-visible:outline-nhu aria-pressed:bg-giay aria-pressed:text-muc"
          >
            {label}
          </button>
        ))}
      </motion.div>
      <div className="grid w-full grid-cols-3 gap-3">
        <motion.div {...show(0)} className="grid">
          {image?.url ? (
            <a href={image.url} download={fileName} className={`${btn} bg-nhu text-dem`}>
              Tải ảnh
            </a>
          ) : (
            <button type="button" disabled className={`${btn} bg-nhu/60 text-dem`}>
              {image?.error ? "Lỗi ảnh" : "Đang tạo…"}
            </button>
          )}
        </motion.div>
        <motion.button {...show(1)} type="button" onClick={share} className={`${btn} bg-giay text-muc`}>
          Chia sẻ
        </motion.button>
        <motion.button {...show(2)} type="button" onClick={onAgain} className={`${btn} bg-son text-giay`}>
          Hái thêm bao
        </motion.button>
      </div>
      <motion.button {...show(3)} type="button" onClick={onChange} className="mt-2 min-h-10 text-sm font-bold text-giay underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-nhu">
        Đổi người nhận
      </motion.button>
      <p aria-live="polite" className="min-h-5 text-sm text-giay/85">
        {note}
      </p>
    </div>
  );
}

// Bước 3–4: lớp phủ toàn màn hình. Nền tối + tia sáng nằm dưới canvas 3D (z 60 < 61), thiệp, nút, trang trí nằm trên (z 62).
function Opening({ gift, revealed, onReveal, onAgain, onChange, onWish }) {
  const dialogRef = useRef();
  const cardRef = useRef();
  const envRef = useRef();
  const [burst, setBurst] = useState(0);
  const [mouth, setMouth] = useState(null);
  const [format, setFormat] = useState("post");
  const image = useShareImage(gift, format);
  const theme = themes[gift.themeIdx];
  const live = useRef({ onAgain, gift, onReveal });
  live.current = { onAgain, gift, onReveal };
  const alts = wishes.filter((w) => w.group === gift.group && w.text !== gift.wish.text).slice(0, 3);

  // Chỉ chạy một lần mỗi lần mở: đổi lời chúc (gift đổi) không được chạy lại trình tự mở bao
  useEffect(() => {
    const root = document.documentElement;
    const main = document.querySelector("main");
    const { gift: g, onReveal: reveal } = live.current;
    root.classList.add("lixi-open");
    lockScroll(true);
    if (main) main.inert = true;
    envelopeState.flipTo = g.themeIdx;
    useStore.setState({ calm: true });
    dialogRef.current.focus({ preventScroll: true });
    const ids = [];
    if (reducedMotion) {
      useStore.getState().open();
      useStore.getState().finishOpening();
      reveal();
    } else {
      // rung 0.3s → nắp mở 0.5s → thiệp trượt lên → con dấu → pháo hoa
      ids.push(setTimeout(() => useStore.getState().open(), 400));
      ids.push(setTimeout(() => useStore.getState().finishOpening(), 400 + SHAKE_MS));
      ids.push(setTimeout(reveal, 400 + SHAKE_MS + 500));
    }
    const onKey = (e) => e.key === "Escape" && live.current.onAgain();
    window.addEventListener("keydown", onKey);
    return () => {
      ids.forEach(clearTimeout);
      window.removeEventListener("keydown", onKey);
      useStore.getState().close();
      useStore.setState({ calm: false });
      envelopeState.flipTo = useStore.getState().themeIndex;
      root.classList.remove("lixi-open");
      lockScroll(false);
      if (main) main.inert = false;
    };
  }, []);

  useEffect(() => {
    if (!revealed) return;
    const id = setTimeout(() => {
      setBurst((b) => b + 1);
      playTing();
    }, reducedMotion ? 0 : 850);
    return () => clearTimeout(id);
  }, [revealed]);

  // Tia sáng toả từ miệng bao: đo vị trí mép trên thân bao
  useEffect(() => {
    const el = envRef.current;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setMouth({ x: r.left + r.width / 2, y: r.top });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return createPortal(
    <MotionConfig reducedMotion="user">
      <motion.div aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-60 overflow-hidden bg-[#050a1c]/85 backdrop-blur-sm">
        {mouth && (
          <div className="absolute" style={{ left: mouth.x, top: mouth.y }}>
            <div className="god-rays" />
            <div className="absolute size-[70vmin] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_190_90/0.38),rgb(255_140_60/0.12)_60%,transparent)]" />
          </div>
        )}
      </motion.div>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Bao lì xì cho ${gift.name}`}
        tabIndex={-1}
        className="fixed inset-0 z-62 flex flex-col overflow-x-hidden overflow-y-auto px-6 pt-6 pb-6 text-giay focus:outline-none"
      >
        <Sky burst={burst} originRef={cardRef} show mobile={mobile} colors={[theme.envelope, theme.envelopeInk, theme.gold, "#c8102e", "#ffd23f"]} />
        <Decor theme={theme} />
        <p aria-live="polite" className="sr-only">
          {revealed ? `Lì xì cho ${gift.name}. ${gift.wish.text} Mệnh giá: ${gift.wish.value}.` : ""}
        </p>
        <div className="relative z-10 flex min-h-12 shrink-0 items-start justify-end gap-4 md:px-14">
          <button
            type="button"
            onClick={onAgain}
            aria-label="Đóng và hái thêm bao"
            className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-muc bg-giay text-2xl font-bold text-muc shadow-[3px_3px_0_#1a1a1a] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-nhu"
          >
            ×
          </button>
        </div>

        <div className="relative mt-4 grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] items-center gap-10 xl:grid-cols-[1fr_min(460px,86vw)_1fr]">
          <motion.aside
            initial={reducedMotion ? false : { opacity: 0, x: -16 }}
            animate={revealed ? { opacity: 1, x: 0 } : undefined}
            transition={{ delay: 1.1 }}
            inert={!revealed}
            className="relative z-10 hidden w-64 justify-self-end xl:block"
          >
            <p className="font-mono text-xs font-medium tracking-[0.25em] text-giay/75 uppercase">Đổi lời chúc</p>
            <ul className="mt-3 flex flex-col gap-2">
              {alts.map((w) => (
                <li key={w.text}>
                  <button
                    type="button"
                    onClick={() => onWish(w)}
                    className="w-full rounded-xl border-2 border-giay/25 bg-white/5 p-3 text-left font-script text-lg leading-snug transition-colors hover:border-nhu hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-nhu"
                  >
                    {w.text}
                    <span className="mt-1 block font-sans text-xs font-bold text-nhu">{w.value}</span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.aside>

          <div className="flex h-full min-h-0 flex-col items-center justify-center-safe">
            <WishCard gift={gift} revealed={revealed} cardRef={cardRef} />
            {/* Thân bao 3D phủ đúng hộp này (mép trên = miệng bao); bao tự thu nhỏ khi màn hình thấp, cao tối đa 42svh */}
            <div ref={envRef} className="relative min-h-[140px] w-[min(460px,86vw)] max-h-[42svh] flex-1 basis-[42svh]">
              <div data-env-overlay={webgl || undefined} className="pointer-events-none absolute -top-[2.5%] left-1/2 h-[105%] w-[90%] -translate-x-1/2" />
              {!webgl && (
                <div className="absolute inset-y-0 left-1/2 aspect-[1/2] -translate-x-1/2">
                  <Envelope2D theme={theme} />
                </div>
              )}
            </div>
            <Actions gift={gift} image={image} revealed={revealed} format={format} onFormat={setFormat} onAgain={onAgain} onChange={onChange} />
          </div>

          <motion.figure
            initial={reducedMotion ? false : { opacity: 0, x: 16 }}
            animate={revealed ? { opacity: 1, x: 0 } : undefined}
            transition={{ delay: 1.2 }}
            className="relative z-10 hidden justify-self-start xl:block"
          >
            {image?.url ? (
              <img src={image.url} alt={`Xem trước ảnh lì xì cho ${gift.name}`} className="w-52 rotate-3 rounded-sm border-[6px] border-white shadow-[0_14px_30px_rgb(0_0_0/0.5)]" />
            ) : (
              <div className={`grid w-52 ${format === "story" ? "aspect-[9/16]" : "aspect-[4/5]"} rotate-3 place-items-center rounded-sm border-[6px] border-white/60 text-sm`}>Đang tạo ảnh…</div>
            )}
            <figcaption className="mt-4 text-center font-mono text-xs font-medium tracking-[0.25em] text-giay/75 uppercase">Ảnh sẽ tải về</figcaption>
          </motion.figure>
        </div>
      </div>
    </MotionConfig>,
    document.body,
  );
}

export default function LuckyMoney() {
  const selected = useStore((s) => s.themeIndex);
  const [name, setName] = useState("");
  const [chip, setChip] = useState(null);
  const [sender, setSender] = useState("");
  const [hung, setHung] = useState(null);
  const [picked, setPicked] = useState(null);
  const [gift, setGift] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const treeRef = useRef();
  const tagRef = useRef();
  const inputRef = useRef();
  const hintRef = useRef();
  const reveal = useRef(() => setRevealed(true)).current;

  const blink = () => {
    tagRef.current?.animate(
      [
        { transform: "none" },
        {
          transform: "rotate(-2deg) scale(1.03)",
          boxShadow: "0 0 0 6px #ffd23f, 6px 6px 0 #1a1a1a",
        },
      ],
      { duration: 280, iterations: 4, direction: "alternate" },
    );
    keepInView(tagRef.current);
    inputRef.current?.focus({ preventScroll: true });
  };

  const hang = (e) => {
    e.preventDefault();
    const clean = cleanName(name);
    if (!clean) return blink();
    setHung({ name: clean, from: tagRef.current.getBoundingClientRect() });
    focus(hintRef);
  };

  const dropped = (i, themeIdx) => {
    const group =
      RECIPIENTS.find(([label]) => label === chip)?.[1] ??
      themes[themeIdx].wishGroup;
    setPicked(i);
    setGift({ name: hung.name, sender: cleanName(sender), group, themeIdx, wish: pickWish(group) });
  };

  const again = () => {
    setGift(null);
    setRevealed(false);
    setPicked(null);
    focus(hintRef);
  };

  const change = () => {
    again();
    setHung(null);
    setName("");
    setChip(null);
    focus(inputRef);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Section
        id="nhan-li-xi"
        className="flex min-h-svh flex-col overflow-hidden px-4 pt-24 pb-[10svh] md:grid md:grid-cols-12 md:items-center md:gap-8 md:px-16 md:pt-24 md:pb-[6svh]"
      >
        <NightScene />
        <Sky mobile />

        <div className="relative z-20 order-2 md:order-none md:col-span-3 md:col-start-1 md:row-start-1">
          <h2 className="mt-3 font-display text-5xl font-extrabold tracking-tight lg:text-6xl">
            Hái <span className="nhu-vang">lộc</span> đầu năm.
          </h2>
          {hung ? (
            <PickHint
              hintRef={hintRef}
              name={hung.name}
              onRandom={() => treeRef.current?.pickRandom()}
              onChange={change}
            />
          ) : (
            <NameCard
              tagRef={tagRef}
              inputRef={inputRef}
              name={name}
              chip={chip}
              sender={sender}
              onSender={setSender}
              onName={(v) => {
                setName(v);
                setChip(null);
              }}
              onChip={(label) => {
                setChip(label);
                setName(label);
              }}
              onSubmit={hang}
            />
          )}
          <p className="mt-4 flex items-center gap-2 text-sm text-giay/80">
            <LockIcon />
            Tên chỉ nằm trên máy bạn, không gửi đi đâu.
          </p>
        </div>

        <div className="relative z-[1] order-1 md:order-none md:col-span-9 md:col-start-4 md:row-start-1 md:flex md:h-[85svh] md:justify-center">
          <MaiTree
            ref={treeRef}
            className="ml-[calc(50%-59vw)] w-[118vw] md:ml-0 md:h-full md:w-auto"
            selected={selected}
            picked={picked}
            name={hung?.name}
            tagFrom={hung?.from}
            lit={Boolean(hung)}
            onTryPick={() => {
              if (hung) return true;
              blink();
              return false;
            }}
            onDropped={dropped}
          />
        </div>
      </Section>
      {gift && (
        <Opening
          gift={gift}
          revealed={revealed}
          onReveal={reveal}
          onAgain={again}
          onChange={change}
          onWish={(wish) => setGift((g) => ({ ...g, wish }))}
        />
      )}
    </MotionConfig>
  );
}
