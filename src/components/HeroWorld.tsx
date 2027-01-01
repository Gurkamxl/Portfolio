"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import "./hero-fix.css";
import SentenceSection from "./SentenceSection";
const PaperWorld = dynamic(() => import("./PaperWorld"), { ssr: false });
const RetroWorld = dynamic(() => import("./RetroWorld"), { ssr: false });
const EngineerMachine = dynamic(() => import("./EngineerMachine"), { ssr: false });
type MachineNode = "interface" | "api" | "database" | "cloud";
const NODES: { id: MachineNode; label: string; line: string }[] = [
  { id: "interface", label: "Interface", line: "Interface — the terminal you typed in. Motion with a job, every button answers." },
  { id: "api", label: "API core", line: "API core — Node routes, auth and business rules. The machine room." },
  { id: "database", label: "Database", line: "Database — Postgres via Supabase. Tables in, exact answers out." },
  { id: "cloud", label: "Cloud", line: "Cloud — deployed on Vercel, live worldwide. B.E. CSE, cloud computing." },
];
const GITHUB = "https://github.com/Gurkamxl";
const GYM = "https://gym-v2-five.vercel.app";
const INTRO = ["frontend · full-stack · cloud · DevOps", "full-stack · cloud · interfaces with motion", "I build live products, end to end", "one flagship live, more on the way"];
const CAT = ["GS-01 instrument, calibrated. I guard world two.", "Move your cursor. The blueprint is underneath.", "The gym system is live. Open the demo link.", "I'll be back. — me, every section.", "Plus Ultra. Scroll when ready.", "First rule: tell everyone about this portfolio."];
const NAV = ["About", "Stack", "Projects", "Retro", "Contact"] as const;
const NAV_NO: Record<string,string> = { About:"#03", Stack:"#04", Projects:"#05", Retro:"#06", Contact:"#07" };
const SECTIONS = [
  { no:"01", label:"Hero", id:"hero" }, { no:"02", label:"Sentence", id:"h-next" },
  { no:"03", label:"About", id:"about" }, { no:"04", label:"Stack", id:"stack" },
  { no:"05", label:"Projects", id:"projects" }, { no:"06", label:"Retro", id:"retro" },
  { no:"07", label:"Contact", id:"contact" }] as const;
const STACK = ["TypeScript", "React", "Next.js", "Cloud", "Three.js", "Node"];
const WORK = [
  { n:"01", t:"Gym system", st:"live", ghost:"GYM", cmd:"open gym-system --live", desc:"a real product, live — members, payments, bookings, the lot.", cat:"That's the flagship. It is live, go poke it." },
  { n:"02", t:"Concept builds", st:"in progress", ghost:"CONCEPT", cmd:"ls ~/concepts", desc:"honest concept builds, labelled as concepts — proof of range, not fake clients.", cat:"Concepts, labelled honestly. No fake clients here." },
  { n:"03", t:"Retro arcade", st:"playable", ghost:"RETRO", cmd:"cd ~/world-03", desc:"world three: six playable cabinets — maze, snake, bricks, memory, blocks, pong. Insert coin.", cat:"World three. Pixel instruments there. It suits me." },
  { n:"04", t:"This portfolio", st:"you are here", ghost:"GS", cmd:"pwd", desc:"three worlds — a terminal you typed in, this hero, paper, projects and a retro arcade. The site is the proof.", cat:"You are standing in the portfolio. Meta, I know." },
] as const;

function HeroClock({ suffix = " IST" }: { suffix?: string }) {
  const [now, setNow] = useState("");
  useEffect(() => {
    const f = () => setNow(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date()));
    f(); const i = setInterval(f, 1000); return () => clearInterval(i);
  }, []);
  return <>{now}{suffix}</>;
}

function Rolling({ text }: { text: string }) {
  return <span className="roll"><span className="h-sr">{text}</span><span className="roll-in" aria-hidden>{text.split("").map((c, i) => <span key={i} className="roll-c" style={{ transitionDelay: `${i * 22}ms` }}><i>{c === " " ? "\u00a0" : c}</i><i>{c === " " ? "\u00a0" : c}</i></span>)}</span></span>;
}

