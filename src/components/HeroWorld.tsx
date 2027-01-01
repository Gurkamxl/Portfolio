"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import "./hero-fix.css";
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
const INTRO = ["I build live products, end to end", "full-stack · cloud · interfaces with motion", "one flagship live, more on the way", "currently building in public"];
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
const PHRASES = [
  { t: "PRODUCTS THAT WORK", key: "WORK", cover: "#c2542a", ink: "#221006", accent: "#f7ead2" },
  { t: "IN THE REAL WORLD \u2014", key: "REAL", cover: "#171310", ink: "#f2e8d5", accent: "#e8a33d" },
  { t: "DATABASE \u2192 INTERFACE,", key: "INTERFACE,", cover: "#f0e3c8", ink: "#241a10", accent: "#c2542a" },
  { t: "MOTION INCLUDED,", key: "MOTION", cover: "#171310", ink: "#f2e8d5", accent: "#e8a33d" },
  { t: "NOTHING DECORATIVE WITHOUT A JOB.", key: "JOB.", cover: "#e8a33d", ink: "#2a1602", accent: "#fff3da" },
] as const;

const PawObj = ({ c = "#f7ead2" }: { c?: string }) => (
  <svg viewBox="0 0 72 64"><g transform="translate(7 7)" fill="#0d0906" opacity=".55"><ellipse cx="30" cy="38" rx="13" ry="10"/><circle cx="10" cy="24" r="6"/><circle cx="22" cy="14" r="6"/><circle cx="38" cy="14" r="6"/><circle cx="50" cy="24" r="6"/></g><g fill={c}><ellipse cx="30" cy="38" rx="13" ry="10"/><circle cx="10" cy="24" r="6"/><circle cx="22" cy="14" r="6"/><circle cx="38" cy="14" r="6"/><circle cx="50" cy="24" r="6"/></g><ellipse cx="25" cy="34" rx="6" ry="4" fill="rgba(255,255,255,.55)"/><rect x="56" y="44" width="7" height="7" fill={c}/><rect x="63" y="51" width="5" height="5" fill={c} opacity=".7"/></svg>);
const SparkObj = ({ c = "#e8a33d" }: { c?: string }) => (
  <svg viewBox="0 0 112 112"><path d="M56 6 L66 46 L106 56 L66 66 L56 106 L46 66 L6 56 L46 46 Z" transform="translate(7 7)" fill="#0d0906" opacity=".55"/><path d="M50 0 L60 40 L100 50 L60 60 L50 100 L40 60 L0 50 L40 40 Z" fill={c}/><path d="M50 0 L60 40 L50 50 L40 40 Z" fill="rgba(255,255,255,.65)"/><path d="M100 50 L60 60 L50 50 L60 40 Z" fill="rgba(0,0,0,.18)"/><path d="M50 100 L40 60 L50 50 L60 60 Z" fill="rgba(0,0,0,.30)"/><path d="M0 50 L40 40 L50 50 L40 60 Z" fill="rgba(255,255,255,.28)"/><rect x="88" y="8" width="8" height="8" fill={c}/><rect x="98" y="18" width="5" height="5" fill={c} opacity=".7"/></svg>);
const CursorObj = ({ c = "#f2e8d5" }: { c?: string }) => (
  <svg viewBox="0 0 96 112"><path d="M8 4 L72 52 L44 58 L58 92 L40 100 L26 66 L8 84 Z" transform="translate(11 10)" fill="#0d0906" opacity=".6"/><path d="M8 4 L72 52 L44 58 L58 92 L40 100 L26 66 L8 84 Z" transform="translate(5 5)" fill="#9a743f"/><path d="M8 4 L72 52 L44 58 L58 92 L40 100 L26 66 L8 84 Z" fill={c} stroke="#171310" strokeWidth="4" strokeLinejoin="round"/><path d="M8 4 L40 28 L26 66 L8 84 Z" fill="rgba(255,255,255,.55)"/><path d="M44 58 L58 92 L40 100 L34 72 Z" fill="rgba(0,0,0,.16)"/><rect x="76" y="30" width="8" height="8" fill={c}/><rect x="86" y="42" width="5" height="5" fill={c} opacity=".7"/></svg>);
