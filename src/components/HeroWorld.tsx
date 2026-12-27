"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });
const PaperWorld = dynamic(() => import("./PaperWorld"), { ssr: false });
const RetroWorld = dynamic(() => import("./RetroWorld"), { ssr: false });
const GITHUB = "https://github.com/Gurkamxl";
const GYM = "https://gym-v2-five.vercel.app";
const INTRO = ["I build live products, end to end", "full-stack · cloud · interfaces with motion", "one flagship live, more on the way", "currently building in public"];
const CAT = ["Welcome to world two. Mind the name — it moves.", "Hover the letters. They like attention.", "The gym system is live. Open the demo link.", "I'll be back. — me, every section.", "Plus Ultra. Scroll when ready.", "First rule: tell everyone about this portfolio."];
const NAV = ["About", "Projects", "Retro", "Contact"] as const;
const STACK = ["TypeScript", "React", "Next.js", "Cloud", "Three.js", "Node"];
const WORK = [
  { n:"01", t:"Gym system", st:"live", ghost:"GYM", cmd:"open gym-system --live", desc:"a real product, running for real gyms — members, payments, bookings, the lot.", cat:"That's the flagship. It is live, go poke it." },
  { n:"02", t:"Concept builds", st:"in progress", ghost:"CONCEPT", cmd:"ls ~/concepts", desc:"honest concept builds, labelled as concepts — proof of range, not fake clients.", cat:"Concepts, labelled honestly. No fake clients here." },
  { n:"03", t:"Retro arcade", st:"playable", ghost:"RETRO", cmd:"cd ~/world-03", desc:"world three: four playable cabinets — maze, snake, bricks, memory. Insert coin.", cat:"World three. I am pixel there. It suits me." },
  { n:"04", t:"This portfolio", st:"you are here", ghost:"GS", cmd:"pwd", desc:"three worlds — a terminal you typed in, this hero, paper, projects and a retro arcade. The site is the proof.", cat:"You are standing in the portfolio. Meta, I know." },
] as const;
const CHUNKS = ["I build products","that work in the real world —","database to interface,","motion included,","nothing decorative without a job."];
const SENTENCE = CHUNKS.join(" ").split(" ");
const RUST = new Set(["real","database","interface,","motion","job."]);
const GLYPHS = ["$_","GS","✳","↗","{ }","●",">_","⌘"];
const PHRASES = [
  { t: "PRODUCTS THAT WORK", ink: "#221006", accent: "#f7ead2" },
  { t: "IN THE REAL WORLD —", ink: "#f2e8d5", accent: "#e8a33d" },
  { t: "DATABASE → INTERFACE,", ink: "#241a10", accent: "#c2542a" },
  { t: "MOTION INCLUDED,", ink: "#f2e8d5", accent: "#e8a33d" },
  { t: "NOTHING DECORATIVE WITHOUT A JOB.", ink: "#2a1602", accent: "#fff3da" },
] as const;

const PawObj = ({ c = "#f7ead2" }: { c?: string }) => (
  <svg viewBox="0 0 60 54"><ellipse cx="30" cy="38" rx="13" ry="10" fill={c}/><circle cx="10" cy="24" r="6" fill={c}/><circle cx="22" cy="14" r="6" fill={c}/><circle cx="38" cy="14" r="6" fill={c}/><circle cx="50" cy="24" r="6" fill={c}/></svg>);
const SparkObj = ({ c = "#e8a33d" }: { c?: string }) => (
  <svg viewBox="0 0 100 100"><path d="M50 0 L60 40 L100 50 L60 60 L50 100 L40 60 L0 50 L40 40 Z" fill={c}/><path d="M50 18 L55 45 L82 50 L55 55 L50 82 L45 55 L18 50 L45 45 Z" fill="rgba(255,255,255,.35)"/></svg>);
const CursorObj = ({ c = "#f2e8d5" }: { c?: string }) => (
  <svg viewBox="0 0 80 100"><path d="M8 4 L72 52 L44 58 L58 92 L40 100 L26 66 L8 84 Z" fill={c} stroke="#171310" strokeWidth="4" strokeLinejoin="round"/></svg>);
const TermObj = () => (
  <svg viewBox="0 0 140 104"><rect x="4" y="4" width="132" height="96" rx="12" fill="#1d1712" stroke="#e8a33d" strokeWidth="4"/><circle cx="22" cy="20" r="5" fill="#c2542a"/><circle cx="40" cy="20" r="5" fill="#e8a33d"/><circle cx="58" cy="20" r="5" fill="#8ec07c"/><path d="M20 46 L40 58 L20 70" fill="none" stroke="#f2e8d5" strokeWidth="6" strokeLinecap="round"/><rect x="48" y="64" width="34" height="7" rx="3" fill="#e8a33d"/></svg>);