export default function HeroWorld({ onBack }: { onBack: () => void }) {
  const [welcome, setWelcome] = useState(true); /* covered from first paint — effect lifts it if already seen */
  const [lifting, setLifting] = useState(false);
  const [intro, setIntro] = useState(0);
  const [introFade, setIntroFade] = useState(false);
  const [catIdx, setCatIdx] = useState(0);
  const [orbitPulse, setOrbitPulse] = useState(0);
  const [node, setNode] = useState<MachineNode>("api");
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [music, setMusic] = useState(false);
  const [toast, setToast] = useState("");
  const [spin, setSpin] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const [keysOpen, setKeysOpen] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [activeSec, setActiveSec] = useState(0);
  /* minimal index: tiny edge handle, expands on hover/focus/tap,
     auto-hides while scrolling so sections stay full-screen */
  const [railOpen, setRailOpen] = useState(false);
  const [railScrolling, setRailScrolling] = useState(false);
  const railTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const railOpenedAt = useRef(0);
  useEffect(() => { const f = () => { setRailScrolling(true); setRailOpen(false);
      if (railTimer.current) clearTimeout(railTimer.current);
      railTimer.current = setTimeout(() => setRailScrolling(false), 900); };
    addEventListener("scroll", f, { passive: true });
    return () => { removeEventListener("scroll", f); if (railTimer.current) clearTimeout(railTimer.current); }; }, []);
  /* music pill travel phase: on return it fades out at the bottom and
     reappears in the bar, instead of sliding up over the panel/cat */
  const [musicPhase, setMusicPhase] = useState<"hero" | "escaping" | "travelled" | "returning" | "landing">("hero");
  const [landingPos, setLandingPos] = useState<"hero" | "escaping">("hero");
  const musicPhaseRef = useRef(musicPhase);
  const musicTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const setPhase = useCallback((p: typeof musicPhase) => { musicPhaseRef.current = p; setMusicPhase(p); }, []);
  useEffect(() => () => { if (musicTimer.current) clearTimeout(musicTimer.current); }, []);
  const [catSay, setCatSay] = useState("");
  const found = useRef(new Set<string>());
  const konamiAt = useRef(0);
  const catSayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode; oscs: OscillatorNode[] } | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const reduced = useRef(false);
  const welcomeTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sayHover = useRef(false);

  useEffect(() => { document.body.style.overflow = "auto"; return () => { document.body.style.overflow = ""; }; }, []);
  useEffect(() => { let target = ""; try { target = sessionStorage.getItem("gs-target") || ""; sessionStorage.removeItem("gs-target"); } catch {}
    if (target) { const t = setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "auto" }), 350);
      const t2 = setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "auto" }), 1400);
      return () => { clearTimeout(t); clearTimeout(t2); }; } }, []);
  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(reduced.current);
    const force = new URLSearchParams(location.search).has("welcome");
    let seen = false, viaEnter = ""; try { seen = localStorage.getItem("gs-welcome-hero") === "1";
      viaEnter = sessionStorage.getItem("gs-hero-welcome") || ""; } catch {}
    /* flag is cleared only when the welcome finishes/skips (below), so a
       remount or double effect can never consume it and lose the welcome */
    /* normal Enter from terminal always shows Engineer welcome;
       recruiter skip (viaEnter==="0") bypasses it */
    if (reduced.current || viaEnter === "0" || (seen && !force && viaEnter !== "1")) { setWelcome(false); return; }
    if (!reduced.current && (force || !seen || viaEnter === "1")) {
      setWelcome(true);
      welcomeTimers.current = [
        setTimeout(() => setLifting(true), 1500),
        setTimeout(() => { setWelcome(false); try { localStorage.setItem("gs-welcome-hero", "1"); sessionStorage.removeItem("gs-hero-welcome"); } catch {} }, 2150),
      ];
      return () => welcomeTimers.current.forEach(clearTimeout);
    }
  }, []);
  const skipWelcome = useCallback(() => { welcomeTimers.current.forEach(clearTimeout); setLifting(true);
    try { localStorage.setItem("gs-welcome-hero", "1"); sessionStorage.removeItem("gs-hero-welcome"); } catch {}
    welcomeTimers.current = [setTimeout(() => { setWelcome(false); setLifting(false); }, 520)]; }, []);
  useEffect(() => { if (!welcome) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter") skipWelcome(); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key); }, [welcome, skipWelcome]);

  /* sequential fades: old line fully out before the next appears,
     so rotating text never ghosts over itself */
  useEffect(() => { if (reducedMotion) return; let t: ReturnType<typeof setTimeout>;
    const i = setInterval(() => { if (document.hidden || scrollY > innerHeight) return; setIntroFade(true);
      t = setTimeout(() => { setIntro(v => (v + 1) % INTRO.length); setIntroFade(false); }, 260); }, 3000);
    return () => { clearInterval(i); clearTimeout(t); }; }, [reducedMotion]);
  /* GS-01 speaks on its own too, pausing while hovered/focused so a line can be read */
  useEffect(() => { if (reducedMotion) return;
    const i = setInterval(() => { if (!sayHover.current && !document.hidden && scrollY <= innerHeight) setCatIdx(v => (v + 1) % CAT.length); }, 7000);
    return () => clearInterval(i); }, [reducedMotion]);

  /* kinetic variable-font name: proximity swell, rAF lerp, mount-safe */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, px = -9999, py = -9999, lastMove = Date.now(), lastT = performance.now();
    let centres: { x: number; y: number }[] = [];
    let letters: HTMLElement[] = [];
    const measure = () => { const el = nameRef.current; if (!el) return;
      letters = [...el.querySelectorAll<HTMLElement>(".h-letter")];
      centres = letters.map(L => {
        const r = L.getBoundingClientRect();
        return { x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY }; }); };
    measure(); addEventListener("resize", measure);
    const settle = setTimeout(measure, 600);
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; lastMove = Date.now(); };
    addEventListener("pointermove", move, { passive: true });
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now(), dt = Math.min(.05, Math.max(1/240, (now-lastT)/1000)); lastT = now;
      const alpha = 1 - Math.exp(-11 * dt);
      if (scrollY > innerHeight * .95 || document.hidden) return;
      if (!letters.length) return;
      const idle = Date.now() - lastMove > 1200, t = Date.now() / 1000;
      letters.forEach((L, i) => {
        const c = centres[i]; if (!c) return;
        const d = Math.hypot(px - c.x, py - (c.y - scrollY));
        let k = Math.max(0, 1 - d / 340); k = k * k * (3 - 2 * k);
        if (idle) k = Math.max(k, Math.max(0, Math.sin(t * 2.6 - i * .5)) ** 3 * .12);
        const cur = Number(L.dataset.k || 0), next = cur + (k - cur) * alpha;
        if (Math.abs(next - cur) < .004) return;
        L.dataset.k = String(next);
        L.style.fontVariationSettings = `"wght" ${700 + Math.round(next * 8) * 25}, "wdth" ${100 + Math.round(next * 4) * 7}`;
        L.style.transform = `translateY(${(-8 * next).toFixed(1)}px) scale(${(1 + next * .05).toFixed(3)},${(1 + next * .08).toFixed(3)})`;
        L.style.color = next > .03 ? `rgb(${Math.round(242 - 10*next)},${Math.round(232 - 69*next)},${Math.round(213 - 152*next)})` : "";
      });
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(settle); removeEventListener("resize", measure); removeEventListener("pointermove", move); };
  }, []);

  /* scroll parallax on hero copy */
  useEffect(() => {
    let raf = 0;
    const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const y = scrollY, el = heroRef.current; if (!el) return;
      setScrolled(y > innerHeight * .2);
      setPastHero(y > innerHeight * .72);
      const desired = y > innerHeight * .72 ? "travelled" : y > innerHeight * .2 ? "escaping" : "hero";
      const phase = musicPhaseRef.current;
      if (reduced.current) { if (phase !== desired) setPhase(desired); }
      else if (desired === "travelled") {
        if (phase !== "travelled") { if (musicTimer.current) clearTimeout(musicTimer.current); setPhase("travelled"); }
      } else if (phase === "travelled") {
        setPhase("returning");
        if (musicTimer.current) clearTimeout(musicTimer.current);
        musicTimer.current = setTimeout(() => {
          const pos = scrollY > innerHeight * .2 ? "escaping" : "hero";
          setLandingPos(pos); setPhase("landing");
          musicTimer.current = setTimeout(() => setPhase(
            scrollY > innerHeight * .72 ? "travelled" : scrollY > innerHeight * .2 ? "escaping" : "hero"), 70);
        }, 360);
      } else if (phase !== "returning" && phase !== "landing" && phase !== desired) setPhase(desired);
      /* parallax vars only while the hero is near: writing them through
         the sentence invalidated the whole hero subtree every tick */
      if (y < innerHeight * 1.05) {
        el.style.setProperty("--sy", String(Math.min(y, innerHeight)));
        /* one wheel tick must visibly misplace everything: full scatter by 62% of a screen */
        el.style.setProperty("--sp", (Math.min(1, y / Math.max(1, innerHeight))).toFixed(3));
      }
      /* progress written straight to the DOM: setState here re-rendered the
         whole hero tree on every scroll tick through the sentence */
      const max = document.documentElement.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.round(Math.min(1, y / max) * 100) : 0;
      const pel = progressRef.current;
      if (pel && pel.textContent !== pct + "%") pel.textContent = pct + "%";
    }); };
    f(); addEventListener("scroll", f, { passive: true }); addEventListener("resize", f);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", f); removeEventListener("resize", f); };
  }, []);

  /* keyboard driving (Bruno nod): the hero answers keys like the terminal did */
  useEffect(() => {
    const seq = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      konamiAt.current = e.key === seq[konamiAt.current] ? konamiAt.current + 1 : (e.key === seq[0] ? 1 : 0); const at = konamiAt.current;
      if (at === seq.length) { konamiAt.current = 0; dispatchEvent(new Event("gs-pulse")); achieve("konami", "old-school code");
        say("Plus Ultra. You found the old code."); return; }
      if (welcome) return;
      if (e.key === "Escape") { setKeysOpen(false); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const digit = ["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7","Numpad1","Numpad2","Numpad3","Numpad4","Numpad5","Numpad6","Numpad7"].indexOf(e.code) % 7;
      if (k === "?") { setKeysOpen(v => !v); achieve("keys", "keyboard driver"); }
      else if (digit >= 0 || ["1","2","3","4","5","6","7"].includes(k)) { e.preventDefault(); jumpSec(digit >= 0 ? digit : Number(k) - 1); }
      else if (scrollY > innerHeight * 1.6) return; /* other hero keys only in hero — never hijack paper/retro games */
      else if (k === "g") window.open(GITHUB, "_blank", "noopener,noreferrer");
      else if (k === "w") jumpSec(4);
      else if (k === "t") { stopMusic(); onBack(); }
      else if (k === "m") toggleMusic();
      else if (k === "c" || e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const dir = e.key === "ArrowLeft" ? -1 : 1;
        setNode(prev => { const n = NODES[(NODES.findIndex(x => x.id === prev) + dir + NODES.length) % NODES.length];
          say(n.line); return n.id; });
        setOrbitPulse(v => v + 1); achieve("machine", "ran the machine"); }
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  });


  /* underside reveal: cursor uncovers the blueprint layer beneath the
     dark surface — soft circular mask with smooth lag */
  useEffect(() => {
    const el = heroRef.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, tx = -600, ty = -600, x = -600, y = -600, on = false, lastT = performance.now();
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top; on = true; };
    const leave = (e: PointerEvent) => { if (e.pointerType === "mouse") on = false; };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    const tick = () => { raf = requestAnimationFrame(tick);
      const now = performance.now(), dt = Math.min(.05, Math.max(1/240, (now-lastT)/1000)); lastT = now;
      if (document.hidden || scrollY > innerHeight * 1.05) return;
      const a = 1 - Math.exp(-13 * dt); x += (tx - x) * a; y += (ty - y) * a;
      if (Math.abs(tx - x) < .15 && Math.abs(ty - y) < .15 && el.dataset.rv === (on ? "1" : "0")) return;
      el.dataset.rv = on ? "1" : "0";
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
      el.style.setProperty("--nx", (x / Math.max(1, el.clientWidth) - .5).toFixed(3));
      el.style.setProperty("--ny", (y / Math.max(1, el.clientHeight) - .5).toFixed(3));
      el.style.setProperty("--reveal", on ? "1" : "0"); };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  /* small transparent liquid ripple pointer ~70px */
  const rippleRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return;
    const cv = rippleRef.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let raf = 0, last = 0, lastX = -999, lastY = -999, lastDraw = performance.now();
    const rings: { x: number; y: number; r: number; a: number }[] = [];
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
    size(); addEventListener("resize", size);
    const move = (e: PointerEvent) => { document.documentElement.style.setProperty("--ex", String((e.clientX/innerWidth-.5)*11));
      document.documentElement.style.setProperty("--ey", String((e.clientY/innerHeight-.5)*8));
      const n = performance.now(); if (n - last < 28) return; last = n;
      if (scrollY < innerHeight) {
        const steps = lastX < -100 ? 1 : Math.min(4, Math.max(1, Math.round(Math.hypot(e.clientX-lastX, e.clientY-lastY) / 46)));
        for (let i = 1; i <= steps; i++) rings.push({ x: lastX + (e.clientX-lastX)*i/steps, y: lastY + (e.clientY-lastY)*i/steps, r: 3, a: .34 });
        lastX = e.clientX; lastY = e.clientY;
        if (rings.length > 14) rings.splice(0, rings.length - 14); if (!raf) raf = requestAnimationFrame(draw); } };
    addEventListener("pointermove", move, { passive: true });
    const draw = () => { raf = rings.length ? requestAnimationFrame(draw) : 0;
      const now = performance.now(), dt = Math.min(.05, Math.max(1/240, (now-lastDraw)/1000)); lastDraw = now;
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = rings.length - 1; i >= 0; i--) { const g = rings[i]; g.r += 126 * dt; g.a *= Math.exp(-7.2 * dt);
        if (g.r > 40 || g.a < .01) { rings.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(242,232,213,${g.a})`; ctx.lineWidth = 1.6; ctx.stroke(); } };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move); };
  }, []);

  const dotRef = useRef<HTMLDivElement>(null); const ringRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) return;
    let x = innerWidth/2, y = innerHeight/2, rx = x, ry = y, raf = 0, hov = false, down = false, lastT = performance.now();
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY;
      hov = !!(e.target as HTMLElement).closest?.("a,button,.h-letter");
      if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); } };
    const dn = () => { down = true; }; const up = () => { down = false; };
    const loop = () => { const now = performance.now(), dt = Math.min(.05, Math.max(1/240, (now-lastT)/1000)); lastT = now;
      const a = 1 - Math.exp(-22 * dt); rx += (x-rx)*a; ry += (y-ry)*a;
      raf = Math.hypot(x-rx, y-ry) > .25 ? requestAnimationFrame(loop) : 0;
      if (dotRef.current) { dotRef.current.style.opacity = "1";
        dotRef.current.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${down?.7:hov?1.8:1})`; }
      if (ringRef.current) { ringRef.current.style.opacity = "1";
        ringRef.current.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%) scale(${down?.75:hov?1.35:1})`; } };
    const hide = () => { if (dotRef.current) dotRef.current.style.opacity = "0"; if (ringRef.current) ringRef.current.style.opacity = "0"; };
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", dn); addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", hide); addEventListener("blur", hide);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("pointerdown", dn); removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", hide); removeEventListener("blur", hide); };
  }, []);

  const stopMusic = useCallback(() => { const a = audioRef.current; audioRef.current = null; setMusic(false);
    if (!a) return;
    try { a.gain.gain.cancelScheduledValues(a.ctx.currentTime);
      a.gain.gain.setValueAtTime(a.gain.gain.value, a.ctx.currentTime);
      a.gain.gain.linearRampToValueAtTime(0, a.ctx.currentTime + .08); } catch {}
    setTimeout(() => { a.oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} });
      try { a.gain.disconnect(); } catch {} void a.ctx.close().catch(() => {}); }, 110); }, []);
  const toggleMusic = () => {
    if (music) { stopMusic(); return; }
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const gain = ctx.createGain(); gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(.04, ctx.currentTime + 1.4); gain.connect(ctx.destination);
      const oscs = [130.81, 196, 261.63, 329.63].map((f, i) => { const o = ctx.createOscillator(); o.type = i < 2 ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = i * 3 - 4; o.connect(gain); o.start(); return o; });
      audioRef.current = { ctx, gain, oscs }; setMusic(true);
    } catch {}
  };
  useEffect(() => { const v = () => { if (document.hidden) stopMusic(); };
    document.addEventListener("visibilitychange", v);
    return () => document.removeEventListener("visibilitychange", v); }, [stopMusic]);
  useEffect(() => () => { const a = audioRef.current; audioRef.current = null;
    a?.oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} });
    if (a) { try { a.gain.disconnect(); } catch {} void a.ctx.close().catch(() => {}); }
    if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const magnet = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`; };
  const unmagnet = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.transform = "";
    /* drop mouse focus so hover/focus colour cannot stick after leaving;
       keyboard focus (:focus-visible) is left alone */
    if (document.activeElement === e.currentTarget && !e.currentTarget.matches(":focus-visible")) e.currentTarget.blur(); };
  const showToast = (t: string) => { setToast(t); if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3000); };
  const achieve = (id: string, label: string) => { if (found.current.has(id)) return; found.current.add(id);
    showToast(`achievement unlocked · ${label}  (${found.current.size}/5)`); };
  const say = (line: string) => { setCatSay(line); if (catSayTimer.current) clearTimeout(catSayTimer.current);
    catSayTimer.current = setTimeout(() => setCatSay(""), 4200); };
  const previewWork = (i: number | null) => { setPreview(i); if (i !== null) { say(WORK[i].cat); achieve("index", "read the index"); } };
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced.current ? "auto" : "smooth" });
  const jumpSec = useCallback((i: number) => {
    const s = SECTIONS[i]; setActiveSec(i);
    /* Index jumps land on SETTLED states, instantly: smooth-scrolling
       across pinned scrub sections froze mid-transition (half-risen
       stack sheet / division doors) and #05 landed on the division
       instead of the first settled project card. */
    const goY = (y: number) => scrollTo({ top: Math.max(0, y), behavior: "auto" });
    if (i === 0) { goY(0); return; }
    const el = document.getElementById(s.id); if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY;
    const range = Math.max(0, el.offsetHeight - innerHeight);
    if (innerWidth < 1024 && s.id === "about") { goY(top); return; }
    if (innerWidth < 1024 && s.id === "stack") { goY(top); return; }
    if (s.id === "h-next") { goY(top + range * .96); return; }        // final lockup
    if (s.id === "about") { const tr = document.querySelector(".ab-trans") as HTMLElement | null;
      if (tr) { const tt = tr.getBoundingClientRect().top + scrollY;
        goY(tt + Math.max(0, tr.offsetHeight - innerHeight) * .985); return; } }
    if (s.id === "stack") { goY(top + range * .92); return; }          // bench settled, drawers open
    if (s.id === "projects") { goY(top + (1.15 + .62 * .58) * innerHeight); return; } // past division, card 01 settled
    goY(top);
  }, []);
  /* active section + pause infinite animations in off-screen sections
     (same look, no wasted paint) */
  useEffect(() => {
    let io: IntersectionObserver | null = null; let tries = 0; let raf = 0;
    /* Active = last section whose start has crossed 45% of the
       viewport, recomputed on every scroll frame. The old narrow
       IntersectionObserver band lagged on manual scroll, and About
       read as 02 through its whole arrival because .ab-trans sits
       before #about in the DOM — so About's start is the transition. */
    let tops: number[] = [];
    const measureTops = () => { tops = SECTIONS.map(s => {
      const el = s.id === "about"
        ? document.querySelector(".ab-trans") as HTMLElement | null
        : document.getElementById(s.id);
      return el ? el.getBoundingClientRect().top + scrollY : Infinity; }); };
    const compute = () => { raf = 0;
      if (!tops.length) measureTops();
      const line = scrollY + innerHeight * .45; let cur = 0;
      tops.forEach((t, i) => { if (t <= line) cur = i; });
      setActiveSec(prev => prev === cur ? prev : cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(compute); };
    const setup = () => {
      const els = SECTIONS.map(s => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
      if (els.length < SECTIONS.length && tries++ < 20) { setTimeout(setup, 400); return; }
      io = new IntersectionObserver(es => es.forEach(e => {
        e.target.classList.toggle("perf-off", !e.isIntersecting);
      }), { rootMargin: "-4% 0px -4% 0px", threshold: 0 });
      els.forEach(el => io!.observe(el));
      measureTops(); compute();
    };
    setup();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", () => { measureTops(); onScroll(); });
    return () => { io?.disconnect(); removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  const navGo = (n: string) => { const idx = SECTIONS.findIndex(x => x.label === n); if (idx >= 0) jumpSec(idx); };
  const name = (s: string, off: number) => s.split("").map((c, i) => <span key={i} aria-hidden className="h-letter" onClick={() => {
    dispatchEvent(new Event("gs-pulse")); achieve("name", "poked the name");
    showToast("“Believe in the me that believes in you.”"); }}>{c}</span>);

  return (
    <div className="heroworld">
      <canvas ref={rippleRef} className="ripplecv" aria-hidden />
      <div ref={dotRef} className="h-cursor-dot" aria-hidden />
      <div ref={ringRef} className="h-cursor-ring" aria-hidden />
      {toast && <div className="h-toast" role="status">{toast}</div>}
      {welcome && (
        <div className={`h-welcome ${lifting ? "lifting" : ""}`} onClick={skipWelcome} role="button" tabIndex={0} aria-label="Welcome to world two, the engineer. Activate or press Enter to skip."
          onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); skipWelcome(); } }}>
          {[0,1,2,3,4,5,6,7].map(i => <div key={i} className={`h-slat ${i % 2 ? "alt" : ""}`} style={{ top: `${i * 12.5}%`, ["--i" as string]: i }} />)}
          <div className="h-welcome-text">
            <div className="h-welcome-corners" aria-hidden><span>● REC</span><span>AF · GS</span><span>WORLD 02 / 03</span><span>#01–#07</span></div><p className="h-welcome-kicker">WORLD 02 / 03 — THE ENGINEER</p>
            <h2 aria-label="Welcome.">Welcome<span aria-hidden>.</span></h2>
            <p className="h-welcome-sub">the engineer, in person — sections #01 to #07</p>
            <p className="h-welcome-skip">Recruiter route: click or press Enter to skip straight in</p>
          </div>
        </div>
      )}

      <header className={`h-top ${scrolled || pastHero ? "capsule" : ""} ${pastHero ? "gone" : ""}`} aria-hidden={pastHero} inert={pastHero}>
        <button className="h-logo" title="GS — home" aria-label="GS — back to the top"
          onClick={e => { setSpin(s => s + 360); e.currentTarget.blur();
            scrollTo({ top: 0, behavior: reduced.current ? "auto" : "smooth" }); }}>
          <span style={{ transform: `rotate(${spin}deg)` }}>GS<i>.</i></span>
        </button>
        <nav className="h-nav" aria-label="sections">
          {NAV.map((n) => <button key={n} onClick={e => { navGo(n); e.currentTarget.blur(); }}><sup>{NAV_NO[n]}</sup><Rolling text={n} /></button>)}
        </nav>
        <div className="h-topright">
          <span className="h-clock" title="India time"><HeroClock /></span>
        </div>
      </header>
      {/* music escapes the top bar: rides down to a floating pill for the rest of the page */}
      <button className={`h-music h-music-float ${musicPhase === "escaping" || (musicPhase === "landing" && landingPos === "escaping") ? "escaping" : ""} ${musicPhase === "travelled" || musicPhase === "returning" ? "travelled" : ""} ${musicPhase === "returning" ? "returning" : ""} ${musicPhase === "landing" ? "landing" : ""}`} aria-pressed={music}
        aria-label={music ? "music on — turn off" : "music off — turn on"} onClick={toggleMusic}>
        <span className="h-music-note" aria-hidden>♪</span>{music ? "music on" : "music off"}
        <span className="h-music-bars" aria-hidden><i /><i /><i /></span>
      </button>

      <nav className={`sec-rail ${railOpen ? "open" : ""} ${railScrolling ? "scrolling" : ""}`}
        aria-label="Section index — jump to any section"
        onPointerEnter={e => { if (e.pointerType === "mouse") { railOpenedAt.current = Date.now(); setRailOpen(true); } }} onPointerLeave={e => { if (e.pointerType === "mouse") setRailOpen(false); }}
        onFocus={() => { railOpenedAt.current = Date.now(); setRailOpen(true); }}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setRailOpen(false); }}>
        <button type="button" className="sec-rail-handle" aria-expanded={railOpen}
          aria-label={`Section index, currently #${SECTIONS[activeSec].no} ${SECTIONS[activeSec].label}. ${railOpen ? "Close" : "Open"} index`}
          title="Index — sections #01–#07 (keys 1–7)"
          onClick={() => { if (!railOpen) { railOpenedAt.current = Date.now(); setRailOpen(true); } else if (Date.now() - railOpenedAt.current > 700) setRailOpen(false); }}>
          <span className="sec-rail-dots" aria-hidden>{SECTIONS.map((s, i) => <i key={s.id} className={activeSec === i ? "on" : ""} />)}</span>
          <sup aria-hidden>{SECTIONS[activeSec].no}</sup>
        </button>
        <div className="sec-rail-panel" aria-hidden={!railOpen}>
          {SECTIONS.map((s, i) => (
            <button key={s.id} type="button" className={activeSec === i ? "on" : ""} tabIndex={railOpen ? 0 : -1}
              aria-current={activeSec === i || undefined}
              aria-label={`#${s.no} ${s.label} — jump to section`}
              title={`#${s.no} ${s.label} (key ${i + 1})`}
              onClick={e => { setRailOpen(false); jumpSec(i); e.currentTarget.blur(); }}>
              <sup aria-hidden>{s.no}</sup><span>{s.label}</span><i aria-hidden />
            </button>))}
          <span className="sec-rail-p" aria-hidden ref={progressRef}>0%</span>
        </div>
      </nav>
      <main>
        <section className="rc-hero" id="hero" ref={heroRef} aria-label="Introduction">
          <div className="rc-depth" aria-hidden>
            <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
              <g className="rc-depth-lines">
                <path d="M120 720 L420 560 L700 620 L980 420 L1240 480"/>
                <path d="M240 180 L560 300 L860 220 L1180 330 L1380 240"/>
                <path d="M420 560 L560 300 M700 620 L860 220 M980 420 L1180 330"/>
                <path d="M120 720 L240 180 M1240 480 L1380 240"/>
              </g>
              <g className="rc-depth-nodes">
                {[[120,720],[420,560],[700,620],[980,420],[1240,480],[240,180],[560,300],[860,220],[1180,330],[1380,240]].map(([cx,cy],i)=>(
                  <circle key={i} cx={cx} cy={cy} r={i%3?4:7}/>))}
              </g>
              <g className="rc-depth-labels">
                <text x="428" y="548">api</text><text x="988" y="408">cloud</text>
                <text x="248" y="168">interface</text><text x="1250" y="468">live</text>
              </g>
            </svg>
          </div>
          <div className="rc-under" aria-hidden>
            <span className="rc-under-tag" style={{ left: "6%", top: "16%" }}>// underside · blueprint layer</span>
            <span className="rc-under-tag" style={{ right: "7%", top: "22%" }}>GS-01 · calibrated, watching politely</span>
            <span className="rc-under-tag" style={{ left: "9%", bottom: "18%" }}>database → interface → live</span>
            <span className="rc-under-tag" style={{ right: "10%", bottom: "14%" }}>nothing decorative without a job</span>
            <span className="rc-under-doodle d-code" style={{ left: "42%", top: "21%" }}>{"const ship = () => live;"}</span>
            <span className="rc-under-doodle d-secret" style={{ left: "30%", bottom: "7%" }}>“Plus Ultra.”</span>
            <span className="rc-under-doodle d-gs" style={{ right: "38%", top: "64%" }}>GS</span>
            <span className="rc-under-doodle d-star" style={{ left: "52%", top: "30%" }}>✳</span>
            <span className="rc-under-doodle d-star" style={{ left: "16%", top: "52%" }}>✳</span>
            <span className="rc-under-arch" style={{ left: "4%", bottom: "9%" }}><b>database</b><i>→</i><b>api</b><i>→</i><b>interface</b><i>→</i><b>live</b></span>
            <span className="rc-under-code" style={{ right: "3%", top: "38%" }}>{"async function ship() {"}<br />{"  "}<b>await</b>{" build(); "}<b>await</b>{" test();"}</span>
            <span className="rc-under-code" style={{ left: "56%", bottom: "24%" }}>{"// no fake clients."}<br />{"// concepts labelled "}<em>concept</em>{"."}</span>
            <span className="rc-under-tag" style={{ right: "6%", top: "84%" }}>secret: press ? — keyboard drives this site</span>
            <span className="rc-under-code" style={{ left: "44%", top: "58%" }}>{"POST /api/bookings → 201"}<br />{"db · row locked · owner notified"}</span>
            <span className="rc-under-tag" style={{ left: "58%", top: "12%" }}>deploy · vercel · ready ✓</span>
            <span className="rc-under-tag" style={{ right: "14%", bottom: "30%" }}>request → api → database → live</span>
            <span className="rc-under-paws" aria-hidden><i>🐾</i><i>🐾</i><i>🐾</i></span>
          </div>
          <div className="rc-field" aria-hidden>
            <span style={{ left: "4%", top: "24%" }}>✳</span><span style={{ left: "47%", top: "15%" }}>{"{ }"}</span>
            <span style={{ right: "5%", top: "30%" }}>200 OK</span><span style={{ left: "52%", bottom: "20%" }}>→ live</span>
            <span style={{ right: "42%", bottom: "12%" }}>✳</span>
          </div>
          <motion.div className="rc-strip" initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .65, ease: [0.2, 0.9, 0.25, 1] }} aria-label="Status and shortcuts">
            <button type="button" className="rc-strip-live" onClick={e => { e.currentTarget.blur(); jumpSec(6); }}
              aria-label="Available for work — jump to contact">
              <span className="rc-dot" aria-hidden />Available for work<em>Punjab, India · remote worldwide</em>
            </button>
            <button type="button" className="rc-strip-clock" aria-label="India time — copy email address"
              onClick={e => { e.currentTarget.blur();
                navigator.clipboard?.writeText("gurkamal556880@gmail.com").catch(() => {});
                showToast("email copied · gurkamal556880@gmail.com"); }}><HeroClock suffix=" IST ⧉" /></button>
            <span className="rc-strip-keys" aria-label="Section shortcuts">
              {([["03 About", 2], ["04 Stack", 3], ["05 Projects", 4]] as const).map(([label, i]) => (
                <button key={label} type="button" onClick={e => { e.currentTarget.blur(); jumpSec(i); }}>{label}</button>))}
            </span>
            <button type="button" className="rc-strip-quote" aria-label="Next quote"
              onClick={e => { e.currentTarget.blur(); setQuoteIdx(v => (v + 1) % CAT.length); }}>
              “{CAT[quoteIdx].replace(/^GS-01[^.]*\. /, "")}” ↻
            </button>
            <button type="button" className="rc-strip-help" aria-label="Keyboard shortcuts"
              onClick={e => { e.currentTarget.blur(); setKeysOpen(true); }}>press ?</button>
          </motion.div>
          <div className="rc-grid">
            <motion.div className="rc-left" initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease: [0.2, 0.9, 0.25, 1] }}>
              <p className="rc-status"><span className="rc-dot" aria-hidden />World 02 — the engineer
                <em>drag the machine · click its nodes</em></p>
              <p className="rc-hello">Hello, I&rsquo;m</p>
              <h1 className="rc-name" ref={nameRef} aria-label="Gurkamalpreet Singh">
                <span className="rc-line">{name("GURKAMALPREET", 0)}</span>
                <span className="rc-line rc-outline">{name("SINGH", 13)}<em className="h-letter" aria-hidden>.</em></span>
              </h1>
              <p className="rc-role">Fresher Software Engineer <span>—</span> <b>Frontend &amp; Full-Stack, with a Cloud Computing focus</b></p>
              <p className="rc-role-sub" aria-live="polite">{INTRO[(intro+1)%INTRO.length]}</p>
              <p className="rc-bio">B.E. CSE (Cloud Computing), Chandigarh University, 2026. I built a live gym management system and this portfolio. Open to junior frontend, full-stack, cloud, or DevOps roles.</p>
              <div className="rc-ctas">
                <motion.a whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: .97 }} transition={{ type: "spring", stiffness: 320, damping: 20 }} className="rc-btn rc-primary" href={GYM} target="_blank" rel="noreferrer"
                  onClick={e => e.currentTarget.blur()}>Open the live gym system <span aria-hidden>↗</span></motion.a>
                <a className="rc-btn rc-ghost" href="/Gurkamalpreet-Singh-Resume.pdf" target="_blank" rel="noreferrer"
                  onPointerMove={magnet} onPointerLeave={unmagnet} onPointerCancel={unmagnet}
                  onBlur={e => { e.currentTarget.style.transform = ""; }}
                  onClick={e => { e.currentTarget.blur(); e.currentTarget.style.transform = ""; }}>Download resume <span aria-hidden>↓</span></a>
                <button className="rc-btn rc-ghost" onPointerMove={magnet} onPointerLeave={unmagnet} onPointerCancel={unmagnet} onBlur={e => { e.currentTarget.style.transform = ""; }}
                  onClick={e => { e.currentTarget.blur(); e.currentTarget.style.transform = ""; jumpSec(6); }}>Contact me</button>
                <span className="rc-quiet">
                  <button type="button" onClick={e => { e.currentTarget.blur(); jumpSec(4); }}>See all projects <span aria-hidden>↓</span></button>
                  <a href={GITHUB} target="_blank" rel="noreferrer" onClick={e => e.currentTarget.blur()}>GitHub <span aria-hidden>↗</span></a>
                </span>
              </div>
            </motion.div>

            <motion.div className="rc-stage" initial={{ opacity: 0, scale: .96, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .9, delay: .15, ease: [0.2, 0.9, 0.25, 1] }}>
              <div className="rc-machine" role="img"
                aria-label="The Engineer's Machine: interface terminal, API core, database and cloud, connected by light. Drag to rotate, click a node."
                onPointerEnter={() => { sayHover.current = true; }}
                onPointerLeave={() => { sayHover.current = false; }}>
                <EngineerMachine active={node} pulse={orbitPulse}
                  onSelect={n => { setNode(n); setOrbitPulse(v => v + 1);
                    say(NODES.find(x => x.id === n)?.line ?? ""); achieve("machine", "ran the machine"); }} />
              </div>
              <div className="rc-nodechips" role="group" aria-label="Machine nodes">
                {NODES.map(n => (
                  <motion.button key={n.id} type="button" data-node={n.id}
                    className={`rc-nodechip${node === n.id ? " on" : ""}`}
                    aria-pressed={node === n.id}
                    whileHover={{ y: -3 }} whileTap={{ scale: .95 }}
                    transition={{ type: "spring", stiffness: 380, damping: 22 }}
                    onPointerEnter={() => { setNode(n.id); say(n.line); }}
                    onFocus={() => { setNode(n.id); say(n.line); }}
                    onClick={e => { e.currentTarget.blur(); setNode(n.id); setOrbitPulse(v => v + 1);
                      say(n.line); achieve("machine", "ran the machine"); }}>
                    <i aria-hidden />{n.label}
                  </motion.button>))}
              </div>
              <p className="rc-say" key={catSay || catIdx} aria-live="polite">
                <span aria-hidden>GS-01</span>{catSay || CAT[catIdx]}
              </p>
              <p className="rc-draghint" aria-hidden>drag to rotate · click a node · hover for the blueprint</p>
            </motion.div>
          </div>

          <button className="rc-scrollcue" onClick={e => { e.currentTarget.blur(); jumpSec(1); }}
            aria-label="Scroll to the sentence">scroll<i aria-hidden /></button>
          <motion.dl className="rc-proof rc-proof-slim" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: .6, ease: "easeOut" }} aria-label="Proof">
            <div><dt>Gym system</dt><dd>flagship · live product</dd></div>
            <div><dt>11 builds</dt><dd>2 live · 9 labelled concepts</dd></div>
            <div><dt>B.E. CSE 2026</dt><dd>cloud computing · open to roles</dd></div>
          </motion.dl>
        </section>


        <SentenceSection />
        <PaperWorld />
        <RetroWorld onBack={() => { stopMusic(); onBack(); }} />
      </main>

      {keysOpen && (
        <div className="h-overlay" role="dialog" aria-modal="true" aria-label="keyboard shortcuts" onClick={() => setKeysOpen(false)}>
          <div className="h-keys" onClick={e => e.stopPropagation()}>
            <p className="h-next-kicker">KEYBOARD — DRIVE IT</p>
            {[["1 – 7","jump to any section #01–#07"],["w","view work"],["g","github"],["t","back to terminal world"],["m","music on / off"],["c","poke the cat"],["? / esc","this list / close"]].map(([k,v]) => (
              <p key={k}><kbd>{k}</kbd><span>{v}</span></p>))}
            <p className="h-keys-foot">there is also an old code. ↑↑↓↓… you know the rest.</p>
            <button className="h-btn" autoFocus onClick={() => setKeysOpen(false)}><Rolling text="Close" /><span>✕</span></button>
          </div>
        </div>
      )}
    </div>
  );
}
