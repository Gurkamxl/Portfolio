"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import gsap from "gsap";
import Terminal from "./Terminal";
import CatCompanion from "./CatCompanion";
import DotCursor from "./DotCursor";
import { setAmbientWorld, startAmbient, stopAmbient } from "./audio";
import Sections from "./Sections";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });

type Phase = "loading" | "terminal" | "hero";
const WORLDS = [
  { name: "About", index: "01", note: "The story, the photo, the route so far." },
  { name: "Projects", index: "02", note: "The gym system flagship, this portfolio, and concept builds in progress." },
  { name: "Retro", index: "03", note: "A small arcade corner. Insert coin soon." },
  { name: "Contact", index: "04", note: "Ways to reach Gurkamalpreet, beyond GitHub." },
];

export default function Experience() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [progress, setProgress] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [world, setWorld] = useState<(typeof WORLDS)[number] | null>(null);
  const [inPaper, setInPaper] = useState(false);
  const [wipe, setWipe] = useState(false);
  const [vh, setVh] = useState(900);
  const { scrollY } = useScroll();
  const worldBg = useTransform(scrollY, [vh * 0.35, vh * 1.05], ["#0b1220", "#f2ead9"]);
  const nameRef = useRef<HTMLHeadingElement>(null);

  // loading boot
  useEffect(() => {
    if (phase !== "loading") return;
    const repeat = typeof window !== "undefined" && localStorage.getItem("gs-visited") === "1";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? 250 : repeat ? 750 : 2000;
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
    const onResize = () => setVh(window.innerHeight);
    const onScroll = () => setInPaper(window.scrollY > window.innerHeight * 0.72);
    onResize(); onScroll();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("resize", onResize); window.removeEventListener("scroll", onScroll); };
  }, []);

  useEffect(() => { if (musicOn) setAmbientWorld(inPaper ? "paper" : "hero"); }, [inPaper, musicOn]);

  // deep links: /#about, /#stack, /#credentials land in the paper world
  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (!["about", "stack", "credentials"].includes(id)) return;
    setPhase("hero");
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView(), 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goAbout = useCallback(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const jump = () => document.getElementById("about")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    if (reduced) { jump(); return; }
    setWipe(true);
    setTimeout(jump, 380);
    setTimeout(() => setWipe(false), 900);
  }, []);

  const toggleMusic = useCallback(() => {
    setMusicOn((on) => {
      if (on) stopAmbient(); else startAmbient();
      return !on;
    });
  }, []);

  const enterHero = useCallback(() => setPhase("hero"), []);

  // hero name entrance with GSAP
  useEffect(() => {
    if (phase !== "hero" || !nameRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = nameRef.current.querySelectorAll(".hero-letter");
    gsap.fromTo(letters,
      { yPercent: 115, rotate: 4 },
      { yPercent: 0, rotate: 0, duration: 0.95, stagger: 0.035, ease: "power4.out", delay: 0.15 });
  }, [phase]);

  const musicButton = (
    <button
      onClick={toggleMusic}
      aria-pressed={musicOn}
      aria-label={musicOn ? "Turn music off" : "Turn music on"}
      className={`flex items-center gap-2 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] transition ${
        phase === "terminal"
          ? "border-gruv-gray/45 text-gruv-fg hover:bg-gruv-yellow hover:text-gruv-bg0h"
          : inPaper
            ? "border-ink/35 text-ink hover:border-rust hover:text-rust"
            : "border-cream/30 text-cream hover:border-amber hover:text-amber"
      }`}
    >
      <span className="flex h-3 items-end gap-[2.5px]" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`w-[3px] ${phase === "terminal" ? "bg-gruv-green" : inPaper ? "bg-rust" : "bg-amber"} ${musicOn ? "eq-bar" : ""}`}
            style={{ height: "100%", animationDelay: `${i * 0.18}s`, transform: musicOn ? undefined : "scaleY(.35)", transformOrigin: "bottom" }} />
        ))}
      </span>
      {musicOn ? "sound on" : "sound off"}
    </button>
  );

  return (
    <main>
      <DotCursor />

      <AnimatePresence mode="wait">
        {phase === "loading" && (
          <motion.section key="loading" exit={{ opacity: 0, transition: { duration: 0.45 } }}
            className="scanlines relative flex min-h-dvh flex-col items-center justify-center bg-gruv-bg0h px-6 font-mono text-gruv-fg">
            <p className="text-[11px] uppercase tracking-[0.35em] text-gruv-gray">GS-OS · booting</p>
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
            <button onClick={() => setPhase("terminal")}
              className="absolute bottom-8 border border-gruv-gray/45 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-gruv-fg transition hover:bg-gruv-yellow hover:text-gruv-bg0h">
              skip boot
            </button>
          </motion.section>
        )}

        {phase === "terminal" && (
          <motion.section key="terminal" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04, filter: "blur(6px)", transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
            className="relative h-dvh">
            <Terminal onEnter={enterHero} onToggleMusic={toggleMusic} musicOn={musicOn} />
          </motion.section>
        )}

        {phase === "hero" && (
          <motion.div key="hero" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.7 } }}
            style={{ backgroundColor: worldBg }} className="relative">
          <section aria-label="Introduction"
            className="grain gridlines relative flex min-h-dvh flex-col overflow-hidden text-cream">
            <HeroCanvas />
            {/* corner index marks */}
            <span aria-hidden className="absolute left-4 top-24 z-[6] hidden font-mono sm:block text-[10px] tracking-[0.25em] text-muted/70">N 30.7° — E 76.7°</span>
            <span aria-hidden className="absolute bottom-6 left-4 z-[6] hidden font-mono text-[10px] tracking-[0.25em] text-muted/70 sm:block">VOL. 01 — 2026</span>
            <span aria-hidden className="absolute right-5 top-1/2 z-[6] hidden -translate-y-1/2 rotate-90 font-mono text-[10px] tracking-[0.4em] text-muted/60 lg:block">PORTFOLIO</span>

            {/* nav shell */}
            <header className="relative z-20 flex items-center justify-between px-4 py-5 sm:px-8">
              <button onClick={() => setWorld(null)} aria-label="Gurkamalpreet Singh — home"
                className="flex items-baseline gap-2 text-left">
                <span className="text-xl font-black tracking-tight">GS<span className="text-amber">.</span></span>
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-muted md:inline">Gurkamalpreet Singh</span>
              </button>
              <nav aria-label="Portfolio worlds" className="hidden items-center gap-7 text-sm font-medium md:flex">
                {WORLDS.map((w) => (
                  <button key={w.name} data-index={w.index}
                    onClick={() => (w.name === "About" ? goAbout() : setWorld(w))} className="nav-link">
                    {w.name}
                  </button>
                ))}
                <a href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer" className="nav-link" data-index="↗">GitHub</a>
              </nav>
              <div className="flex items-center gap-3">
                {musicButton}
              </div>
            </header>
            {/* mobile nav row */}
            <nav aria-label="Portfolio worlds" className="relative z-20 flex gap-5 overflow-x-auto px-4 pb-2 text-sm font-medium md:hidden">
              {WORLDS.map((w) => (
                <button key={w.name} onClick={() => (w.name === "About" ? goAbout() : setWorld(w))} className="shrink-0 text-cream/85">{w.name}</button>
              ))}
              <a href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer" className="shrink-0 text-cream/85">GitHub ↗</a>
            </nav>

            {/* hero copy */}
            <div className="relative z-10 flex flex-1 flex-col justify-center px-4 pb-44 pt-6 sm:px-8 sm:pb-28">
              <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6 }}
                className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.3em] text-amber sm:text-xs">
                <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-phos" aria-hidden />
                Available for work &amp; freelance
              </motion.p>

              <h1 ref={nameRef} className="mt-5 font-black uppercase leading-[0.92] tracking-[-0.02em]">
                <span className="block overflow-hidden whitespace-nowrap text-[8.9vw] sm:text-[9vw] lg:text-[8.1rem]">
                  {"Gurkamalpreet".split("").map((ch, i) => (
                    <span key={i} className="hero-letter inline-block">{ch}</span>
                  ))}
                </span>
                <span className="block overflow-hidden">
                  <span className="hero-letter inline-block font-serif text-[13.5vw] font-normal normal-case italic tracking-normal text-amber sm:text-[10.5vw] lg:text-[9rem]">
                    Singh
                  </span>
                  <span className="hero-letter ml-4 hidden align-top font-mono text-xs font-normal normal-case tracking-[0.25em] text-muted sm:inline-block lg:ml-8">
                    ( software<br />engineer )
                  </span>
                </span>
              </h1>

              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.65 }}
                className="mt-7 max-w-xl">
                <p className="text-base leading-relaxed text-cream/85 sm:text-lg">
                  I build full-stack and cloud products end to end — from database
                  to the last pixel of motion. B.E. CSE, Cloud Computing, 2026. Based in India,
                  building for anywhere.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                  <button onClick={() => setWorld(WORLDS[1])}
                    className="cta-arrow group inline-flex items-center gap-2.5 bg-amber px-6 py-3 text-sm font-bold uppercase tracking-[0.08em] text-navy hover:bg-cream">
                    View projects
                    <span className="cta-arrow-icon" aria-hidden>→</span>
                  </button>
                  <a href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer"
                    className="cta-underline text-sm font-semibold uppercase tracking-[0.08em] text-cream">
                    GitHub ↗
                  </a>
                  <button onClick={() => setPhase("terminal")}
                    className="cta-term border border-cream/30 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-cream/85">
                    &gt;_ terminal<span className="caret-blink ml-1">▊</span>
                  </button>
                </div>
              </motion.div>

              <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.15, duration: 0.7 }}
                className="mt-12 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-4 border-t border-cream/15 pt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted sm:grid-cols-4">
                <div><dt className="text-amber">Role</dt><dd className="mt-1 normal-case tracking-normal text-cream/85">Software Engineer</dd></div>
                <div><dt className="text-amber">Degree</dt><dd className="mt-1 normal-case tracking-normal text-cream/85">B.E. CSE · Cloud, 2026</dd></div>
                <div><dt className="text-amber">Base</dt><dd className="mt-1 normal-case tracking-normal text-cream/85">India · remote</dd></div>
                <div><dt className="text-amber">Flagship</dt><dd className="mt-1 normal-case tracking-normal text-cream/85">Gym platform, live</dd></div>
              </motion.dl>
            </div>

            <button onClick={goAbout} aria-label="Scroll to About"
              className="absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.3em] text-muted transition hover:text-amber sm:flex">
              scroll
              <span aria-hidden className="scroll-cue text-amber">↓</span>
            </button>

            {/* world overlay: honest next-stage panel */}
            <AnimatePresence>
              {world && (
                <motion.div key={world.name} role="dialog" aria-modal="true" aria-label={`${world.name} world`}
                  initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }}
                  exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
                  className="absolute inset-0 z-30 flex flex-col justify-center bg-[#0e1729] px-4 sm:px-8">
                  <div className="mx-auto w-full max-w-3xl">
                    <p className="font-mono text-xs uppercase tracking-[0.35em] text-amber">World {world.index}</p>
                    <h2 className="mt-4 text-6xl font-black uppercase tracking-tight sm:text-8xl">{world.name}</h2>
                    <p className="mt-5 max-w-lg text-lg text-cream/85">{world.note}</p>
                    <p className="mt-3 font-mono text-sm text-muted">
                      This world opens in the next build stage. The cat is supervising construction.
                    </p>
                    {world.name === "Projects" && (
                      <p className="mt-5 text-cream/85">
                        Meanwhile, the flagship is already live:{" "}
                        <a className="cta-underline font-semibold text-amber" href="https://gym-v2-five.vercel.app" target="_blank" rel="noreferrer">
                          gym management system ↗
                        </a>
                      </p>
                    )}
                    {world.name === "Contact" && (
                      <p className="mt-5 text-cream/85">
                        For now:{" "}
                        <a className="cta-underline font-semibold text-amber" href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer">
                          github.com/Gurkamxl ↗
                        </a>
                      </p>
                    )}
                    <button onClick={() => setWorld(null)} autoFocus
                      className="cta-arrow mt-10 inline-flex items-center gap-2.5 border border-cream/35 px-6 py-3 text-sm font-bold uppercase tracking-[0.08em] text-cream hover:border-amber hover:text-amber">
                      <span className="cta-arrow-icon inline-block rotate-180" aria-hidden>→</span> Back to hero
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <Sections />
          <CatCompanion paper={inPaper} />

          {/* fixed paper-world header */}
          <AnimatePresence>
            {inPaper && (
              <motion.header initial={{ y: -64 }} animate={{ y: 0 }} exit={{ y: -64 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b-2 border-ink bg-paper px-4 py-3 sm:px-8">
                <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  aria-label="Back to hero" className="flex items-baseline gap-2 text-left text-ink">
                  <span className="text-xl font-black tracking-tight">GS<span className="text-rust">.</span></span>
                  <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-ink/55 md:inline">paper world</span>
                </button>
                <nav aria-label="Paper world sections" className="hidden items-center gap-7 text-sm font-medium text-ink md:flex">
                  {[["About", "about"], ["Stack", "stack"], ["Credentials", "credentials"]].map(([label, id]) => (
                    <button key={id} className="paper-nav-link"
                      onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}>
                      {label}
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
                <span className="font-mono text-xs uppercase tracking-[0.4em] text-paper">01 — about</span>
              </motion.div>
            )}
          </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