const DbObj = ({ c = "#c2542a" }: { c?: string }) => (
  <svg viewBox="0 0 110 120"><ellipse cx="55" cy="18" rx="46" ry="15" fill={c}/><path d="M9 18 V58 a46 15 0 0 0 92 0 V18" fill={c} opacity=".82"/><path d="M9 58 V98 a46 15 0 0 0 92 0 V58" fill={c} opacity=".62"/><ellipse cx="55" cy="18" rx="30" ry="9" fill="rgba(255,255,255,.35)"/></svg>);
const CatObj = ({ c = "#f2e8d5" }: { c?: string }) => (
  <svg viewBox="0 0 120 104"><path d="M22 38 L14 8 L44 24 M98 38 L106 8 L76 24" fill="none" stroke={c} strokeWidth="7" strokeLinejoin="round"/><ellipse cx="60" cy="58" rx="42" ry="36" fill="none" stroke={c} strokeWidth="7"/><circle cx="44" cy="54" r="5" fill={c}/><circle cx="76" cy="54" r="5" fill={c}/><path d="M54 70 q6 6 12 0" fill="none" stroke={c} strokeWidth="5" strokeLinecap="round"/></svg>);
const GsObj = ({ c = "#e8a33d" }: { c?: string }) => (
  <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke={c} strokeWidth="5" strokeDasharray="8 7"/><text x="60" y="76" textAnchor="middle" fontFamily="Georgia,serif" fontStyle="italic" fontWeight="700" fontSize="44" fill={c}>GS</text></svg>);
const CodeObj = ({ c = "#e8a33d" }: { c?: string }) => (
  <svg viewBox="0 0 140 90"><path d="M42 14 L10 45 L42 76 M98 14 L130 45 L98 76" fill="none" stroke={c} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/><path d="M80 8 L60 82" stroke={c} strokeWidth="11" strokeLinecap="round"/></svg>);
const CLAUSE_OBJECTS = [
  [<SparkObj key="a" c="#f7ead2" />, <TermObj key="b" />, <PawObj key="c" c="#2a1602" />],
  [<GsObj key="a" />, <CursorObj key="b" />, <CatObj key="c" />],
  [<DbObj key="a" />, <CodeObj key="b" c="#241a10" />, <SparkObj key="c" c="#c2542a" />],
  [<PawObj key="a" c="#e8a33d" />, <SparkObj key="b" c="#f2e8d5" />, <CursorObj key="c" c="#e8a33d" />],
  [<CatObj key="a" c="#2a1602" />, <GsObj key="b" c="#2a1602" />, <TermObj key="c" />],
];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function Rolling({ text }: { text: string }) {
  return <span className="roll"><span className="h-sr">{text}</span><span aria-hidden>{text.split("").map((c, i) => <span key={i} className="roll-c" style={{ transitionDelay: `${i * 22}ms` }}><i>{c === " " ? "\u00a0" : c}</i><i>{c === " " ? "\u00a0" : c}</i></span>)}</span></span>;
}

