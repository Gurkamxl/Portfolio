"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useAnimationFrame, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import gsap from "gsap";
import Lenis from "lenis";
import Terminal from "./Terminal";
import WorldWelcome from "./WorldWelcome";
import HeroWelcome from "./HeroWelcome";
import EasterEggs from "./EasterEggs";
import CatCompanion from "./CatCompanion";
import DotCursor from "./DotCursor";
import WaterBackground from "./WaterBackground";
import { disableKeyBlips, setAmbientWorld, startAmbient, stopAmbient } from "./audio";
import Sections from "./Sections";
import { LiveClock, RollingText, ScrambleText } from "./effects";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });

type Phase = "loading" | "terminal" | "hero";
/* The Engineer's House: one concept, rooms in tour order.
   Tour mode (later) auto-walks ROOMS in this order. */
const ROOMS = [
  { id: "foyer", name: "Foyer", index: "00", note: "The front door. The cat greets you here." },
  { id: "study", name: "Study", index: "01", note: "The terminal room. Type help, run the tour." },
  { id: "library", name: "Library", index: "02", note: "About, stack and credentials — the paper room." },
  { id: "gym", name: "Gym Room", index: "03", note: "The gym system flagship, this portfolio, and concept builds in progress." },
  { id: "arcade", name: "Arcade", index: "04", note: "A small arcade room. Insert coin soon." },
  { id: "lab", name: "Lab", index: "05", note: "Ways to reach Gurkamalpreet, beyond GitHub." },
] as const;
type Room = (typeof ROOMS)[number];
const EASE = [0.22, 1, 0.36, 1] as const;

/* magnetic hover: element leans toward the pointer, springs back on leave */
function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useSpring(0, { stiffness: 180, damping: 16, mass: 0.4 });
  const my = useSpring(0, { stiffness: 180, damping: 16, mass: 0.4 });
  const onMove = (e: MouseEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - (r.left + r.width / 2)) * strength);
    my.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onLeave = () => { mx.set(0); my.set(0); };
  return (
    <motion.div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} style={{ x: mx, y: my }} className="inline-block">
      {children}
    </motion.div>
  );
}

/* Marquee that runs on its own, speeds up with scroll, flips direction
   when you scroll back up, and rests under the pointer. */
