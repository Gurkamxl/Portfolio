"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useAnimationFrame, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import gsap from "gsap";
import Lenis from "lenis";
import Terminal from "./Terminal";
import WorldWelcome from "./WorldWelcome";
import EasterEggs from "./EasterEggs";
import CatCompanion from "./CatCompanion";
import DotCursor from "./DotCursor";
import { disableKeyBlips, setAmbientWorld, startAmbient, stopAmbient } from "./audio";
import Sections from "./Sections";
import { LiveClock, RollingText, ScrambleText } from "./effects";
import type { NodeTarget } from "./HeroCanvas";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });

type Phase = "loading" | "terminal" | "hero";
const WORLDS = [
  { name: "About", index: "01", note: "The story, the stack, the route so far." },
  { name: "Projects", index: "02", note: "The gym system flagship, this portfolio, and concept builds in progress." },
  { name: "Retro", index: "03", note: "A small arcade corner. Insert coin soon." },
  { name: "Contact", index: "04", note: "Ways to reach Gurkamalpreet, beyond GitHub." },
];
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
function VelocityMarquee() {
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
    <div aria-hidden
      onMouseEnter={() => { hovering.current = true; }}
      onMouseLeave={() => { hovering.current = false; }}
      className="absolute inset-x-0 bottom-0 z-[8] overflow-hidden border-t-2 border-ink bg-ink py-2.5 text-paper">
      <div ref={track} className="flex w-max whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.3em] will-change-transform">
        {[0, 1].map((n) => (
          <span key={n} className="flex">
            {words.map((w) => (
              <span key={w} className="mx-6 flex items-center gap-6">{w}<span className="text-rust">✦</span></span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Experience() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [progress, setProgress] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [world, setWorld] = useState<(typeof WORLDS)[number] | null>(null);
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
  const heroProgress = useTransform(scrollY, [0, vh * 1.25], [0, 1]);
  const hp = useSpring(heroProgress, { stiffness: 90, damping: 26, mass: 0.4 });
  const line1X = useTransform(hp, [0, 1], ["0vw", "-16vw"]);
  const line2X = useTransform(hp, [0, 1], ["0vw", "13vw"]);
  const nameScale = useTransform(hp, [0, 1], [1, 0.88]);
  const nameY = useTransform(hp, [0, 1], [0, -70]);
  const nameOpacity = useTransform(hp, [0.72, 1], [1, 0.15]);
  const kickerX = useTransform(hp, [0, 0.55], [0, -140]);
  const kickerOpacity = useTransform(hp, [0.25, 0.55], [1, 0]);
  const introY = useTransform(hp, [0, 0.7], [0, 110]);
  const introOpacity = useTransform(hp, [0.3, 0.68], [1, 0]);
  const cta1X = useTransform(hp, [0, 0.7], [0, -90]);
  const cta2X = useTransform(hp, [0, 0.7], [0, 70]);
  const cta3X = useTransform(hp, [0, 0.7], [0, 150]);
  const metaY = useTransform(hp, [0, 0.8], [0, 150]);
  const metaOpacity = useTransform(hp, [0.35, 0.75], [1, 0]);
  const canvasScale = useTransform(hp, [0, 1], [1.12, 0.78]);
  const canvasRotate = useTransform(hp, [0, 1], [-3, 6]);
  const canvasX = useTransform(hp, [0, 1], ["6vw", "-7vw"]);
  const canvasOpacity = useTransform(hp, [0.55, 1], [1, 0.55]);
  const ghostX = useTransform(hp, [0, 1], ["4vw", "-22vw"]);
  const badgeRotate = useTransform(hp, [0, 1], [0, 220]);
  const cueOpacity = useTransform(hp, [0, 0.18], [1, 0]);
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
    const total = reduced ? 150 : repeat ? 450 : 1100;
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
    const onScroll = () => setInPaper(window.scrollY > window.innerHeight * 1.62);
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

  // deep links: /#about, /#stack, /#credentials land in the paper world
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
  const goAbout = useCallback(() => goTo("about", "01 — about"), [goTo]);

  /* clicking a planet on the 3D machine travels to that world */
  const onNodeNavigate = useCallback((t: NodeTarget) => {
    if (t === "github") {
      window.open("https://github.com/Gurkamxl", "_blank", "noopener,noreferrer");
      return;
    }
    const labels = { about: "01 — about", stack: "02 — the stack", credentials: "03 — credentials" } as const;
    goTo(t, labels[t]);
  }, [goTo]);

  const toggleMusic = useCallback(() => {
    setMusicOn((on) => {
      if (on) { stopAmbient(); disableKeyBlips(); } else startAmbient();
      return !on;
    });
  }, []);

  const enterHero = useCallback(() => setPhase("hero"), []);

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

  // hero name entrance with GSAP
  useEffect(() => {
    if (phase !== "hero" || !nameRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = nameRef.current.querySelectorAll(".hero-letter");
    gsap.fromTo(letters,
      { yPercent: 115, rotate: 4 },
      { yPercent: 0, rotate: 0, duration: 0.95, stagger: 0.035, ease: "power4.out", delay: 0.15 });
    /* letters jump when the pointer brushes them */
    const cleanups: (() => void)[] = [];
    letters.forEach((letter) => {
      const el = letter as HTMLElement;
      const onEnter = () => {
        gsap.to(el, {
          y: -14 - Math.random() * 10,
          rotate: (Math.random() - 0.5) * 14,
          color: "#c25e2e",
          duration: 0.22, ease: "power2.out",
          onComplete: () => {
            gsap.to(el, { y: 0, rotate: 0, color: "inherit", duration: 0.7, ease: "elastic.out(1, 0.45)" });
          },
        });
      };
      el.addEventListener("mouseenter", onEnter);
      cleanups.push(() => el.removeEventListener("mouseenter", onEnter));
    });
    return () => cleanups.forEach((fn) => fn());
  }, [phase]);

  const musicButton = (
    <motion.button
      whileTap={{ scale: 0.94 }}
      onClick={toggleMusic}
      aria-pressed={musicOn}
      aria-label={musicOn ? "Turn music off" : "Turn music on"}
      className={`flex items-center gap-2 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] transition ${
        phase === "terminal"
          ? "border-gruv-gray/45 text-gruv-fg hover:bg-gruv-yellow hover:text-gruv-bg0h"
          : "border-ink/35 text-ink hover:border-rust hover:text-rust"
      }`}
    >
      <span className="flex h-3 items-end gap-[2.5px]" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`w-[3px] ${phase === "terminal" ? "bg-gruv-green" : "bg-rust"} ${musicOn ? "eq-bar" : ""}`}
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
            <p className="mt-3 text-sm text-gruv-gray">software engineer — loading worlds…</p>
            <div className="mt-10 w-full max-w-sm">
              <div className="flex justify-between text-xs text-gruv-gray">
                <span>{progress < 40 ? "terminal" : progress < 75 ? "hero" : "cat"}</span>
                <span>{progress}%</span>
              </div>
              <div className="mt-2 h-[3px] w-full bg-gruv-gray/25" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full bg-gruv-green transition-[width] duration-100" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <button onClick={() => setTermOverlay(true)}
              className="absolute bottom-8 border border-gruv-gray/45 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-gruv-fg transition hover:bg-gruv-yellow hover:text-gruv-bg0h">
              skip boot
            </button>
          </motion.section>
        )}

        {phase === "terminal" && (
          <motion.section key="terminal" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04, filter: "blur(6px)", transition: { duration: 0.65, ease: EASE } }}
            className="relative h-dvh">
            <Terminal onEnter={enterHero} onToggleMusic={toggleMusic} musicOn={musicOn} />
          </motion.section>
        )}

        {phase === "hero" && (
          <motion.div key="hero" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.7 } }}
            className="relative bg-paper text-ink">

            {/* pinned hero: 220vh of scroll, everything scrubs */}
            <div className="relative h-[210dvh] sm:h-[225dvh]">
              <section aria-label="Introduction"
                className="grain gridlines-ink sticky top-0 flex h-dvh flex-col overflow-hidden bg-paper">
                {/* 3D layer: scales, rotates, drifts on scroll */}
                <motion.div className="absolute inset-0 z-[3]"
                  style={{ scale: canvasScale, rotate: canvasRotate, x: canvasX, opacity: canvasOpacity }}>
                  <HeroCanvas onNavigate={onNodeNavigate} />
                </motion.div>
                {/* ghost outline word drifting the other way */}
                <motion.span aria-hidden style={{ x: ghostX }}
                  className="ghost-word pointer-events-none absolute top-[16%] left-0 z-[1] whitespace-nowrap text-[24vw] font-black uppercase leading-none tracking-tight">
                  Engineer
                </motion.span>
                <span aria-hidden className="absolute left-4 top-24 z-[6] hidden font-mono text-[10px] tracking-[0.25em] text-ink/45 sm:block">N 30.7° — E 76.7°</span>
                <span aria-hidden className="absolute bottom-24 left-4 z-[6] hidden font-mono text-[10px] tracking-[0.25em] text-ink/45 sm:block">VOL. 01 — 2026</span>

                {/* nav shell */}
                <header className="relative z-20 flex items-center justify-between px-4 py-5 sm:px-8">
                  <button data-egg-logo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Gurkamalpreet Singh — home"
                    className="flex items-baseline gap-2 text-left">
                    <span className="text-xl font-black tracking-tight">GS<span className="text-rust">.</span></span>
                    <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-ink/55 md:inline">Gurkamalpreet Singh</span>
                  </button>
                  <nav aria-label="Portfolio worlds" className="hidden items-center gap-7 text-sm font-medium md:flex">
                    {WORLDS.map((w) => (
                      <button key={w.name} data-index={w.index}
                        onClick={() => (w.name === "About" ? goAbout() : setWorld(w))} className="nav-link-ink">
                        <RollingText text={w.name} />
                      </button>
                    ))}
                    <a href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer" className="nav-link-ink" data-index="↗"><RollingText text="GitHub" /></a>
                  </nav>
                  <div className="flex items-center gap-3">{musicButton}</div>
                </header>
                <nav aria-label="Portfolio worlds" className="relative z-20 flex gap-5 overflow-x-auto px-4 pb-2 text-sm font-medium md:hidden">
                  {WORLDS.map((w) => (
                    <button key={w.name} onClick={() => (w.name === "About" ? goAbout() : setWorld(w))} className="shrink-0 text-ink/85">{w.name}</button>
                  ))}
                  <a href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer" className="shrink-0 text-ink/85">GitHub ↗</a>
                </nav>

                {/* hero copy */}
                <div className="hero-copy relative z-10 flex flex-1 flex-col justify-center px-4 pb-40 pt-4 sm:px-8 sm:pb-32">
                  <motion.p style={{ x: kickerX, opacity: kickerOpacity }}
                    className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.3em] text-rust sm:text-xs">
                    <span className="pulse-dot-olive inline-block h-2 w-2 rounded-full bg-olive" aria-hidden />
                    <ScrambleText text="Available for work & freelance" />
                  </motion.p>

                  <motion.h1 ref={nameRef} style={{ scale: nameScale, y: nameY, opacity: nameOpacity, skewX: nameSkew }}
                    className="mt-5 origin-left font-black uppercase leading-[0.92] tracking-[-0.02em]">
                    <motion.span style={{ x: line1X }} className="block overflow-hidden whitespace-nowrap text-[8.9vw] sm:text-[9vw] lg:text-[8.1rem]">
                      {"Gurkamalpreet".split("").map((ch, i) => (
                        <span key={i} className="hero-letter inline-block">{ch}</span>
                      ))}
                    </motion.span>
                    <motion.span style={{ x: line2X }} className="block overflow-hidden">
                      <span className="hero-letter inline-block font-serif text-[13.5vw] font-normal normal-case italic tracking-normal text-rust sm:text-[10.5vw] lg:text-[9rem]">
                        Singh
                      </span>
                      <span className="hero-letter ml-4 hidden align-top font-mono text-xs font-normal normal-case tracking-[0.25em] text-ink/55 sm:inline-block lg:ml-8">
                        ( software<br />engineer )
                      </span>
                    </motion.span>
                  </motion.h1>

                  <motion.div style={{ y: introY, opacity: introOpacity }} className="mt-7 max-w-xl">
                    <p className="text-base leading-relaxed text-ink/80 sm:text-lg">
                      I build full-stack and cloud products end to end — from database
                      to the last pixel of motion. B.E. CSE, Cloud Computing, 2026. Based in India,
                      building for anywhere.
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                      <motion.span style={{ x: cta1X }} className="inline-block">
                        <Magnetic>
                          <button onClick={() => setWorld(WORLDS[1])}
                            className="cta-fill group inline-flex items-center gap-2.5 bg-ink px-6 py-3 text-sm font-bold uppercase tracking-[0.08em] text-paper">
                            <span className="relative z-[1]"><RollingText text="View projects" /></span>
                            <span className="cta-arrow-icon relative z-[1]" aria-hidden>→</span>
                          </button>
                        </Magnetic>
                      </motion.span>
                      <motion.span style={{ x: cta2X }} className="inline-block">
                        <Magnetic strength={0.45}>
                          <a href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer"
                            className="cta-underline-rust inline-block text-sm font-semibold uppercase tracking-[0.08em] text-ink">
                            <ScrambleText text="GitHub" /> ↗
                          </a>
                        </Magnetic>
                      </motion.span>
                      <motion.span style={{ x: cta3X }} className="inline-block">
                        <Magnetic>
                          <button onClick={() => setTermOverlay(true)}
                            className="cta-term-gruv border border-ink/35 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-ink/85">
                            &gt;_ <ScrambleText text="terminal" /><span className="caret-blink ml-1">▊</span>
                          </button>
                        </Magnetic>
                      </motion.span>
                    </div>
                  </motion.div>

                  <motion.dl style={{ y: metaY, opacity: metaOpacity }}
                    className="mt-12 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-4 border-t border-ink/20 pt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink/55 sm:grid-cols-4">
                    <div><dt className="text-rust">Role</dt><dd className="mt-1 normal-case tracking-normal text-ink/85">Software Engineer</dd></div>
                    <div><dt className="text-rust">Degree</dt><dd className="mt-1 normal-case tracking-normal text-ink/85">B.E. CSE · Cloud, 2026</dd></div>
                    <div><dt className="text-rust">Base</dt><dd className="mt-1 normal-case tracking-normal text-ink/85">India · remote</dd><dd className="mt-0.5 normal-case tracking-normal text-olive"><LiveClock /></dd></div>
                    <div><dt className="text-rust">Flagship</dt><dd className="mt-1 normal-case tracking-normal text-ink/85">Gym platform, live</dd></div>
                  </motion.dl>
                </div>

                {/* machine legend: same planets, plain clickable chips */}
                <motion.div style={{ opacity: cueOpacity }}
                  className="absolute bottom-16 right-[21.5rem] z-[15] hidden flex-col items-end gap-2 lg:flex">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/55">
                    drag the machine · tap a planet
                  </p>
                  <div className="flex gap-2">
                    {([
                      ["about", "About", "bg-rust"],
                      ["stack", "Stack", "bg-olive"],
                      ["credentials", "Credentials", "bg-amber"],
                      ["github", "GitHub", "bg-ink"],
                    ] as [NodeTarget, string, string][]).map(([id, label, dot]) => (
                      <button key={id} onClick={() => onNodeNavigate(id)}
                        className="chip-pop flex items-center gap-2 border border-ink/30 bg-paper px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink">
                        <span aria-hidden className={`h-2 w-2 rounded-full ${dot}`} />
                        {label}
                      </button>
                    ))}
                  </div>
                </motion.div>

                {/* rotating scroll badge */}
                <motion.svg aria-hidden viewBox="0 0 100 100" style={{ rotate: badgeRotate, opacity: cueOpacity }}
                  className="absolute bottom-36 right-8 z-[6] hidden h-24 w-24 lg:block">
                  <defs><path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
                  <text className="fill-ink/60 font-mono text-[10.5px] uppercase" letterSpacing="3.5">
                    <textPath href="#badge-circle">scroll · explore · scroll · explore ·</textPath>
                  </text>
                  <text x="50" y="56" textAnchor="middle" className="fill-rust text-[16px]">↓</text>
                </motion.svg>

                <motion.button onClick={goAbout} aria-label="Scroll to About" style={{ opacity: cueOpacity }}
                  className="absolute bottom-[4.7rem] left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.3em] text-ink/55 transition hover:text-rust sm:flex">
                  scroll
                  <span aria-hidden className="scroll-cue text-rust">↓</span>
                </motion.button>

                <VelocityMarquee />

                {/* world overlay: honest next-stage panel */}
                <AnimatePresence>
                  {world && (
                    <motion.div key={world.name} role="dialog" aria-modal="true" aria-label={`${world.name} world`}
                      initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }}
                      exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
                      className="absolute inset-0 z-30 flex flex-col justify-center bg-ink px-4 text-paper sm:px-8">
                      <div className="mx-auto w-full max-w-3xl">
                        <p className="font-mono text-xs uppercase tracking-[0.35em] text-amber">World {world.index}</p>
                        <h2 className="mt-4 text-6xl font-black uppercase tracking-tight sm:text-8xl">{world.name}</h2>
                        <p className="mt-5 max-w-lg text-lg text-paper/85">{world.note}</p>
                        <p className="mt-3 font-mono text-sm text-paper/55">
                          This world opens in the next build stage. The cat is supervising construction.
                        </p>
                        {world.name === "Projects" && (
                          <p className="mt-5 text-paper/85">
                            Meanwhile, the flagship is already live:{" "}
                            <a className="cta-underline font-semibold text-amber" href="https://gym-v2-five.vercel.app" target="_blank" rel="noreferrer">
                              gym management system ↗
                            </a>
                          </p>
                        )}
                        {world.name === "Contact" && (
                          <p className="mt-5 text-paper/85">
                            For now:{" "}
                            <a className="cta-underline font-semibold text-amber" href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer">
                              github.com/Gurkamxl ↗
                            </a>
                          </p>
                        )}
                        <button onClick={() => setWorld(null)} autoFocus
                          className="cta-arrow mt-10 inline-flex items-center gap-2.5 border border-paper/35 px-6 py-3 text-sm font-bold uppercase tracking-[0.08em] text-paper hover:border-amber hover:text-amber">
                          <span className="cta-arrow-icon inline-block rotate-180" aria-hidden>→</span> Back to hero
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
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
                    aria-label="Back to hero" className="flex items-baseline gap-2 text-left text-ink">
                    <span className="text-xl font-black tracking-tight">GS<span className="text-rust">.</span></span>
                    <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-ink/55 md:inline">paper world</span>
                  </button>
                  <nav aria-label="Paper world sections" className="hidden items-center gap-7 text-sm font-medium text-ink md:flex">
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
        <WorldWelcome
          storageKey="gs-welcome-hero"
          eyebrow="the 3d world · drag the machine"
          subtitle="to the orbit machine — Gurkamalpreet Singh, software engineer"
          theme={{
            bg: "#f2ead9", bgAlt: "#e9dfc9", fg: "#23201b",
            muted: "rgba(35,32,27,0.62)", accent: "#c25e2e",
            line: "rgba(35,32,27,0.16)",
          }}
          onDone={() => setHeroWelcome(false)}
        />
      )}
      {phase === "hero" && paperWelcome && !heroWelcome && !termOverlay && (
        <WorldWelcome
          storageKey="gs-welcome-paper"
          eyebrow="the paper world · story · stack · credentials"
          subtitle="to the paper world — slower here, the cat approves"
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