const TermObj = () => (
  <svg viewBox="0 0 156 118"><path d="M16 16 L140 16 L152 28 L152 104 L28 104 L16 92 Z" fill="#0d0906" opacity=".55"/><path d="M128 4 L140 16 L140 92 L128 104 Z" fill="#8a5a1e"/><path d="M4 104 L128 104 L140 92 L16 92 Z" fill="#6e4517"/><rect x="4" y="4" width="124" height="100" rx="12" fill="#241a12" stroke="#e8a33d" strokeWidth="4"/><rect x="12" y="30" width="108" height="62" rx="6" fill="#120d09"/><path d="M12 30 H120 L84 92 H12 Z" fill="rgba(247,234,210,.10)"/><path d="M12 42 H120 M12 54 H120 M12 66 H120 M12 78 H120" stroke="rgba(232,163,61,.16)" strokeWidth="2"/><circle cx="22" cy="18" r="5" fill="#c2542a"/><circle cx="40" cy="18" r="5" fill="#e8a33d"/><circle cx="58" cy="18" r="5" fill="#8ec07c"/><path d="M24 48 L44 60 L24 72" fill="none" stroke="#f2e8d5" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/><rect x="54" y="66" width="36" height="8" rx="2" fill="#e8a33d"/><rect x="98" y="40" width="7" height="7" fill="#e8a33d"/><rect x="107" y="49" width="5" height="5" fill="#e8a33d" opacity=".65"/></svg>);
const DbObj = ({ c = "#c2542a" }: { c?: string }) => (
  <svg viewBox="0 0 122 132"><g transform="translate(8 8)" opacity=".5"><ellipse cx="55" cy="18" rx="46" ry="15" fill="#0d0906"/><path d="M9 18 V98 a46 15 0 0 0 92 0 V18" fill="#0d0906"/></g><ellipse cx="55" cy="18" rx="46" ry="15" fill={c}/><path d="M9 18 V58 a46 15 0 0 0 92 0 V18" fill={c} opacity=".85"/><path d="M9 58 V98 a46 15 0 0 0 92 0 V58" fill={c} opacity=".65"/><path d="M9 18 V98 a46 15 0 0 0 30 12 V26 a46 15 0 0 1 -30 -8Z" fill="rgba(255,255,255,.28)"/><path d="M72 30 V104 a46 15 0 0 0 29 -6 V18 a46 15 0 0 1 -29 12Z" fill="rgba(0,0,0,.22)"/><ellipse cx="55" cy="18" rx="30" ry="9" fill="rgba(255,255,255,.4)"/></svg>);
