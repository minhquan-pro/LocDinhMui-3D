import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import Sky from "./Sky.jsx";
import { useStore } from "../store.js";
import SplashScene from "./splash/SplashScene.jsx";
import BanhShelf from "./splash/BanhShelf.jsx";

const EASE = [0.7, 0, 0.2, 1];
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const DOOR = { duration: 0.9, ease: EASE, delay: 0.15 };
const CLEAR_AFTER = reduce ? 450 : 1900;

function rise(delay, from = { opacity: 0, y: 24 }) {
  return {
    initial: from,
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { delay, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] },
  };
}

function Door({ side, opened }) {
  const left = side === "left";
  return (
    <motion.div
      aria-hidden="true"
      className={`absolute inset-y-0 w-1/2 overflow-hidden bg-son ${left ? "left-0 border-r-2" : "right-0 border-l-2"} border-nhu/70`}
      style={{ transformOrigin: left ? "left center" : "right center" }}
      animate={{ rotateY: opened && !reduce ? (left ? -100 : 100) : 0 }}
      transition={DOOR}
    >
      <div className={`sunburst top-1/2 ${left ? "left-full" : "left-0"}`} />
    </motion.div>
  );
}

export default function Splash() {
  const [opened, setOpened] = useState(false);
  const [gone, setGone] = useState(false);
  const btnRef = useRef();

  useEffect(() => {
    if (opened) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, [opened]);

  useEffect(() => {
    if (!opened) return;
    useStore.setState({ splashOpened: true });
    const timer = setTimeout(() => setGone(true), CLEAR_AFTER);
    return () => clearTimeout(timer);
  }, [opened]);

  if (gone) return null;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Thiệp chúc Tết"
        data-lenis-prevent
        className={`fixed inset-0 z-[90] overflow-hidden ${opened ? "pointer-events-none" : ""}`}
        style={{
          "--hero-sunburst": "#d41a33",
          perspective: opened ? "1800px" : undefined,
        }}
        animate={{ opacity: opened && reduce ? 0 : 1 }}
        transition={{ duration: 0.4 }}
      >
        <Door side="left" opened={opened} />
        <Door side="right" opened={opened} />

        <SplashScene opened={opened} />

        <motion.div
          className="pointer-events-none absolute inset-0 z-10"
          animate={{ opacity: opened ? 0 : 1 }}
          transition={{ delay: opened ? 1.2 : 0, duration: 0.6 }}
        >
          <Sky burst={opened ? 1 : 0} originRef={btnRef} sound />
        </motion.div>

        <motion.div
          className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center text-giay md:pb-[9svh]"
          animate={
            opened ? { opacity: 0, scale: 1.15 } : { opacity: 1, scale: 1 }
          }
          transition={{ duration: 0.5, ease: "easeIn" }}
        >
          <motion.p
            {...rise(0.2)}
            className="font-mono text-xs font-medium tracking-[0.3em] text-mai uppercase"
          >
            Xuân Đinh Mùi · 2027
          </motion.p>
          <motion.p
            {...rise(0.45)}
            className="mt-5 font-script text-4xl text-mai md:text-6xl"
          >
            Chúc Mừng Năm Mới
          </motion.p>
          <motion.p
            {...rise(0.7, { opacity: 0, y: 40, scale: 0.85 })}
            className="mt-2 font-sans text-[clamp(3rem,min(12vw,15svh),9rem)] leading-[1.3] font-black tracking-tight uppercase [text-shadow:6px_6px_0_#7a0f14]"
          >
            Vạn Sự
            <br />
            Như Ý
          </motion.p>
          <motion.button
            ref={btnRef}
            type="button"
            autoFocus
            disabled={opened}
            onClick={() => setOpened(true)}
            {...rise(1.05, { opacity: 0, y: 0, scale: 0.4 })}
            className="relative mt-[min(2.5rem,4svh)] grid size-32 shrink-0 place-items-center rounded-full border-4 border-giay bg-nhu font-sans text-xl font-black text-do-dam shadow-[6px_6px_0_#7a0f14] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-mai md:size-[clamp(7rem,19svh,10rem)] md:text-2xl"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-full bg-mai/40 motion-reduce:hidden"
            />
            <span className="relative">Mở thiệp</span>
          </motion.button>
        </motion.div>
        <BanhShelf bounce={opened} />
      </motion.div>
    </MotionConfig>
  );
}