function VelocityMarquee({ onWord }: { onWord: (w: string) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const x = useRef(0);
  const hovering = useRef(false);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  useAnimationFrame((_, delta) => {
    const el = track.current;
    if (!el) return;
    const half = el.scrollWidth / 2;
    if (!half) return;
    const v = velocity.get();
    const speed = hovering.current ? 0 : 42 + Math.min(Math.abs(v) * 0.55, 520);
    const dir = v < -30 ? 1 : -1;
    x.current += dir * speed * (delta / 1000);
    if (x.current <= -half) x.current += half;
    if (x.current > 0) x.current -= half;
    el.style.transform = `translateX(${x.current}px)`;
  });
  const words = ["Full-stack", "Cloud systems", "Live products", "Motion & 3D", "Terminal native", "Cat supervised"];
  return (
    <div
      onMouseEnter={() => { hovering.current = true; }}
      onMouseLeave={() => { hovering.current = false; }}
      className="velocity-marquee absolute inset-x-0 bottom-0 z-[8] overflow-hidden border-t border-[#f2ead9]/15 bg-[#100e0b] py-3 text-[#f2ead9]/80">
      <div ref={track} className="flex w-max whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.3em] will-change-transform">
        {[0, 1].map((n) => (
          <span key={n} className="flex">
            {words.map((w) => (
              <button key={w} type="button" tabIndex={n === 0 ? 0 : -1} onClick={() => onWord(w)}
                className="marquee-word mx-6 flex items-center gap-6 uppercase" aria-label={`${w} — ask the cat`}>
                {w}<span className="text-[#fe8019]" aria-hidden>✦</span>
              </button>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

/* rotating product word inside the intro line */
function RotatingWord() {
  const words = ["full-stack products", "cloud systems", "live gym platforms", "motion-rich interfaces"];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % words.length), 2600);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <span className="intro-rotator" aria-hidden>
      <AnimatePresence mode="wait">
        <motion.span key={i} className="intro-key"
          initial={{ y: "0.7em", opacity: 0, rotateX: -70 }}
          animate={{ y: 0, opacity: 1, rotateX: 0 }}
          exit={{ y: "-0.7em", opacity: 0, rotateX: 70 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Experience() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [progress, setProgress] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [world, setWorld] = useState<Room | null>(null);
  const [keys, setKeys] = useState<string[]>([]);
  useEffect(() => {
    try { setKeys(JSON.parse(localStorage.getItem("gs-keys") || "[]")); } catch { /* fresh */ }
    const onKey = (e: Event) => {
      const id = (e as CustomEvent).detail?.room as string;
      if (!id) return;
      setKeys((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        localStorage.setItem("gs-keys", JSON.stringify(next));
        return next;
      });
    };
    window.addEventListener("gs-key", onKey);
    return () => window.removeEventListener("gs-key", onKey);
  }, []);
  const [inPaper, setInPaper] = useState(false);
  const [wipe, setWipe] = useState(false);
  const [wipeLabel, setWipeLabel] = useState("01 — about");
  const [termOverlay, setTermOverlay] = useState(false);
  /* world-welcome shutters: hero on first entry, paper on first
     scroll into About — each once per visitor (WorldWelcome) */
  const [heroWelcome, setHeroWelcome] = useState(true);
  const [paperWelcome, setPaperWelcome] = useState(false);
  const paperSeenRef = useRef(false);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const [nameMounted, setNameMounted] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const catSay = useCallback((message: string) => {
    window.dispatchEvent(new CustomEvent("gs-cat", { detail: { message } }));
  }, []);
  const [vh, setVh] = useState(900);
  useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* pinned-hero scroll choreography: progress 0 -> 1 across the pin
     (global scrollY, since the hero mounts after the terminal phase) */
  const { scrollY } = useScroll();
  const heroProgress = useTransform(scrollY, [0, vh * 0.92], [0, 1]);
  const hp = useSpring(heroProgress, { stiffness: 90, damping: 26, mass: 0.4 });
  const line1X = useTransform(hp, [0, 1], ["0vw", "-1.2vw"]);
  const line2X = useTransform(hp, [0, 1], ["0vw", "2vw"]);
  const nameScale = useTransform(hp, [0, 1], [1, 0.94]);
  const nameY = useTransform(hp, [0, 1], [0, -70]);
  const nameOpacity = useTransform(hp, [0.62, 0.88], [1, 0]);
  const kickerX = useTransform(hp, [0, 0.55], [0, -140]);
  const kickerOpacity = useTransform(hp, [0.25, 0.55], [1, 0]);
  const introY = useTransform(hp, [0, 0.7], [0, 110]);
  const introOpacity = useTransform(hp, [0.3, 0.68], [1, 0]);
  const cta1X = useTransform(hp, [0, 0.7], [0, -90]);
  const cta2X = useTransform(hp, [0, 0.7], [0, 70]);
  const cta3X = useTransform(hp, [0, 0.7], [0, 150]);
  const metaY = useTransform(hp, [0, 0.8], [0, 150]);
  const metaOpacity = useTransform(hp, [0.35, 0.75], [1, 0]);
  const canvasScale = useTransform(hp, [0, 1], [1, 0.96]);
  const canvasOpacity = useTransform(hp, [0.55, 1], [1, 0.4]);
  const railX = useTransform(hp, [0, 0.7], [0, 130]);
  const railOpacity = useTransform(hp, [0.3, 0.68], [1, 0]);
  const ghostY = useTransform(hp, [0, 1], [0, 46]);
  const ghostOpacity = useTransform(hp, [0, 0.7], [1, 0]);
  /* dark stage morphs into cream paper as the pin ends */
  const heroBg = useTransform(hp, [0.58, 1], ["#171410", "#f2ead9"]);
  const badgeRotate = useTransform(hp, [0, 1], [0, 220]);
  const cueOpacity = useTransform(hp, [0, 0.18], [1, 0]);
  const scrimOpacity = useTransform(hp, [0.4, 0.72], [1, 0]);
  const scrollVelocity = useVelocity(scrollY);
  const nameSkewRaw = useTransform(scrollVelocity, [-2400, 0, 2400], [5, 0, -5]);
  const nameSkew = useSpring(nameSkewRaw, { stiffness: 140, damping: 24, mass: 0.4 });

  const { scrollYProgress: pageProgress } = useScroll();
  const progressScale = useSpring(pageProgress, { stiffness: 120, damping: 28, mass: 0.3 });

  // loading boot
  useEffect(() => {
    if (phase !== "loading") return;
    const repeat = typeof window !== "undefined" && localStorage.getItem("gs-visited") === "1";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? 150 : repeat ? 2000 : 2800;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / total);
      setProgress(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(step);
      else {
        localStorage.setItem("gs-visited", "1");
        setPhase("terminal");
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  useEffect(() => {
    const seen = new Set<number>();
    const lines = ["Just keep scrolling, just keep scrolling…", "Roads? Where we're going, we don't need roads.", "Almost there. Stay on target…"];
    const onScroll = () => {
      setInPaper(window.scrollY > window.innerHeight * 1.18);
      const p = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
      [0.35, 0.65, 0.92].forEach((m, i) => {
        if (p > m && !seen.has(i)) { seen.add(i); catSay(lines[i]); }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* smooth inertial scrolling once inside the site */
  useEffect(() => {
    if (phase !== "hero") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, [phase]);

  useEffect(() => { if (musicOn) setAmbientWorld(inPaper ? "paper" : "hero"); }, [inPaper, musicOn]);

  /* paper-world welcome: first time About scrolls into view */
  useEffect(() => {
    if (phase !== "hero" || paperSeenRef.current) return;
    const el = document.getElementById("about");
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !paperSeenRef.current) {
          paperSeenRef.current = true;
          setPaperWelcome(true);
          io.disconnect();
        }
      },
      { threshold: 0.22 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [phase]);

  // deep links: /#about, /#stack, /#credentials land in the the library
  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (!["about", "stack", "credentials"].includes(id)) return;
    setPhase("hero");
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView(), 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goTo = useCallback((id: string, label: string) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const jump = () => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    if (reduced) { jump(); return; }
    setWipeLabel(label);
    setWipe(true);
    setTimeout(jump, 380);
    setTimeout(() => setWipe(false), 900);
  }, []);
  const goAbout = useCallback(() => goTo("about", "02 — library"), [goTo]);
  const goRoom = useCallback((room: Room) => {
    if (room.id === "foyer") window.scrollTo({ top: 0, behavior: "smooth" });
    else if (room.id === "study") setTermOverlay(true);
    else if (room.id === "library") goAbout();
    else setWorld(room);
  }, [goAbout]);
  /* tour hook: walks rooms in order; full guided tour comes later */
  const startTour = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    catSay("Tour time. Foyer first — then scroll, I'll walk you to the Library.");
    setTimeout(() => goAbout(), 1400);
  }, [goAbout, catSay]);

  const toggleMusic = useCallback(() => {
    setMusicOn((on) => {
      if (on) { stopAmbient(); disableKeyBlips(); } else startAmbient();
      return !on;
    });
  }, []);

  const enterHero = useCallback(() => setPhase("hero"), []);
  /* skip intro = straight to hero in ONE step: no tour, no hero
     welcome, no paper welcome later. Normal entry is unchanged. */
  const skipIntro = useCallback(() => {
    paperSeenRef.current = true;
    setHeroWelcome(false);
    setPaperWelcome(false);
    setTermOverlay(false);
    setPhase("hero");
  }, []);

  /* backtick reopens the terminal from anywhere inside the site */
  useEffect(() => {
    if (phase !== "hero") return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t?.tagName === "TEXTAREA" || t?.isContentEditable;
      if (e.key === "`" && !typing) {
        e.preventDefault();
        setTermOverlay((o) => { if (o) disableKeyBlips(); return !o; });
      }
      if (e.key === "Escape") { disableKeyBlips(); setTermOverlay(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  useEffect(() => {
    document.documentElement.style.overflow = termOverlay ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [termOverlay]);

  /* Hero name concept — variable-font kinetic type (inspired by
     Framer kinetic-type patterns and oversized-type technical
     portfolios, adapted): each letter lives in a fixed cell so width
     changes never shove neighbours. Near the pointer a letter swells
     wght 400->900 and wdth 78->122, lifts, skews toward the cursor,
     spotlights cream->amber, and its rust outline echo drifts the
     opposite way. Far letters thin out while the pointer is on the
     name, so mid-hover contrast is unmistakable. Idle sweep after 6s.
     Click a letter for a glyph burst. CSS :hover is the fallback. */
  useEffect(() => {
    if (phase !== "hero") return;
    /* motion.h1 ref can be null on first hero render — fall back to DOM query */
    const name = nameRef.current ?? document.querySelector<HTMLElement>(".hero-name");
    if (!name) return;
    const els = Array.from(name.querySelectorAll<HTMLElement>(".hero-letter"));
    const echoes = els.map((el) => el.parentElement?.querySelector<HTMLElement>(".hero-letter-echo") ?? null);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      gsap.fromTo(name, { y: 46, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "power4.out", delay: 0.1, clearProps: "transform,opacity" });
    }
    const glyphs = "#%&@$!?/<>*+=GS01";
    const mix = (a: number[], b: number[], t: number) =>
      `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
    const CREAM = [242, 234, 217], AMBER = [254, 128, 25];
    const cur = els.map(() => ({ f: 0, dir: 1 }));
    let px = -9999, py = -9999, lastPointer = performance.now(), raf = 0, nameNear = 0;
    const onMove = (e: PointerEvent) => { px = e.clientX; py = e.clientY; lastPointer = performance.now(); };
    const tick = () => {
      const now = performance.now();
      if (window.scrollY > window.innerHeight * 1.05) return;
      const idle = now - lastPointer > 6000;
      const wave = idle ? ((now % 4600) / 4600) * (els.length + 6) : -99;
      const nr = name.getBoundingClientRect();
      const nearTarget = px > nr.left - 90 && px < nr.right + 90 && py > nr.top - 90 && py < nr.bottom + 90 ? 1 : 0;
      nameNear += (nearTarget - nameNear) * 0.08;
      els.forEach((el, i) => {
        let target = 0, dir = 1;
        if (px > -9000) {
          const r = el.getBoundingClientRect();
          const dx = px - (r.left + r.width / 2);
          const dy = py - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy);
          const f = Math.max(0, 1 - d / 330);
          target = f * f * (3 - 2 * f);
          dir = dx >= 0 ? 1 : -1;
        }
        if (idle) target = Math.max(target, Math.max(0, 1 - Math.abs(wave - i)) * 0.8);
        const c = cur[i];
        c.f += (target - c.f) * 0.22;
        if (target > 0.02) c.dir = dir;
        const f = c.f;
        const echo = echoes[i];
        if (el.dataset.dot) {
          el.style.transform = f > 0.004
            ? `translateY(${(-14 * f).toFixed(1)}px) rotate(${(45 * f).toFixed(1)}deg) scale(${(1 + 0.5 * f).toFixed(3)})`
            : "";
          return;
        }
        /* resting letters stay tight and bold (760 / wdth 92);
           proximity swells near letters to 900 / wdth 118 */
        const wght = Math.round(760 + 140 * f);
        const wdth = Math.round(92 + 26 * f);
        el.style.fontVariationSettings = `'wght' ${wght}, 'wdth' ${wdth}`;
        el.style.transform = f > 0.004
          ? `translateY(${(-17 * f).toFixed(1)}px) skewX(${(-c.dir * 9 * f).toFixed(1)}deg) scale(${(1 + 0.1 * f).toFixed(3)}, ${(1 + 0.14 * f).toFixed(3)})`
          : "";
        el.style.color = f > 0.004 ? mix(CREAM, AMBER, Math.min(1, f * 1.3)) : "";
        el.style.textShadow = f > 0.004
          ? `0 ${(8 * f).toFixed(1)}px ${(26 * f).toFixed(1)}px rgba(254,128,25,${(0.45 * f).toFixed(2)})` : "";
        if (echo) {
          echo.style.opacity = f > 0.004 ? (0.6 * f).toFixed(2) : "0";
          echo.style.transform = f > 0.004
            ? `translate(${(-c.dir * 11 * f).toFixed(1)}px, ${(7 * f).toFixed(1)}px) skewX(${(c.dir * 7 * f).toFixed(1)}deg)` : "";
          echo.style.fontVariationSettings = `'wght' ${wght}, 'wdth' ${wdth}`;
        }
      });
    };
    const cleanups: (() => void)[] = [];
    els.forEach((el) => {
      const original = el.textContent ?? "";
      const burst = () => {
        if (el.dataset.dot) {
          gsap.fromTo(el, { scale: 1 }, { scale: 2.4, rotate: 90, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out", clearProps: "transform" });
          catSay("That square is the full stop. He is very proud of it.");
          return;
        }
        let n = 0;
        const id = setInterval(() => {
          el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
          if (++n > 7) { clearInterval(id); el.textContent = original; }
        }, 45);
      };
      const onKey = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); burst(); } };
      el.addEventListener("click", burst);
      el.addEventListener("keydown", onKey);
      cleanups.push(() => { el.removeEventListener("click", burst); el.removeEventListener("keydown", onKey); });
    });
    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      /* interval, not rAF: the wave must run even if WebGL frames throttle rAF */
      raf = window.setInterval(tick, 16);
    }
    return () => {
      window.clearInterval(raf);
      window.removeEventListener("pointermove", onMove);
      cleanups.forEach((fn) => fn());
    };
  }, [phase, catSay, nameMounted]);

  const musicButton = (
    <motion.button
      whileTap={{ scale: 0.94 }}
      onClick={toggleMusic}
      aria-pressed={musicOn}
      aria-label={musicOn ? "Turn music off" : "Turn music on"}
      className={`music-pill flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] transition ${
        phase === "terminal"
          ? "border-gruv-gray/45 text-gruv-fg hover:bg-gruv-yellow hover:text-gruv-bg0h"
          : inPaper
            ? "border-ink/35 text-ink hover:border-rust hover:text-rust"
            : "border-[#f2ead9]/30 text-[#f2ead9] hover:border-[#e8a33d] hover:text-[#e8a33d]"
      }`}
    >
      <span className="flex h-3 items-end gap-[2.5px]" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`w-[3px] ${phase === "terminal" ? "bg-gruv-green" : inPaper ? "bg-rust" : "bg-[#e8a33d]"} ${musicOn ? "eq-bar" : ""}`}
            style={{ height: "100%", animationDelay: `${i * 0.18}s`, transform: musicOn ? undefined : "scaleY(.35)", transformOrigin: "bottom" }} />
        ))}
      </span>
      {musicOn ? "sound on" : "sound off"}
    </motion.button>
  );

  return (
    <main>
      <DotCursor />
      {phase === "hero" && (
        <motion.div aria-hidden style={{ scaleX: progressScale }}
          className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-rust" />
      )}

      <AnimatePresence mode="wait">
        {phase === "loading" && (
          <motion.section key="loading" exit={{ opacity: 0, transition: { duration: 0.45 } }}
            className="scanlines relative flex min-h-dvh flex-col items-center justify-center bg-gruv-bg0h px-6 font-mono text-gruv-fg">
            <p className="text-[11px] uppercase tracking-[0.35em] text-gruv-gray">guest@portfolio · booting</p>
            <h1 className="mt-5 text-center text-3xl font-semibold tracking-tight text-gruv-yellow sm:text-5xl">
              Gurkamalpreet Singh
            </h1>
            <p className="mt-3 text-sm text-gruv-gray">software engineer — opening the house…</p>
            <div className="mt-10 w-full max-w-sm">
              <div className="flex justify-between text-xs text-gruv-gray">
                <span>{progress < 40 ? "terminal" : progress < 75 ? "hero" : "cat"}</span>
                <span>{progress}%</span>
              </div>
              <div className="mt-2 h-[3px] w-full bg-gruv-gray/25" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full bg-gruv-green transition-[width] duration-100" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <button onClick={skipIntro}
              className="absolute bottom-8 border border-gruv-gray/45 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-gruv-fg transition hover:bg-gruv-yellow hover:text-gruv-bg0h">
              skip boot
            </button>
          </motion.section>
        )}

        {phase === "terminal" && (
          <motion.section key="terminal" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04, filter: "blur(6px)", transition: { duration: 0.65, ease: EASE } }}
            className="relative h-dvh">
            <Terminal onEnter={enterHero} onSkip={skipIntro} onToggleMusic={toggleMusic} musicOn={musicOn} />
          </motion.section>
        )}

        {phase === "hero" && (
          <motion.div key="hero" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.7 } }}
            className="relative bg-paper text-ink">

            {/* pinned hero: 220vh of scroll, everything scrubs */}
            <div className="relative h-[158dvh] sm:h-[170dvh]">
              <motion.section ref={heroRef} aria-label="Introduction" style={{ backgroundColor: heroBg }}
                className="sticky top-0 flex h-dvh flex-col overflow-hidden text-[#f2ead9]">
                {/* water stage: the backdrop itself ripples around the
                    pointer like a finger in a pond (grid bends, no colour) */}
                <WaterBackground />

                {/* nav shell */}
                <header className="relative z-20 flex items-center justify-between px-4 py-5 sm:px-8">
                  <button data-egg-logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Gurkamalpreet Singh — home"
                    className="flex items-baseline gap-2 text-left">
                    <span className="text-xl font-black tracking-tight text-[#f2ead9]">GS<span className="text-[#fe8019]">.</span></span>
                    <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-[#f2ead9]/55 md:inline">Gurkamalpreet Singh</span>
                  </button>
                  <nav aria-label="House rooms" className="hidden items-center gap-2 rounded-full border border-[#f2ead9]/14 p-1.5 text-sm font-medium md:flex">
                    {ROOMS.slice(1).map((w) => (
                      <button key={w.name} data-index={w.index}
                        onClick={() => goRoom(w)} className="nav-pill">
                        <RollingText text={w.name} />
                      </button>
                    ))}
                    <a href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer" className="nav-pill" data-index="↗"><RollingText text="GitHub" /></a>
                  </nav>
                  <div className="flex items-center gap-3">
                    <span className="hidden rounded-full border border-[#e8a33d]/45 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#e8a33d] sm:inline" title="Key pieces found">
                      ⚿ {keys.length}/5
                    </span>
                    {musicButton}
                  </div>
                </header>
                <nav aria-label="House rooms" className="relative z-20 flex gap-2 overflow-x-auto px-4 pb-2 text-sm font-medium md:hidden">
                  {ROOMS.slice(1).map((w) => (
                    <button key={w.name} data-index={w.index} onClick={() => goRoom(w)} className="nav-pill shrink-0">{w.name}</button>
                  ))}
                  <a href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer" data-index="↗" className="nav-pill shrink-0">GitHub</a>
                </nav>

                {/* live status strip — single clean line, every item acts */}
                <motion.div style={{ opacity: cueOpacity }}
                  className="relative z-20 mx-4 hidden items-center gap-7 border-y border-[#f2ead9]/12 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#f2ead9]/60 sm:mx-8 sm:flex">
                  <button type="button" onClick={() => goRoom(ROOMS[5])}
                    className="flex items-center gap-2 uppercase transition hover:text-[#b8bb26]">
                    <span className="pulse-dot-amber inline-block h-1.5 w-1.5 rounded-full bg-[#b8bb26]" aria-hidden /><ScrambleText text="Available for work" />
                  </button>
                  <button type="button" onClick={() => catSay("Based in India, building for anywhere with a timezone.")}
                    className="hidden uppercase transition hover:text-[#e8a33d] md:inline"><ScrambleText text="India · remote worldwide" /></button>
                  <button type="button" onClick={() => catSay("That is India time, live. The cat runs on it.")}
                    className="ml-auto text-[#e8a33d] transition hover:text-[#fe8019]"><LiveClock /></button>
                </motion.div>

                {/* hero copy: type | solar system | index rail.
                    The system has its own column; nothing overlaps. */}
                <div className="hero-copy relative z-10 grid flex-1 items-center gap-4 px-4 pb-24 pt-2 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-2 lg:pb-20">
                  <div className="min-w-0">
                  <motion.button type="button" style={{ x: kickerX, opacity: kickerOpacity }}
                    onClick={() => catSay("Software engineer, class of 2026. Cloud computing, full-stack, live products.")}
                    className="hero-badge flex w-fit items-center gap-2.5 rounded-full border border-[#e8a33d]/45 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.3em] text-[#e8a33d] sm:text-xs">
                    <span className="pulse-dot-amber inline-block h-2 w-2 rounded-full bg-[#b8bb26]" aria-hidden />
                    <ScrambleText text="Software engineer · 2026" />
                  </motion.button>

                  <motion.h1 ref={(el: HTMLHeadingElement | null) => { nameRef.current = el; if (el && !nameMounted) setNameMounted(true); }} aria-label="Gurkamalpreet Singh"
                    style={{ scale: nameScale, y: nameY, opacity: nameOpacity, skewX: nameSkew }}
                    className="hero-name pointer-events-auto mt-5 origin-left uppercase leading-[0.94]">
                    <motion.span aria-hidden style={{ x: line1X }} className="hero-name-line -my-[0.14em] block whitespace-nowrap py-[0.14em] text-[#f2ead9]">
                      {"Gurkamalpreet".split("").map((ch, i) => (
                        <span key={i} className="hero-letter-cell">
                          <span className="hero-letter-echo" aria-hidden>{ch}</span>
                          <span role="button" tabIndex={0} aria-label={`Letter ${ch} — click for a burst`}
                            className="hero-letter">{ch}</span>
                        </span>
                      ))}
                    </motion.span>
                    <motion.span aria-hidden style={{ x: line2X }} className="-my-[0.14em] mt-1 flex items-baseline gap-5 whitespace-nowrap py-[0.14em]">
                      <span className="hero-name-line text-[#f2ead9]">
                        {"Singh".split("").map((ch, i) => (
                          <span key={i} className="hero-letter-cell">
                            <span className="hero-letter-echo" aria-hidden>{ch}</span>
                            <span role="button" tabIndex={0} aria-label={`Letter ${ch} — click for a burst`}
                              className="hero-letter">{ch}</span>
                          </span>
                        ))}
                        <span className="hero-letter-cell hero-dot-cell">
                          <span role="button" tabIndex={0} aria-label="Full stop — click it" data-dot="1"
                            className="hero-letter hero-dot bg-[#fe8019]" />
                        </span>
                      </span>
                      <button type="button" onClick={() => goRoom(ROOMS[3])}
                        className="builds-shimmer hidden font-serif text-2xl font-normal normal-case italic tracking-normal text-[#e8a33d] transition hover:text-[#fe8019] sm:inline-block lg:text-3xl">
                        builds live products
                      </button>
                    </motion.span>
                  </motion.h1>

                  <motion.div style={{ y: introY, opacity: introOpacity }} className="intro-block mt-7 max-w-2xl">
                    <p className="intro-line" aria-label="I build full-stack products, cloud systems and live platforms end to end, from database to the last pixel of motion.">
                      <span aria-hidden>
                        {"I build ".split(" ").filter(Boolean).map((w, i) => (
                          <span key={i}><span className="intro-word intro-rise" style={{ animationDelay: `${i * 70}ms` }}>{w}</span>{" "}</span>
                        ))}
                        <RotatingWord />{" "}
                        <span className="intro-dash" aria-hidden>—</span>{" "}
                        {"from".split(" ").map((w) => <span key={w}><span className="intro-word intro-rise" style={{ animationDelay: "220ms" }}>{w}</span>{" "}</span>)}
                        <span className="intro-key intro-key-rust intro-rise" style={{ animationDelay: "300ms" }}>database</span>{" "}
                        {"to the last".split(" ").map((w, i) => (
                          <span key={w}><span className="intro-word intro-rise" style={{ animationDelay: `${380 + i * 70}ms` }}>{w}</span>{" "}</span>
                        ))}
                        <span className="intro-key intro-rise" style={{ animationDelay: "600ms" }}>pixel of motion.</span>
                      </span>
                    </p>
                    <p className="intro-sub" aria-hidden>
                      <span className="intro-sub-mark" />B.E. CSE · Cloud Computing ’26
                      <span className="intro-sub-sep">/</span>India <span className="intro-arrow">→</span> anywhere
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                      <motion.span style={{ x: cta1X }} className="inline-block">
                        <Magnetic>
                          <button onClick={goAbout} title="Open sesame"
                            className="cta-rust-pill group inline-flex items-center gap-2.5 rounded-full bg-[#c25e2e] px-7 py-3.5 text-sm font-bold uppercase tracking-[0.08em] text-[#f2ead9]">
                            <span className="relative z-[1]"><RollingText text="Enter the house" /></span>
                            <span className="cta-arrow-icon relative z-[1]" aria-hidden>→</span>
                          </button>
                        </Magnetic>
                      </motion.span>
                      <motion.span style={{ x: cta2X }} className="inline-block">
                        <Magnetic strength={0.45}>
                          <a href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer"
                            className="cta-outline-pill inline-block rounded-full border border-[#f2ead9]/35 px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-[#f2ead9]">
                            <ScrambleText text="GitHub" /> ↗
                          </a>
                        </Magnetic>
                      </motion.span>
                      <motion.span style={{ x: cta3X }} className="inline-block">
                        <Magnetic>
                          <button onClick={() => setTermOverlay(true)}
                            className="cta-term-dark rounded-full border border-[#f2ead9]/35 px-5 py-3 font-mono text-xs uppercase tracking-[0.08em] text-[#f2ead9]/85">
                            &gt;_ <ScrambleText text="terminal" /><span className="caret-blink ml-1">▊</span>
                          </button>
                        </Magnetic>
                      </motion.span>
                      <button type="button" onClick={startTour} title="One does not simply skip the tour"
                        className="cta-outline-pill rounded-full border border-[#e8a33d]/60 px-5 py-3 font-mono text-xs uppercase tracking-[0.1em] text-[#e8a33d]">
                        ▶ House tour
                      </button>
                    </div>
                    <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.24em] text-[#f2ead9]/55">
                      Scroll to walk in · click a lit window · “there's no place like home”
                      {!keys.includes("foyer") && (
                        <button type="button" aria-label="A small key piece by the door — collect it"
                          onClick={() => { window.dispatchEvent(new CustomEvent("gs-key", { detail: { room: "foyer" } })); catSay("Key piece one. Gotta catch 'em all — four more hiding in the house."); }}
                          className="ml-3 inline-block rotate-45 text-base text-[#e8a33d] transition hover:scale-150">⚿</button>
                      )}
                    </p>
                  </motion.div>

                  </div>

                  <motion.div className="hero-house-slot" style={{ scale: canvasScale, opacity: canvasOpacity }}>
                    <HeroCanvas onNavigate={(id) => goRoom(ROOMS.find((r) => r.id === id) ?? ROOMS[2])} />
                  </motion.div>

                </div>

                <VelocityMarquee onWord={(w) => catSay(`${w}. That is rather the point of the whole site.`)} />

                {/* world overlay: honest next-stage panel */}
                <AnimatePresence>
                  {world && (
                    <motion.div key={world.name} role="dialog" aria-modal="true" aria-label={`${world.name} room`}
                      initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }}
                      exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
                      className="absolute inset-0 z-30 flex flex-col justify-center bg-ink px-4 text-paper sm:px-8">
                      <div className="mx-auto w-full max-w-3xl">
                        <p className="font-mono text-xs uppercase tracking-[0.35em] text-amber">Room {world.index} · locked for now</p>
                        <h2 className="mt-4 text-6xl font-black uppercase tracking-tight sm:text-8xl">{world.name}</h2>
                        <p className="mt-5 max-w-lg text-lg text-paper/85">{world.note}</p>
                        <p className="mt-3 font-mono text-sm text-paper/55">
                          {world.id === 'gym' ? 'This room is being built. Do you even lift… the flagship? It is live below.' : world.id === 'arcade' ? 'This room is being built. Insert coin soon — game over is not an option.' : 'This room is being built. The cat is supervising — key pieces unlock the Lab. It will be back soon.'}
                        </p>
                        {world.name === "Gym Room" && (
                          <p className="mt-5 text-paper/85">
                            Meanwhile, the flagship is already live:{" "}
                            <a className="cta-underline font-semibold text-amber" href="https://gym-v2-five.vercel.app" target="_blank" rel="noreferrer">
                              gym management system ↗
                            </a>
                          </p>
                        )}
                        {world.name === "Lab" && (
                          <p className="mt-5 text-paper/85">
                            For now:{" "}
                            <a className="cta-underline font-semibold text-amber" href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer">
                              github.com/Gurkamxl ↗
                            </a>
                          </p>
                        )}
                        <button onClick={() => setWorld(null)} autoFocus
                          className="cta-arrow mt-10 inline-flex items-center gap-2.5 border border-paper/35 px-6 py-3 text-sm font-bold uppercase tracking-[0.08em] text-paper hover:border-amber hover:text-amber">
                          <span className="cta-arrow-icon inline-block rotate-180" aria-hidden>→</span> Back to foyer
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.section>
            </div>

            <Sections />
            <CatCompanion />

            {/* fixed paper-world header */}
            <AnimatePresence>
              {inPaper && (
                <motion.header initial={{ y: -64 }} animate={{ y: 0 }} exit={{ y: -64 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b-2 border-ink bg-paper px-4 py-3 sm:px-8">
                  <button data-egg-logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    aria-label="Back to foyer" className="flex items-baseline gap-2 text-left text-ink">
                    <span className="text-xl font-black tracking-tight">GS<span className="text-rust">.</span></span>
                    <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-ink/55 md:inline">the library</span>
                  </button>
                  <nav aria-label="Library sections" className="hidden items-center gap-7 text-sm font-medium text-ink md:flex">
                    {[["About", "about"], ["Stack", "stack"], ["Credentials", "credentials"]].map(([label, id]) => (
                      <button key={id} className="paper-nav-link"
                        onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}>
                        <RollingText text={label} />
                      </button>
                    ))}
                    <a href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer" className="paper-nav-link">GitHub ↗</a>
                  </nav>
                  {musicButton}
                </motion.header>
              )}
            </AnimatePresence>

            {/* burnt-orange wipe for the About transition */}
            <AnimatePresence>
              {wipe && (
                <motion.div aria-hidden initial={{ clipPath: "inset(100% 0 0 0)" }}
                  animate={{ clipPath: ["inset(100% 0 0 0)", "inset(0% 0 0 0)", "inset(0 0 100% 0)"] }}
                  exit={{ opacity: 0 }} transition={{ duration: 0.9, times: [0, 0.42, 1], ease: [0.76, 0, 0.24, 1] }}
                  className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-rust">
                  <span className="font-mono text-xs uppercase tracking-[0.4em] text-paper">{wipeLabel}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {phase === "hero" && <EasterEggs terminalOpen={termOverlay} />}
      <AnimatePresence>
        {termOverlay && phase === "hero" && (
          <motion.div key="term-overlay" role="dialog" aria-modal="true" aria-label="Portfolio terminal"
            initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }} transition={{ duration: 0.4, ease: EASE }}
            className="fixed inset-0 z-[85]">
            <Terminal overlay onClose={() => setTermOverlay(false)}
              onEnter={() => setTermOverlay(false)}
              onToggleMusic={toggleMusic} musicOn={musicOn} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* world-welcome shutters (once per visitor, skippable) */}
      {phase === "hero" && heroWelcome && !termOverlay && (
        <HeroWelcome onDone={() => setHeroWelcome(false)} />
      )}
      {phase === "hero" && paperWelcome && !heroWelcome && !termOverlay && (
        <WorldWelcome
          storageKey="gs-welcome-paper"
          eyebrow="the the library · story · stack · credentials"
          subtitle="to the the library — slower here, the cat approves"
          theme={{
            bg: "#e9dfc9", bgAlt: "#ded0b2", fg: "#23201b",
            muted: "rgba(35,32,27,0.62)", accent: "#6b7245",
            line: "rgba(35,32,27,0.18)",
          }}
          onDone={() => setPaperWelcome(false)}
        />
      )}
    </main>
  );
}