const CatObj = ({ c = "#f2e8d5" }: { c?: string }) => (
  <svg viewBox="0 0 134 118"><g transform="translate(8 8)" opacity=".55"><path d="M22 40 L14 8 L46 26 L74 26 L106 8 L98 40 a44 38 0 1 1 -76 0Z" fill="#0d0906"/></g><path d="M22 40 L14 8 L46 26 L74 26 L106 8 L98 40 a44 38 0 1 1 -76 0Z" fill="#1b140e" stroke={c} strokeWidth="6" strokeLinejoin="round"/><path d="M24 34 L20 18 L38 28 Z M96 34 L100 18 L82 28 Z" fill="#c2542a"/><path d="M26 44 a40 34 0 0 1 26 -18 a44 38 0 0 0 -18 66 a40 34 0 0 1 -8 -48Z" fill="rgba(255,255,255,.13)"/><circle cx="44" cy="56" r="5.5" fill={c}/><circle cx="76" cy="56" r="5.5" fill={c}/><path d="M57 68 h6 l-3 4 Z" fill="#e8a33d"/><path d="M52 76 q8 7 16 0 M14 64 h18 M16 76 l16 -4 M106 64 H88 M104 76 l-16 -4" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round"/><rect x="112" y="88" width="7" height="7" fill={c}/><rect x="121" y="97" width="5" height="5" fill={c} opacity=".65"/></svg>);
const GsObj = ({ c = "#e8a33d" }: { c?: string }) => (
  <svg viewBox="0 0 132 132"><circle cx="68" cy="68" r="54" fill="#0d0906" opacity=".5"/><circle cx="60" cy="60" r="54" fill="rgba(23,19,16,.88)" stroke={c} strokeWidth="5" strokeDasharray="8 7"/><path d="M18 38 a54 54 0 0 1 42 -32 a54 54 0 0 0 -24 88 a54 54 0 0 1 -18 -56Z" fill="rgba(255,255,255,.14)"/><text x="60" y="77" textAnchor="middle" fontFamily="Georgia,serif" fontStyle="italic" fontWeight="700" fontSize="44" fill={c}>GS</text></svg>);
const CodeObj = ({ c = "#e8a33d" }: { c?: string }) => (
  <svg viewBox="0 0 154 102"><g transform="translate(8 8)" opacity=".5"><path d="M42 14 L10 45 L42 76 M98 14 L130 45 L98 76" fill="none" stroke="#0d0906" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/><path d="M80 8 L60 82" stroke="#0d0906" strokeWidth="11" strokeLinecap="round"/></g><path d="M42 14 L10 45 L42 76 M98 14 L130 45 L98 76" fill="none" stroke={c} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/><path d="M80 8 L60 82" stroke={c} strokeWidth="11" strokeLinecap="round"/><path d="M42 14 L10 45 L24 45 L48 22 Z M80 8 L68 46 L76 46 L86 14 Z" fill="rgba(255,255,255,.4)"/></svg>);
const CLAUSE_OBJECTS = [
  [<SparkObj key="a" c="#f7ead2" />, <TermObj key="b" />],
  [<CursorObj key="a" />, <CatObj key="b" />],
  [<DbObj key="a" />, <CodeObj key="b" c="#241a10" />],
  [<PawObj key="a" c="#e8a33d" />, <SparkObj key="b" c="#f2e8d5" />],
  [<CatObj key="a" c="#2a1602" />, <GsObj key="b" c="#2a1602" />],
];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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
  const [progress, setProgress] = useState(0);
  const [sentenceP, setSentenceP] = useState(0);
  const [entryP, setEntryP] = useState(0);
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
    let seen = false; try { seen = localStorage.getItem("gs-welcome-hero") === "1"; } catch {}
    if (reduced.current || (seen && !force)) { setWelcome(false); return; }
    if (!reduced.current && (force || !seen)) {
      setWelcome(true);
      welcomeTimers.current = [
        setTimeout(() => setLifting(true), 1500),
        setTimeout(() => { setWelcome(false); try { localStorage.setItem("gs-welcome-hero", "1"); } catch {} }, 2150),
      ];
      return () => welcomeTimers.current.forEach(clearTimeout);
    }
  }, []);
  const skipWelcome = useCallback(() => { welcomeTimers.current.forEach(clearTimeout); setLifting(true);
    try { localStorage.setItem("gs-welcome-hero", "1"); } catch {}
    welcomeTimers.current = [setTimeout(() => { setWelcome(false); setLifting(false); }, 520)]; }, []);
  useEffect(() => { if (!welcome) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter") skipWelcome(); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key); }, [welcome, skipWelcome]);

  /* sequential fades: old line fully out before the next appears,
     so rotating text never ghosts over itself */
  useEffect(() => { if (reducedMotion) return; let t: ReturnType<typeof setTimeout>;
    const i = setInterval(() => { setIntroFade(true);
      t = setTimeout(() => { setIntro(v => (v + 1) % INTRO.length); setIntroFade(false); }, 260); }, 3000);
    return () => { clearInterval(i); clearTimeout(t); }; }, [reducedMotion]);
  /* GS-01 speaks on its own too, pausing while hovered/focused so a line can be read */
  useEffect(() => { if (reducedMotion) return;
    const i = setInterval(() => { if (!sayHover.current && !document.hidden) setCatIdx(v => (v + 1) % CAT.length); }, 7000);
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
      el.style.setProperty("--sy", String(Math.min(y, innerHeight)));
      /* one wheel tick must visibly misplace everything: full scatter by 62% of a screen */
      el.style.setProperty("--sp", String(Math.min(1, y / Math.max(1, innerHeight))));
      const max = document.documentElement.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.round(Math.min(1, y / max) * 100) : 0;
      setProgress(prev => prev === pct ? prev : pct);
      const sec = sentenceRef.current;
      if (sec) { const r = sec.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
        setSentenceP(prev => Math.abs(prev - p) > .02 ? p : prev);
        const e = clamp01((innerHeight - r.top) / Math.max(1, innerHeight));
        setEntryP(prev => Math.abs(prev - e) > .02 ? e : prev); }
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
    const compute = () => { raf = 0;
      const line = innerHeight * .45; let cur = 0;
      SECTIONS.forEach((s, i) => {
        const el = s.id === "about"
          ? document.querySelector(".ab-trans") as HTMLElement | null
          : document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) cur = i;
      });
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
      compute();
    };
    setup();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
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
            <p className="h-welcome-skip">click or press Enter to skip</p>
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
          <span className="sec-rail-p" aria-hidden>{progress}%</span>
        </div>
      </nav>
      <main>
        <section className="rc-hero" id="hero" ref={heroRef} aria-label="Introduction">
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
            <span className="rc-under-arch" style={{ left: "3%", top: "36%" }}><b>database</b><i>→</i><b>api</b><i>→</i><b>interface</b><i>→</i><b>live</b></span>
            <span className="rc-under-code" style={{ right: "3%", top: "38%" }}>{"async function ship() {"}<br />{"  "}<b>await</b>{" build(); "}<b>await</b>{" test();"}</span>
            <span className="rc-under-code" style={{ left: "56%", bottom: "24%" }}>{"// no fake clients."}<br />{"// concepts labelled "}<em>concept</em>{"."}</span>
            <span className="rc-under-tag" style={{ right: "6%", top: "84%" }}>secret: press ? — keyboard drives this site</span>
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
              <p className="rc-role">Software engineer <span>—</span> <b key={intro} className={introFade ? "rc-fading" : ""}>{INTRO[intro]}</b></p>
              <p className="rc-bio">B.E. CSE, Cloud Computing — Chandigarh University 2026. New to tech, already shipping live products end to end.</p>
              <div className="rc-ctas">
                <motion.button whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: .97 }} transition={{ type: "spring", stiffness: 320, damping: 20 }} className="rc-btn rc-primary" onBlur={e => { e.currentTarget.style.transform = ""; }}
                  onClick={e => { e.currentTarget.blur(); jumpSec(4); }}>See the work <span aria-hidden>↓</span></motion.button>
                <a className="rc-btn rc-ghost" href={GITHUB} target="_blank" rel="noreferrer"
                  onPointerMove={magnet} onPointerLeave={unmagnet} onPointerCancel={unmagnet}
                  onBlur={e => { e.currentTarget.style.transform = ""; }}
                  onClick={e => { e.currentTarget.blur(); e.currentTarget.style.transform = ""; }}>GitHub <span aria-hidden>↗</span></a>
                <a className="rc-btn rc-ghost" href="/Gurkamalpreet-Singh-Resume.pdf" target="_blank" rel="noreferrer"
                  onPointerMove={magnet} onPointerLeave={unmagnet} onPointerCancel={unmagnet}
                  onBlur={e => { e.currentTarget.style.transform = ""; }}
                  onClick={e => { e.currentTarget.blur(); e.currentTarget.style.transform = ""; }}>Resume <span aria-hidden>↓</span></a>
                <button className="rc-btn rc-ghost" onPointerMove={magnet} onPointerLeave={unmagnet} onPointerCancel={unmagnet} onBlur={e => { e.currentTarget.style.transform = ""; }}
                  onClick={e => { e.currentTarget.blur(); e.currentTarget.style.transform = ""; jumpSec(6); }}>Contact</button>
                <a className="rc-textlink" href={GYM} target="_blank" rel="noreferrer"
                  onPointerLeave={e => { if (document.activeElement === e.currentTarget && !e.currentTarget.matches(":focus-visible")) e.currentTarget.blur(); }}
                  onClick={e => e.currentTarget.blur()}>flagship, live ↗</a>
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


        <section className="h-sentence" id="h-next" ref={sentenceRef} aria-label="I build products that work in the real world — database to interface, motion included, nothing decorative without a job.">
          <div className="h-sentence-pin" style={{ ["--p" as string]: sentenceP }}>
            {(() => {
              const p = sentenceP, e = ease(entryP);
              /* sentence beats, our sentence/colours:
                 I BUILD rises -> full-cover hold -> shrink left to 22%,
                 starburst at right of D -> explode to full rust -> hold, no text
                 -> clause diagonal-stagger flatten -> keyword huge centre ->
                 shrink into accumulating line, previous clause ghost behind ->
                 wedge colour flips between clauses -> final lockup hold. */
              const shrink = ease(seg(p, .04, .11));
              const burst = ease(seg(p, .11, .20));
              const noText = seg(p, .198, .206) * (1 - seg(p, .21, .22)) * .4;
              const clauseStart = .215, clauseLen = .142;
              const finalT = ease(seg(p, .925, .965));
              const active = Math.min(PHRASES.length - 1, Math.max(0, Math.floor((p - clauseStart) / clauseLen)));
              const onLight = p >= clauseStart && finalT < .5 && (active === 0 || active === 2 || active === 4);
              const chrome = onLight ? "rgba(36,20,8,.72)" : "rgba(242,232,213,.55)";
              const wedge = (t: number, cx: number, cy: number) => {
                if (t <= 0) return "polygon(50% 50%,50% 50%,50% 50%)";
                if (t >= 1) return "polygon(0 0,100% 0,100% 100%,0 100%)";
                const pts: string[] = [], spikes = 14;
                for (let i = 0; i < spikes * 2; i++) {
                  const a = (i / (spikes * 2)) * Math.PI * 2 + t * .9;
                  const r = (i % 2 ? .52 : 1) * t * 165;
                  pts.push(`${(cx + Math.cos(a) * r).toFixed(1)}% ${(cy + Math.sin(a) * r * 1.35).toFixed(1)}%`);
                }
                return `polygon(${pts.join(",")})`;
              };
              const clauseT = (i: number) => (p - (clauseStart + clauseLen * i)) / clauseLen;
              const settled = (i: number) => ease(seg(clauseT(i), .7, .9));
              return <>
                {/* rust starburst: small at right of D, explodes rotating to full colour */}
                <div className="hs-burst" aria-hidden style={{
                  opacity: burst > 0 && p < clauseStart + clauseLen * .3 ? 1 : 0,
                  transform: `translate(-50%,-50%) rotate(${(shrink * 40 + burst * 130).toFixed(1)}deg) scale(${(.035 + shrink * .05 + burst * 1.25).toFixed(3)})` }} />
                {/* colour flips as masked burst wedges, alternating origins */}
                {PHRASES.map((ph, i) => (
                  <div key={i} className="hs-cover" aria-hidden style={{ background: ph.cover,
                    clipPath: i === 0
                      ? wedge(ease(seg(p, .13, .215)), 30, 20)
                      : wedge(ease(seg(clauseT(i), 0, .3)), i % 2 ? 82 : 18, i % 2 ? 78 : 22) }} />
                ))}
                <div className="hs-cover" aria-hidden style={{ background: "#14100c",
                  clipPath: wedge(ease(seg(p, .915, .95)), 50, 50) }} />

                <p className="hs-kicker" style={{ color: chrome, opacity: 1 - noText }}>WORLD 02 · THE SENTENCE</p>

                {/* accumulating line: each clause lands here as it shrinks */}
                <div className="hs-accum" aria-hidden style={{ opacity: 1 - finalT, color: onLight ? "#241a10" : "#f2e8d5" }}>
                  <span style={{ opacity: settled(0) * .9 }}>I build{" "}</span>
                  {PHRASES.map((ph, i) => (
                    <span key={i} style={{ opacity: settled(i) * (i === active ? .95 : .5) }}>
                      {ph.t.toLowerCase().split(" ").map((w, wi, arr) => (
                        <span key={wi}><b style={w === ph.key.toLowerCase() ? { color: onLight ? "#b3401e" : "#e8a33d" } : undefined}>{w}</b>{wi < arr.length - 1 ? " " : ""}</span>
                      ))}{" "}
                    </span>
                  ))}
                </div>

                {/* ghost of previous clause behind the current one */}
                {active > 0 && p >= clauseStart && finalT < .5 && (
                  <div className="hs-ghostprev" aria-hidden style={{
                    opacity: .09 * (1 - ease(seg(clauseT(active), .55, .85))),
                    fontSize: PHRASES[active - 1].t.length > 18 ? "clamp(2.4rem,9vw,9.5rem)" : "clamp(2.8rem,11vw,11.5rem)",
                    color: PHRASES[active].ink }}>{PHRASES[active - 1].t}</div>
                )}

                {/* I BUILD: rises alone, holds full cover, shrinks left to 22% */}
                <div className="hs-ibuild" aria-hidden style={{
                  opacity: (1 - seg(burst, .55, .95)) * (1 - noText),
                  color: "#f2e8d5",
                  transform: `translate(calc(-50% + ${(-shrink * 33).toFixed(1)}vw), calc(-50% + ${((1 - e) * 74 - shrink * 33).toFixed(1)}vh)) scale(${(1 - shrink * .78).toFixed(3)})` }}>
                  I BUILD
                </div>
                <span className="hs-obj hs-obj-code" aria-hidden style={{
                  opacity: (1 - seg(burst, .4, .9)) * (1 - noText), color: "#e8a33d",
                  transform: `translate(${(shrink * 16).toFixed(1)}vw, ${((1 - e) * 48 - shrink * 12).toFixed(1)}vh) rotate(${(-8 + shrink * 26).toFixed(1)}deg)` }}>&lt;/&gt;</span>
                <span className="hs-obj hs-obj-crt" aria-hidden style={{
                  opacity: (1 - seg(burst, .35, .85)) * (1 - noText),
                  transform: `translate(${(-shrink * 3).toFixed(1)}vw, ${((1 - e) * 54 + shrink * 6).toFixed(1)}vh) rotate(${(-3 - shrink * 6).toFixed(1)}deg)` }}>
                  <b>&gt;_</b><i /><i /><i />
                </span>

                {/* clauses: letters in, keyword huge centre, shrink into accumulating line */}
                {PHRASES.map((ph, i) => {
                  const t = clauseT(i);
                  if (t < 0 || t > 1.02) return null;
                  const enter = ease(seg(t, i === 0 ? 0 : .22, i === 0 ? .42 : .58));
                  const holdK = ease(seg(t, .58, .7));
                  const settle = ease(seg(t, .7, .9));
                  const words = ph.t.split(" ");
                  const total = ph.t.replace(/ /g, "").length;
                  let li = 0;
                  return <div key={i} className="hs-phrase" aria-hidden style={{
                    color: ph.ink, opacity: (1 - settle) * (1 - finalT),
                    fontSize: ph.t.length > 24 ? "clamp(2rem,7.6vw,8rem)" : ph.t.length > 15 ? "clamp(2.4rem,9.6vw,10rem)" : "clamp(2.8rem,12.4vw,13rem)",
                    transform: `translate(-50%, calc(-46% + ${(-settle * 36).toFixed(1)}vh)) scale(${(1 - settle * .8).toFixed(3)})` }}>
                    {words.map((word, wi) => {
                      const isKey = word === ph.key;
                      return <span key={wi} className="hs-word" style={isKey ? {
                        color: ph.accent, display: "inline-block",
                        transform: `scale(${(1 + holdK * .22).toFixed(3)})` } : undefined}>
                        {word.split("").map((c, ci) => {
                          const idx = li++;
                          const lt = clamp01(enter * 1.6 - idx * .04);
                          const diag = i === 0 ? (1 - lt) : 0;
                          return <span key={ci} className={i === 0 ? "hs-diag" : "hs-mask"}><span className="hs-letter" style={{
                            transform: i === 0
                              ? `translateY(${((idx - total / 2) * diag * 4.2).toFixed(1)}vh) rotate(${(diag * -16).toFixed(1)}deg)`
                              : `translateY(${((1 - lt) * 112).toFixed(1)}%) rotate(${((1 - lt) * -8).toFixed(1)}deg)`,
                            opacity: lt }}>{c}</span></span>;
                        })}
                      </span>;
                    })}
                  </div>;
                })}

                {/* object pairs in corners per clause */}
                {PHRASES.map((ph, i) => {
                  const t = clauseT(i);
                  if (t < -.02 || t > 1) return null;
                  const pop = ease(seg(t, i === 0 ? .05 : .25, i === 0 ? .4 : .58));
                  const out = ease(seg(t, .72, .9));
                  const k = pop * (1 - out) * (1 - finalT);
                  return <div key={i} className="hs-bigobjs" aria-hidden>
                    {CLAUSE_OBJECTS[i].map((o, j) => (
                      <span key={j} className={`hs-bigobj ${j === 0 ? "pair-l" : "pair-r"} ${i % 2 ? "flip" : ""}`} style={{
                        opacity: k,
                        transform: `translate(${((1 - pop) * (j === 0 ? -34 : 34)).toFixed(1)}vw, ${((1 - pop) * 26 + out * -10).toFixed(1)}vh) rotate(${((1 - pop) * (j ? 34 : -34) + out * 18).toFixed(0)}deg) scale(${(.3 + k * .85).toFixed(2)})` }}>{o}</span>
                    ))}
                  </div>;
                })}

                {/* final lockup: full sentence, keywords accent, inline glyphs, hold */}
                <div className="hs-lockup" aria-hidden style={{
                  opacity: finalT, transform: `translate(-50%,-50%) scale(${lerp(.92, 1, finalT)})` }}>
                  <span>I build <b>products</b> that <b>work</b> <i>✳</i></span>
                  <span>in the <b>real</b> world — <i>↗</i></span>
                  <span><b>database</b> → <b>interface</b>, <i>●</i></span>
                  <span><b>motion</b> included, <i>✳</i></span>
                  <span>nothing decorative without a <b>job</b>.</span>
                </div>

                <div className="hs-floor" aria-hidden style={{ color: chrome, opacity: (p >= clauseStart ? 1 : 0) * (1 - finalT) }}>
                  <span>02</span><i><b style={{ transform: `scaleX(${clamp01((p - clauseStart) / (clauseLen * PHRASES.length))})` }} /></i>
                  <span>{String(Math.min(active + 1, PHRASES.length)).padStart(2, "0")} / 05 ✳</span>
                </div>
                <p className="h-sentence-meta" style={{ color: chrome, opacity: 1 - noText }}>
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