export default function HeroWorld({ onBack }: { onBack: () => void }) {
  const [welcome, setWelcome] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [intro, setIntro] = useState(0);
  const [catIdx, setCatIdx] = useState(0);
  const [catJump, setCatJump] = useState(0);
  const [music, setMusic] = useState(false);
  const [clock, setClock] = useState("");
  const [toast, setToast] = useState("");
  const [spin, setSpin] = useState(0);
  const [stackIdx, setStackIdx] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const [keysOpen, setKeysOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [sentenceP, setSentenceP] = useState(0);
  const [entryP, setEntryP] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const bridgeRef = useRef<HTMLDivElement>(null);
  const [bridgeP, setBridgeP] = useState(0);
  const [catSay, setCatSay] = useState("");
  const found = useRef(new Set<string>());
  const konamiAt = useRef(0);
  const catSayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentenceRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode; oscs: OscillatorNode[] } | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const reduced = useRef(false);
  const welcomeTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const catHover = useRef(false);

  useEffect(() => { document.body.style.overflow = "auto"; return () => { document.body.style.overflow = ""; }; }, []);
  useEffect(() => { let target = ""; try { target = sessionStorage.getItem("gs-target") || ""; sessionStorage.removeItem("gs-target"); } catch {}
    if (target) { const t = setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "auto" }), 350);
      const t2 = setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "auto" }), 1400);
      return () => { clearTimeout(t); clearTimeout(t2); }; } }, []);
  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(reduced.current);
    const force = new URLSearchParams(location.search).has("welcome");
    let seen = false; try { seen = localStorage.getItem("gs-welcome-hero") === "1"; } catch {}
    if (!reduced.current && (force || !seen)) {
      setWelcome(true);
      welcomeTimers.current = [
        setTimeout(() => setLifting(true), 1500),
        setTimeout(() => { setWelcome(false); try { localStorage.setItem("gs-welcome-hero", "1"); } catch {} }, 2650),
      ];
      return () => welcomeTimers.current.forEach(clearTimeout);
    }
  }, []);
  const skipWelcome = useCallback(() => { welcomeTimers.current.forEach(clearTimeout); setWelcome(false); setLifting(false);
    try { localStorage.setItem("gs-welcome-hero", "1"); } catch {} }, []);
  useEffect(() => { if (!welcome) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter") skipWelcome(); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key); }, [welcome, skipWelcome]);

  useEffect(() => { const f = () => setClock(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date())); f(); const i = setInterval(f, 1000); return () => clearInterval(i); }, []);
  useEffect(() => { if (reducedMotion) return; const i = setInterval(() => setIntro(v => (v + 1) % INTRO.length), 3600); return () => clearInterval(i); }, [reducedMotion]);
  useEffect(() => { if (reducedMotion) return; const i = setInterval(() => setStackIdx(v => (v + 1) % STACK.length), 2200); return () => clearInterval(i); }, [reducedMotion]);
  /* cat speaks on its own too, pausing while hovered/focused so a line can be read */
  useEffect(() => { if (reducedMotion) return;
    const i = setInterval(() => { if (!catHover.current && !document.hidden) setCatIdx(v => (v + 1) % CAT.length); }, 7000);
    return () => clearInterval(i); }, [reducedMotion]);

  /* kinetic variable-font name: proximity swell, rAF lerp, mount-safe */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, px = -9999, py = -9999, lastMove = Date.now();
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; lastMove = Date.now(); };
    addEventListener("pointermove", move, { passive: true });
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = nameRef.current; if (!el) return;
      const letters = el.querySelectorAll<HTMLElement>(".h-letter");
      const idle = Date.now() - lastMove > 1200, t = Date.now() / 1000;
      letters.forEach((L, i) => {
        const r = L.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        let k = Math.max(0, 1 - d / 340); k = k * k * (3 - 2 * k);
        if (idle) k = Math.max(k, Math.max(0, Math.sin(t * 2.6 - i * .5)) ** 3 * .3);
        const cur = Number(L.dataset.k || 0), next = cur + (k - cur) * .16;
        L.dataset.k = String(next);
        L.style.fontVariationSettings = `"wght" ${Math.round(560 + next * 340)}, "opsz" ${Math.round(72 + next * 72)}, "SOFT" ${Math.round(next * 55)}, "WONK" ${next > .45 ? 1 : 0}`;
        L.style.transform = `translateY(${(-16 * next).toFixed(1)}px) rotate(${(-3.2 * next).toFixed(2)}deg) skewX(${(-5 * next).toFixed(1)}deg) scale(${(1 + next * .1).toFixed(3)},${(1 + next * .16).toFixed(3)})`;
        L.style.color = next > .03 ? `color-mix(in srgb, #f2e8d5 ${100 - next * 78}%, #ffb14e ${next * 78}%)` : "";
        L.style.textShadow = next > .03 ? `${(5 * next).toFixed(1)}px ${(6 * next).toFixed(1)}px 0 rgba(194,84,42,${(.42 * next).toFixed(2)}), 0 0 ${(34 * next).toFixed(0)}px rgba(232,163,61,${(.38 * next).toFixed(2)})` : "";
      });
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);

  /* scroll parallax on hero copy */
  useEffect(() => {
    let raf = 0;
    const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const y = scrollY, el = heroRef.current; if (!el) return;
      setScrolled(y > 30);
      el.style.setProperty("--sy", String(Math.min(y, innerHeight)));
      /* one wheel tick must visibly misplace everything: full scatter by 62% of a screen */
      el.style.setProperty("--sp", String(Math.min(1, y / Math.max(1, innerHeight * .62))));
      const max = document.documentElement.scrollHeight - innerHeight;
      setProgress(max > 0 ? Math.round(Math.min(1, y / max) * 100) : 0);
      const sec = sentenceRef.current;
      if (sec) { const r = sec.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
        setSentenceP(prev => Math.abs(prev - p) > .004 ? p : prev);
        const e = clamp01((innerHeight * .72 - r.top) / Math.max(1, innerHeight * .72));
        setEntryP(prev => Math.abs(prev - e) > .004 ? e : prev); }
      const br = bridgeRef.current;
      if (br) { const r = br.getBoundingClientRect();
        const bp = clamp01((innerHeight - r.top) / Math.max(1, innerHeight * .85));
        setBridgeP(prev => Math.abs(prev - bp) > .01 ? bp : prev); }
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
      const digit = ["Digit1","Digit2","Digit3","Digit4","Numpad1","Numpad2","Numpad3","Numpad4"].indexOf(e.code) % 4;
      if (k === "?") { setKeysOpen(v => !v); achieve("keys", "keyboard driver"); }
      else if (digit >= 0 || ["1","2","3","4"].includes(k)) { e.preventDefault(); navGo(NAV[digit >= 0 ? digit : Number(k) - 1]); }
      else if (scrollY > innerHeight * 1.6) return; /* other hero keys only in hero — never hijack paper/retro games */
      else if (k === "g") window.open(GITHUB, "_blank", "noopener,noreferrer");
      else if (k === "w") go("projects");
      else if (k === "t") { stopMusic(); onBack(); }
      else if (k === "m") toggleMusic();
      else if (k === "c") { setCatIdx(v => (v + 1) % CAT.length); setCatJump(v => v + 1); achieve("cat", "cat person"); }
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  });

  /* small transparent liquid ripple pointer ~70px */
  const rippleRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return;
    const cv = rippleRef.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let raf = 0, last = 0;
    const rings: { x: number; y: number; r: number; a: number }[] = [];
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
    size(); addEventListener("resize", size);
    const move = (e: PointerEvent) => { document.documentElement.style.setProperty("--ex", String((e.clientX/innerWidth-.5)*11));
      document.documentElement.style.setProperty("--ey", String((e.clientY/innerHeight-.5)*8));
      const n = performance.now(); if (n - last < 90) return; last = n;
      if (scrollY < innerHeight) rings.push({ x: e.clientX, y: e.clientY, r: 4, a: .5 }); if (rings.length > 14) rings.shift(); };
    addEventListener("pointermove", move, { passive: true });
    const draw = () => { raf = requestAnimationFrame(draw); ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = rings.length - 1; i >= 0; i--) { const g = rings[i]; g.r += 1.15; g.a *= .94;
        if (g.r > 52 || g.a < .01) { rings.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(242,232,213,${g.a})`; ctx.lineWidth = 1.6; ctx.stroke(); } };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move); };
  }, []);

  const dotRef = useRef<HTMLDivElement>(null); const ringRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) return;
    let x = innerWidth/2, y = innerHeight/2, rx = x, ry = y, raf = 0, hov = false, down = false;
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY;
      hov = !!(e.target as HTMLElement).closest?.("a,button,.h-letter");
      if (dotRef.current) { dotRef.current.style.opacity = "1"; dotRef.current.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${down?.7:hov?1.8:1})`; } };
    const dn = () => { down = true; }; const up = () => { down = false; };
    const loop = () => { raf = requestAnimationFrame(loop); rx += (x-rx)*.38; ry += (y-ry)*.38;
      if (ringRef.current) { ringRef.current.style.opacity = "1";
        ringRef.current.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%) scale(${down?.75:hov?1.35:1})`; } };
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
      a.gain.gain.linearRampToValueAtTime(0, a.ctx.currentTime + .35); } catch {}
    setTimeout(() => { a.oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} });
      try { a.gain.disconnect(); } catch {} void a.ctx.close().catch(() => {}); }, 400); }, []);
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
  const unmagnet = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.transform = ""; };
  const showToast = (t: string) => { setToast(t); if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3000); };
  const achieve = (id: string, label: string) => { if (found.current.has(id)) return; found.current.add(id);
    showToast(`achievement unlocked · ${label}  (${found.current.size}/5)`); };
  const say = (line: string) => { setCatSay(line); if (catSayTimer.current) clearTimeout(catSayTimer.current);
    catSayTimer.current = setTimeout(() => setCatSay(""), 4200); };
  const previewWork = (i: number | null) => { setPreview(i); if (i !== null) { say(WORK[i].cat); achieve("index", "read the index"); } };
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced.current ? "auto" : "smooth" });
  const navGo = (n: string) => { if (n === "About") go("about"); else if (n === "Projects") go("projects"); else if (n === "Retro") go("retro"); else if (n === "Contact") go("contact"); };
  const name = (s: string, off: number) => s.split("").map((c, i) => <span key={i} aria-hidden className="h-letter" onClick={() => {
    dispatchEvent(new Event("gs-pulse")); achieve("name", "poked the name");
    showToast("“Believe in the me that believes in you.”"); }}>{c}</span>);

  return (
    <div className="heroworld">
      <canvas ref={rippleRef} className="ripplecv" aria-hidden />
      <div ref={dotRef} className="h-cursor-dot" aria-hidden />
      {toast && <div className="h-toast" role="status">{toast}</div>}
      {welcome && (
        <div className={`h-welcome ${lifting ? "lifting" : ""}`} onClick={skipWelcome} role="button" tabIndex={0} aria-label="skip welcome"
          onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); skipWelcome(); } }}>
          {[0,1,2,3,4,5,6,7].map(i => <div key={i} className={`h-slat ${i % 2 ? "alt" : ""}`} style={{ top: `${i * 12.5}%` }} />)}
          <div className="h-welcome-text">
            <p className="h-welcome-kicker">WORLD 02 — THE ENGINEER</p>
            <h2>Welcome<span>.</span></h2>
            <p className="h-welcome-sub">the engineer, in person</p>
            <p className="h-welcome-skip">click / Enter to skip</p>
          </div>
        </div>
      )}

      <header className={`h-top ${scrolled ? "capsule" : ""}`}>
        <button className="h-logo" title="GS — click to spin" onClick={() => setSpin(s => s + 360)}>
          <span style={{ transform: `rotate(${spin}deg)` }}>GS<i>.</i></span>
        </button>
        <nav className="h-nav" aria-label="sections">
          {NAV.map((n, i) => <button key={n} onClick={e => { navGo(n); e.currentTarget.blur(); }}><sup>0{i + 1}</sup><Rolling text={n} /></button>)}
        </nav>
        <div className="h-topright">
          <span className="h-clock" title="India time">{clock} IST</span>
          <button className="h-music" aria-pressed={music} onClick={toggleMusic}>{music ? "♪ music on" : "♪ music off"}</button>
        </div>
      </header>

      <main>
        <section className="h2-hero" ref={heroRef}>
          <div className="h2-grid" aria-hidden>
            <i className="vf tl"><b className="vf-rec" /><span>REC</span></i><i className="vf tr"><span>AF · GS</span></i><i className="vf bl" /><i className="vf br" />
            <i className="vf-focus" /><i className="vf-scan" />
          </div>
          <HeroCanvas />
          <span className="h2-obj h2-obj-code" aria-hidden>&lt;/&gt;</span>
          <span className="h2-obj h2-obj-paw" aria-hidden>✳</span>
          <span className="h2-obj h2-obj-term" aria-hidden>&gt;_</span>
          <p className="h2-meta h2-meta-l">Available for work<br /><span>India — remote worldwide</span></p>
          <p className="h2-meta h2-meta-r">B.E. CSE · Cloud Computing<br /><span>Class of 2026</span></p>
          <nav className="h2-side h2-side-l" aria-label="work index">
            {WORK.map((w,i) => (
              <button key={w.n} onPointerEnter={() => previewWork(i)} onPointerLeave={() => previewWork(null)}
                onFocus={() => previewWork(i)} onBlur={() => previewWork(null)}
                onClick={e => { e.currentTarget.blur(); i===0 ? window.open(GYM,"_blank","noopener,noreferrer") : i===1 ? go("projects") : i===3 ? showToast("pwd \u2192 ~/world-02 \u2014 you are here") : go("retro"); }}>
                <sup>{w.n}</sup>{w.t}<em>{w.st}</em>
              </button>))}
          </nav>
          <div className="h2-side h2-side-r" aria-label="stack">
            <p className="h2-side-label">working with</p>
            <button className="h2-stackword" key={stackIdx} title="next tool" onClick={() => setStackIdx(v => (v + 1) % STACK.length)}>{STACK[stackIdx]}</button>
            <p className="h2-stacklist">{STACK.join(" \u00b7 ")}</p>
          </div>
          <div className="h2-copy">
            <p className="h2-kicker"><i aria-hidden />Software Engineer<i aria-hidden /></p>
            <h1 className="h2-name" ref={nameRef} aria-label="Gurkamalpreet Singh">
              <span className="h2-mask"><span className="h2-line">{name("GURKAMALPREET", 0)}</span></span>
              <span className="h2-mask"><span className="h2-line serif">{name("SINGH", 13)}<em>.</em></span></span>
            </h1>
            <p className="h2-intro" key={intro} aria-hidden>{INTRO[intro]}</p>
            <span className="h-sr">I build live products, end to end — full-stack, cloud, interfaces with motion.</span>
            <div className="h2-ctas">
              <button className="h2-btn solid" onPointerMove={magnet} onPointerLeave={unmagnet} onClick={() => go("projects")}><Rolling text="View Work" /><span>→</span></button>
              <a className="h2-btn line" href={GITHUB} target="_blank" rel="noreferrer" onPointerMove={magnet} onPointerLeave={unmagnet}><Rolling text="GitHub" /><span>↗</span></a>
            </div>
            <p className="h2-preview" aria-live="polite">
              {preview !== null
                ? <span key={preview}><b>$ {WORK[preview].cmd}</b>{WORK[preview].desc}</span>
                : <span className="idle"><b>$</b>hover the index — or press <b>?</b> and drive with keys</span>}
            </p>
          </div>
          <div className="h2-catwrap" onPointerEnter={() => { catHover.current = true; setCatSay(""); setCatIdx(v => (v + 1) % CAT.length); setCatJump(v => v + 1); }} onPointerLeave={() => { catHover.current = false; }}
            onFocus={() => { catHover.current = true; }} onBlur={() => { catHover.current = false; }}>
            <p className="h2-catline" key={catSay || catIdx}>{catSay || CAT[catIdx]}</p>
            <button className="h2-cat" aria-label="cat companion — click for a line"
              onClick={() => { setCatSay(""); setCatIdx(v => (v + 1) % CAT.length); setCatJump(v => v + 1); achieve("cat", "cat person"); }}>
              <svg key={catJump} className="h2-catsvg" viewBox="0 0 140 150" fill="none" aria-hidden>
                <path className="h2-tail" d="M104 128 q34 4 30-38" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                <path d="M42 96 q-10 30 6 42 h44 q16-12 6-42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                <path d="M38 44 L30 14 L58 30 M102 44 L110 14 L82 30" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
                <ellipse cx="70" cy="58" rx="40" ry="34" stroke="currentColor" strokeWidth="4" />
                <circle className="h-pupil" cx="55" cy="54" r="4" fill="currentColor" />
                <circle className="h-pupil" cx="85" cy="54" r="4" fill="currentColor" />
                <path d="M65 68 q5 5 10 0 M70 63 v5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                <path d="M20 60 h22 M22 70 l20-3 M120 60 H98 M118 70 l-20-3" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M52 138 q8-8 16 0 M74 138 q8-8 16 0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="h2-bottom">
            <a href={GYM} target="_blank" rel="noreferrer"><sup>01</sup><span>Flagship — gym management system</span><em>live demo ↗</em></a>
            <button onClick={() => document.getElementById("h-next")?.scrollIntoView({ behavior: reduced.current ? "auto" : "smooth" })}><sup>02</sup><span>The sentence</span><em>keep scrolling ↓</em></button>
            <button onClick={() => { stopMusic(); onBack(); }}><sup>03</sup><span>Terminal → Engineer → Retro</span><em>worlds 01 · 02 · 03</em></button>
          </div>
        </section>

        {/* unique bridge: follow the cat — paw prints stamp in as you scroll */}
        <div className="h-bridge" ref={bridgeRef} aria-hidden>
          <span className="h-bridge-num" style={{ transform: `translateX(${((bridgeP - .5) * -90).toFixed(0)}px)` }}>02</span>
          <span className="h-bridge-line"><b style={{ transform: `scaleX(${bridgeP.toFixed(3)})` }} /></span>
          {[0,1,2,3,4,5].map(i => {
            const t = clamp01(bridgeP * 1.35 - i * .17);
            return <span key={i} className={`h-pawstep s${i}`} style={{
              opacity: t * .95,
              transform: `translateY(${((1 - t) * 26).toFixed(0)}px) rotate(${i % 2 ? 18 : -18}deg) scale(${(.6 + t * .4).toFixed(2)})` }}>
              <svg viewBox="0 0 60 54"><ellipse cx="30" cy="38" rx="13" ry="10"/><circle cx="10" cy="24" r="6"/><circle cx="22" cy="14" r="6"/><circle cx="38" cy="14" r="6"/><circle cx="50" cy="24" r="6"/></svg>
            </span>;
          })}
          <p className="h-bridge-label" style={{ opacity: .25 + bridgeP * .75 }}>follow the cat <span>↓</span> the sentence</p>
        </div>

        <section className="h-sentence" id="h-next" ref={sentenceRef} aria-label="I build products that work in the real world — database to interface, motion included, nothing decorative without a job.">
          <div className="h-sentence-pin" style={{ ["--p" as string]: sentenceP }}>
            {(() => {
              const p = sentenceP, e = ease(entryP);
              /* exact beats: hold full cover -> shrink -> burst cover -> hold -> phrases -> assemble -> hold */
              const shrink = ease(seg(p, .035, .13));         /* I BUILD contracts left */
              const burst = ease(seg(p, .13, .24));           /* rust starburst full cover */
              const phraseStart = .27, phraseLen = .116;
              const finalT = ease(seg(p, .85, .94));
              /* colour covers wipe in before each phrase's letters rise */
              const covers = [
                { c: "#171310", t: seg(p, phraseStart + phraseLen, phraseStart + phraseLen * 1.32) },
                { c: "#f0e3c8", t: seg(p, phraseStart + phraseLen * 2, phraseStart + phraseLen * 2.32) },
                { c: "#171310", t: seg(p, phraseStart + phraseLen * 3, phraseStart + phraseLen * 3.32) },
                { c: "#e8a33d", t: seg(p, phraseStart + phraseLen * 4, phraseStart + phraseLen * 4.32) },
                { c: "#14100c", t: seg(p, .85, .9) },
              ];
              const active = Math.min(PHRASES.length - 1, Math.max(0, Math.floor((p - phraseStart) / phraseLen)));
              const onLight = p >= phraseStart && ((active === 0 && burst > .5) || active === 2 || active === 4) && finalT < .5;
              const chrome = onLight ? "rgba(36,20,8,.72)" : "rgba(242,232,213,.55)";
              return <>
                <div className="hs-burst" aria-hidden style={{
                  clipPath: `circle(${(burst * 125).toFixed(1)}% at 68% 46%)`,
                  transform: `rotate(${(burst * 38).toFixed(1)}deg) scale(${1 + burst * .25})` }} />
                {covers.map((cv, i) => <div key={i} className="hs-cover" aria-hidden style={{
                  background: cv.c, clipPath: `inset(${((1 - ease(cv.t)) * 100).toFixed(1)}% 0 0 0)` }} />)}

                <p className="hs-kicker" style={{ color: chrome }}>WORLD 02 · THE SENTENCE</p>

                {/* settled lines accumulate, then assemble centre at the end */}
                <div className="hs-settled" aria-hidden style={{
                  top: "50%",
                  transform: `translate(-50%, -50%) scale(${lerp(.94, 1.18, finalT)})`,
                  color: "#f2e8d5" }}>
                  <span style={{ opacity: finalT }}>I build</span>
                  {PHRASES.map((ph, i) => (
                    <span key={i} style={{ opacity: clamp01(finalT * 1.6 - i * .14) }}>{ph.t.toLowerCase()}</span>
                  ))}
                </div>

                {/* transition: I BUILD rises alone, full cover, holds */}
                <div className="hs-ibuild" aria-hidden style={{
                  opacity: burst > .8 ? lerp(1, .42, seg(p, .23, .3)) : 1,
                  color: burst > .55 && p >= phraseStart && !onLight ? "#f7ead2" : burst > .55 ? "#2e1406" : "#f2e8d5",
                  textShadow: burst > .55 && p >= phraseStart && !onLight ? "0 2px 18px rgba(0,0,0,.45)" : burst > .55 ? "0 1px 0 rgba(247,234,210,.35)" : "none",
                  transform: `translate(calc(-50% + ${(-shrink * 29).toFixed(1)}vw), calc(-50% + ${((1 - e) * 58 - shrink * 30).toFixed(1)}vh)) scale(${(1 - shrink * .66).toFixed(3)})` }}>
                  I BUILD
                </div>
                <span className="hs-obj hs-obj-code" aria-hidden style={{
                  opacity: 1 - burst, color: "#e8a33d",
                  transform: `translate(${(shrink * 16).toFixed(1)}vw, ${((1 - e) * 30 - shrink * 9).toFixed(1)}vh) rotate(${(-8 + shrink * 22).toFixed(1)}deg)` }}>&lt;/&gt;</span>
                <span className="hs-obj hs-obj-crt" aria-hidden style={{
                  opacity: 1 - burst,
                  transform: `translate(${(-shrink * 3).toFixed(1)}vw, ${((1 - e) * 34 + shrink * 4).toFixed(1)}vh) rotate(${(-3 - shrink * 5).toFixed(1)}deg)` }}>
                  <b>&gt;_</b><i /><i /><i />
                </span>
                <span className="hs-obj hs-obj-star" aria-hidden style={{
                  opacity: burst * (1 - finalT), transform: `rotate(${(burst * 160 + p * 90).toFixed(0)}deg) scale(${(.4 + burst).toFixed(2)})` }}>✳</span>

                {/* phrases: cover first, letters rise staggered, shrink into settled line */}
                {PHRASES.map((ph, i) => {
                  const t = (p - (phraseStart + phraseLen * i)) / phraseLen;
                  if (t < 0 || t > 1) return null;
                  const enter = ease(seg(t, i === 0 ? 0 : .3, i === 0 ? .48 : .68));
                  const settle = ease(seg(t, .78, .97));
                  return <div key={i} className="hs-phrase" aria-hidden style={{
                    color: ph.ink, opacity: 1 - settle,
                    fontSize: ph.t.length > 26 ? "clamp(2.2rem,7.2vw,7rem)" : ph.t.length > 18 ? "clamp(2.6rem,9vw,9rem)" : "clamp(3rem,11vw,11rem)",
                    transform: `translate(-50%, calc(-50% + ${(-settle * 18).toFixed(1)}vh)) scale(${(1 - settle * .62).toFixed(3)})` }}>
                    {(() => { let li = 0; return ph.t.split(" ").map((word, wi) => (
                      <span key={wi} className="hs-word">{word.split("").map((c, ci) => {
                        const lt = clamp01(enter * 1.55 - (li++) * .035);
                        return <span key={ci} className="hs-mask"><span className="hs-letter" style={{
                          transform: `translateY(${((1 - lt) * 112).toFixed(1)}%) rotate(${((1 - lt) * -8).toFixed(1)}deg)`,
                          opacity: lt }}>{c}</span></span>;
                      })}</span>
                    )); })()}
                  </div>;
                })}

                {/* 2-3 large crafted objects anchored per clause, pop in with it, leave on settle */}
                {PHRASES.map((ph, i) => {
                  const t = (p - (phraseStart + phraseLen * i)) / phraseLen;
                  if (t < -.05 || t > 1) return null;
                  const pop = ease(seg(t, i === 0 ? 0 : .28, i === 0 ? .4 : .62));
                  const out = ease(seg(t, .8, .97));
                  const k = pop * (1 - out);
                  return <div key={i} className="hs-bigobjs" aria-hidden>
                    {CLAUSE_OBJECTS[i].map((o, j) => (
                      <span key={j} className={`hs-bigobj pos${j} ${i % 2 ? "flip" : ""}`} style={{
                        opacity: k,
                        transform: `translate(${((1 - pop) * (j === 0 ? -70 : j === 1 ? 70 : 40)).toFixed(0)}px, ${((1 - pop) * (j === 2 ? -60 : 60) + out * -50).toFixed(0)}px) rotate(${((1 - pop) * (j % 2 ? 24 : -24) + out * 14).toFixed(0)}deg) scale(${(.45 + k * .55).toFixed(2)})` }}>{o}</span>
                    ))}
                  </div>;
                })}

                <p className="h-sentence-meta" style={{ color: chrome }}>
                  <span>{String(Math.round(p * 100)).padStart(3, "0")}%</span>
                  {p > .96
                    ? <button style={{ color: "inherit" }} onClick={() => scrollTo({ top: 0, behavior: reduced.current ? "auto" : "smooth" })}>↑ back to the name</button>
                    : <button style={{ color: "inherit" }} onClick={() => go("about")}>about ↓</button>}
                </p>
              </>;
            })()}
          </div>
        </section>
        <PaperWorld />
        <RetroWorld onBack={() => { stopMusic(); onBack(); }} />
      </main>

      <div className="h-progress" aria-hidden>
        <span>02</span><i><b style={{ transform: `scaleY(${progress / 100})` }} /></i>
      </div>
      {keysOpen && (
        <div className="h-overlay" role="dialog" aria-modal="true" aria-label="keyboard shortcuts" onClick={() => setKeysOpen(false)}>
          <div className="h-keys" onClick={e => e.stopPropagation()}>
            <p className="h-next-kicker">KEYBOARD — DRIVE IT</p>
            {[["1 – 4","about · projects · retro · contact"],["w","view work"],["g","github"],["t","back to terminal world"],["m","music on / off"],["c","poke the cat"],["? / esc","this list / close"]].map(([k,v]) => (
              <p key={k}><kbd>{k}</kbd><span>{v}</span></p>))}
            <p className="h-keys-foot">there is also an old code. ↑↑↓↓… you know the rest.</p>
            <button className="h-btn" autoFocus onClick={() => setKeysOpen(false)}><Rolling text="Close" /><span>✕</span></button>
          </div>
        </div>
      )}
    </div>
  );
}
