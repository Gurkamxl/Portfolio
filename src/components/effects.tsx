"use client";
import {
  useEffect, useRef, useState,
  type MouseEvent, type ReactNode,
} from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$!?/<>*+=";
const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Letters decode out of random glyphs — terminal voice in the paper world.
   Runs when scrolled into view, and again on hover. */
export function ScrambleText({ text, className = "" }: { text: string; className?: string }) {
  const [out, setOut] = useState(text);
  const ref = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);

  const run = () => {
    if (reducedMotion()) { setOut(text); return; }
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const dur = 650;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const settled = Math.floor(p * text.length);
      setOut(
        text.split("").map((ch, i) =>
          ch === " " || i < settled ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        ).join("")
      );
      if (p < 1) raf.current = requestAnimationFrame(step);
      else setOut(text);
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { run(); io.disconnect(); } },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span ref={ref} className={className} onMouseEnter={run} aria-label={text}>
      <span aria-hidden>{out}</span>
    </span>
  );
}

/* Each letter rolls up to a copy of itself in a wave on hover. */
export function RollingText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`rolling-text ${className}`} aria-label={text}>
      {text.split("").map((ch, i) => (
        <span key={i} aria-hidden className="rolling-letter" style={{ transitionDelay: `${i * 22}ms` }}>
          <span className="rolling-letter-inner">
            <span>{ch === " " ? "\u00A0" : ch}</span>
            <span>{ch === " " ? "\u00A0" : ch}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

/* 3D tilt toward the pointer with a spotlight that follows the cursor.
   The whole tile is the interactive surface. */
export function Tilt({
  children, className = "", max = 7, onClick, label, shadow: withShadow = true,
}: {
  children: ReactNode; className?: string; max?: number;
  onClick?: () => void; label?: string; shadow?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 220, damping: 20, mass: 0.5 });
  const ry = useSpring(0, { stiffness: 220, damping: 20, mass: 0.5 });
  const lift = useSpring(0, { stiffness: 220, damping: 20, mass: 0.5 });
  const shadow = useTransform(lift, [0, 1], ["6px 6px 0 #23201b", "12px 14px 0 #c25e2e"]);

  const onMove = (e: MouseEvent) => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * max * 2);
    rx.set((0.5 - py) * max * 2);
    el.style.setProperty("--spot-x", `${px * 100}%`);
    el.style.setProperty("--spot-y", `${py * 100}%`);
  };
  const onLeave = () => { rx.set(0); ry.set(0); lift.set(0); };

  return (
    <motion.div
      ref={ref}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      data-cursor-label={onClick ? "Open" : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } } : undefined}
      onMouseMove={onMove}
      onMouseEnter={() => lift.set(1)}
      onMouseLeave={onLeave}
      whileTap={onClick ? { scale: 0.985 } : undefined}
      style={{ rotateX: rx, rotateY: ry, boxShadow: withShadow ? shadow : undefined, transformPerspective: 900 }}
      className={`tilt-tile ${className}`}
    >
      {children}
    </motion.div>
  );
}

/* Departure-board digits: each character flips through glyphs and lands.
   Click the tile to replay. */
export function SplitFlap({ value, className = "" }: { value: string; className?: string }) {
  const [chars, setChars] = useState<string[]>(value.split(""));
  const [runId, setRunId] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seen.current) { seen.current = true; setRunId((n) => n + 1); io.disconnect(); }
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (runId === 0 || reducedMotion()) { setChars(value.split("")); return; }
    const timers: ReturnType<typeof setInterval>[] = [];
    value.split("").forEach((target, i) => {
      let flips = 0;
      const total = 7 + i * 3;
      const id = setInterval(() => {
        flips += 1;
        setChars((prev) => {
          const next = [...prev];
          next[i] = flips >= total ? target : String(Math.floor(Math.random() * 10));
          return next;
        });
        if (flips >= total) clearInterval(id);
      }, 55);
      timers.push(id);
    });
    return () => timers.forEach(clearInterval);
  }, [runId, value]);

  return (
    <span ref={ref} className={className} aria-label={value}
      onClick={() => setRunId((n) => n + 1)} data-cursor-label="Flip">
      {chars.map((ch, i) => (
        <span key={`${i}-${ch}`} aria-hidden className="flap-char">{ch}</span>
      ))}
    </span>
  );
}

/* Live India clock — the site is awake, and so is he. */
export function LiveClock({ className = "" }: { className?: string }) {
  const [time, setTime] = useState("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false, timeZone: "Asia/Kolkata",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={className} aria-label={`Local time in India, ${time}`}>
      India {time} IST
    </span>
  );
}

/* Word-by-word manifesto: ink fills in as you scroll through it. */
export function Manifesto({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  const [lit, setLit] = useState(0);

  useEffect(() => {
    if (reducedMotion()) { setLit(words.length); return; }
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.88 - r.top) / (vh * 0.62)));
      setLit(Math.round(p * words.length));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [words.length]);

  return (
    <p ref={ref} aria-label={text}
      className="mx-auto max-w-4xl px-4 py-12 text-center text-3xl font-black uppercase leading-[1.12] tracking-tight sm:px-8 sm:py-16 sm:text-5xl">
      {words.map((w, i) => (
        <span key={i} aria-hidden
          className={`transition-all duration-300 ${i < lit ? "text-ink opacity-100" : "text-ink opacity-[0.14]"} ${w.endsWith(".") ? "font-serif normal-case italic text-rust" : ""}`}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

export { useMotionValue };
