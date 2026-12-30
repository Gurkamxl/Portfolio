"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const GITHUB = "https://github.com/Gurkamxl";
const GYM = "https://gym-v2-five.vercel.app";
const EMAIL = "gurkamal556880@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/gurkamal-preet-singh-410b91249";
const RESUME = "/Gurkamalpreet-Singh-Resume.pdf";
type GameId = "maze" | "snake" | "brick" | "memory" | "block" | "pong";
const GAMES: { id: GameId; n: string; title: string; line: string; keys: string }[] = [
  { id: "maze", n: "01", title: "Maze Chomper", line: "Eat every pellet. One ghost, no mercy, original maze.", keys: "arrows / WASD · d-pad on touch" },
  { id: "snake", n: "02", title: "Snake", line: "The classic. Longer every bite, faster every few.", keys: "arrows / WASD · d-pad on touch" },
  { id: "brick", n: "03", title: "Brick Breaker", line: "Paddle, ball, wall of bricks. Clear the wall.", keys: "← → or move pointer on the screen" },
  { id: "memory", n: "04", title: "House Memory", line: "Six pairs, face down. Fewest moves wins.", keys: "click / tap / Enter on a card" },
  { id: "block", n: "05", title: "Block Stack", line: "Stack the build. Clear lines, ship the release.", keys: "← → move · ↑ rotate · ↓ drop" },
  { id: "pong", n: "06", title: "Neon Pong", line: "You versus the house cat. First to five takes the coin.", keys: "↑ ↓ or move pointer on the screen" },
];
const TOUCH: Record<GameId, string> = {
  maze: "level: ~/world-03/maze · pellets are GS coins",
  snake: "tool: the terminal cursor, grown ambitious",
  brick: "project: every brick is a feature shipped",
  memory: "pairs: GS · { } · cloud · star · heart · gear",
  block: "stack: frontend, backend, data, cloud — in order",
  pong: "opponent: the cat. It has home advantage.",
};
const CAT = [
  "World three. I am pixel now. It suits me.",
  "Insert coin. Or don't — credits are free here.",
  "High scores save on this device. Beat your own ghost.",
  "The maze ghost has one job. Respect the hustle.",
  "Plus Ultra — clear a cabinet, then contact below.",
  "Six cabinets. Zero quarters required. House rules.",
  "I'll be back. For the high score.",
];
const MAZE = [
  "###################",
  "#........#........#",
  "#.##.###.#.###.##.#",
  "#.................#",
  "#.##.#.#####.#.##.#",
  "#....#...#...#....#",
  "####.###.#.###.####",
  "####.#.......#.####",
  "####.#.##.##.#.####",
  "#......#...#......#",
  "#.##.###.#.###.##.#",
  "#..#...........#..#",
  "##.#.#.#####.#.#.##",
  "#....#...#...#....#",
  "###################",
];
const DIRS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};
function loadHi(id: GameId) { try { return Number(localStorage.getItem(`gs-hi-${id}`) || 0); } catch { return 0; } }
function saveHi(id: GameId, v: number) { try { if (v > loadHi(id)) localStorage.setItem(`gs-hi-${id}`, String(v)); } catch {} }

const SHAPES = [
  [[1,1,1,1]], [[1,1],[1,1]], [[0,1,0],[1,1,1]], [[0,1,1],[1,1,0]],
  [[1,1,0],[0,1,1]], [[1,0,0],[1,1,1]], [[0,0,1],[1,1,1]],
];
function spawnBlock(s: any) {
  const kind = Math.floor(Math.random() * SHAPES.length);
  s.piece = { shape: SHAPES[kind].map(r => [...r]), x: 3, y: 0, kind: kind + 1 };
  return !blockHit(s, s.piece.shape, s.piece.x, s.piece.y);
}
function blockHit(s: any, shape: number[][], px: number, py: number) {
  return shape.some((row, dy) => row.some((v, dx) => v && (
    px + dx < 0 || px + dx >= 10 || py + dy >= 20 || (py + dy >= 0 && s.board[py + dy][px + dx]))));
}
const POSTERS: { kind: string; title: string; sub: string; line: string; bg: string; fg: string }[] = [
  { kind: "anime", title: "NEKO RONIN", sub: "anime · original", line: "“A cat with a sword and a deadline.”", bg: "#2b2350", fg: "#fabd2f" },
  { kind: "mecha", title: "STEEL SAMURAI", sub: "mecha · original", line: "“Giant robot. Bigger compile times.”", bg: "#14202e", fg: "#83a598" },
  { kind: "space", title: "LAST ORBIT", sub: "sci-fi film · original", line: "“Deploy on Friday. In space. Alone.”", bg: "#101826", fg: "#f2e8d5" },
  { kind: "noir", title: "MIDNIGHT DEBUG", sub: "noir film · original", line: "“The bug was inside the house all along.”", bg: "#1c1a17", fg: "#e8a33d" },
  { kind: "car", title: "V12 DREAMS", sub: "supercar poster", line: "“Horsepower is just uptime with noise.”", bg: "#2e1414", fg: "#fb4934" },
  { kind: "bike", title: "APEX RIDER", sub: "superbike poster", line: "“Lean into the corner. Ship the corner.”", bg: "#12241c", fg: "#b8bb26" },
  { kind: "sneaker", title: "AIR GS-01", sub: "sneaker drop", line: "“Limited edition. Unlimited stand-ups.”", bg: "#f2e8d5", fg: "#a03d1c" },
  { kind: "watch", title: "CHRONO 03", sub: "watch poster", line: "“Time is the only non-renewable resource.”", bg: "#191919", fg: "#fabd2f" },
  { kind: "setup", title: "BATTLE STATION", sub: "gaming setup", line: "“Three monitors. One honest keyboard.”", bg: "#16122b", fg: "#d3869b" },
  { kind: "music", title: "VINYL CLUB", sub: "music poster", line: "“Side A: focus. Side B: ship.”", bg: "#26162b", fg: "#fe8019" },
  { kind: "fashion", title: "STREET TAILOR", sub: "fashion poster", line: "“Clean fit. Cleaner code.”", bg: "#e8dcc2", fg: "#2b2350" },
  { kind: "pinup", title: "GOLDEN HOUR", sub: "pin-up study · tasteful", line: "“Classic poster art, kept classy.”", bg: "#3a1f2b", fg: "#f2c14e" },
  { kind: "neon", title: "GS NEON", sub: "neon sign", line: "“Open late. Building later.”", bg: "#0d1420", fg: "#8ec07c" },
  { kind: "figure", title: "COLLECTOR No.03", sub: "collectible figure", line: "“Mint in box. Like production, untouched.”", bg: "#20242e", fg: "#83a598" },
  { kind: "skate", title: "DECK CHECK", sub: "skate poster", line: "“Fall seven times, deploy the eighth.”", bg: "#2b1d10", fg: "#fe8019" },
  { kind: "cat", title: "PIXEL CAT", sub: "house mascot", line: "“The real senior engineer.”", bg: "#1a1428", fg: "#f2e8d5" },
];
function PosterArt({ kind, fg }: { kind: string; fg: string }) {
  const c = fg;
  return (
    <svg viewBox="0 0 200 240" className="r-poster-art" aria-hidden>
      {kind === "anime" && <><circle cx="100" cy="86" r="52" fill={c} opacity=".9"/><path d="M58 62 L44 18 L84 44 M142 62 L156 18 L116 44" fill={c}/><circle cx="82" cy="84" r="6" fill="#14101f"/><circle cx="118" cy="84" r="6" fill="#14101f"/><path d="M88 108 Q100 116 112 108" stroke="#14101f" strokeWidth="5" fill="none"/><path d="M30 210 L170 150" stroke={c} strokeWidth="7"/><path d="M150 138 L178 128 L164 158 Z" fill={c}/></>}
      {kind === "mecha" && <><rect x="62" y="34" width="76" height="62" fill="none" stroke={c} strokeWidth="7"/><path d="M100 34 L100 12 M62 52 L30 34 M138 52 L170 34" stroke={c} strokeWidth="7"/><circle cx="84" cy="66" r="7" fill={c}/><circle cx="116" cy="66" r="7" fill={c}/><path d="M52 210 L76 110 L124 110 L148 210 M76 150 L124 150" stroke={c} strokeWidth="9" fill="none"/></>}
      {kind === "space" && <><circle cx="100" cy="104" r="46" fill="none" stroke={c} strokeWidth="6"/><ellipse cx="100" cy="104" rx="86" ry="24" fill="none" stroke={c} strokeWidth="5" transform="rotate(-16 100 104)"/><circle cx="42" cy="44" r="4" fill={c}/><circle cx="164" cy="58" r="5" fill={c}/><circle cx="150" cy="186" r="4" fill={c}/><path d="M70 196 L100 168 L130 196" stroke={c} strokeWidth="6" fill="none"/></>}
      {kind === "noir" && <><circle cx="100" cy="78" r="34" fill={c}/><path d="M38 92 L162 92 L146 70 L54 70 Z" fill="#14101f"/><path d="M56 210 L76 124 L124 124 L144 210" fill={c} opacity=".85"/><path d="M100 124 L92 168 L100 196 L108 168 Z" fill="#14101f"/></>}
      {kind === "car" && <><path d="M18 158 Q34 122 78 112 L112 84 Q150 78 168 112 Q188 122 186 158 L172 158 A20 20 0 0 0 132 158 L76 158 A20 20 0 0 0 36 158 Z" fill={c}/><circle cx="56" cy="160" r="17" fill="#14101f" stroke={c} strokeWidth="5"/><circle cx="152" cy="160" r="17" fill="#14101f" stroke={c} strokeWidth="5"/><path d="M84 112 L110 90 L138 112 Z" fill="#14101f" opacity=".65"/><path d="M14 196 L186 196" stroke={c} strokeWidth="5"/></>}
      {kind === "bike" && <><circle cx="48" cy="172" r="34" fill="#0d1410" stroke={c} strokeWidth="13"/><circle cx="158" cy="172" r="34" fill="#0d1410" stroke={c} strokeWidth="13"/><circle cx="48" cy="172" r="9" fill={c}/><circle cx="158" cy="172" r="9" fill={c}/><path d="M48 172 L88 128 L118 150 L96 172 Z" fill={c} opacity=".55"/><path d="M62 138 Q92 96 132 100 L168 126 Q178 142 158 148 L104 154 Q72 154 62 138Z" fill={c}/><path d="M132 100 L158 172 M118 108 L92 150" stroke={c} strokeWidth="10"/><path d="M78 112 Q104 72 140 78 L154 96 Q122 104 96 124Z" fill="#f2e8d5"/><circle cx="146" cy="66" r="19" fill="#f2e8d5"/><path d="M132 60 Q150 52 164 64 L146 72Z" fill="#12241c"/><path d="M96 124 L118 148 M58 158 L96 158" stroke="#f2e8d5" strokeWidth="8"/><path d="M14 216 L188 216" stroke={c} strokeWidth="5" strokeDasharray="16 10"/></>}
      {kind === "sneaker" && <><path d="M22 158 L74 158 L118 104 Q138 92 152 112 L182 138 Q190 158 176 164 L28 172 Q16 168 22 158Z" fill={c}/><path d="M22 176 L184 176" stroke={c} strokeWidth="9"/><path d="M96 126 L118 140 M110 112 L132 126" stroke="#f2e8d5" strokeWidth="6"/></>}
      {kind === "watch" && <><rect x="84" y="8" width="32" height="224" fill={c} opacity=".35"/><circle cx="100" cy="120" r="62" fill="#14101f" stroke={c} strokeWidth="8"/><path d="M100 120 L100 82 M100 120 L128 134" stroke={c} strokeWidth="7"/><circle cx="100" cy="120" r="7" fill={c}/>{[0,90,180,270].map(a=><circle key={a} cx={100+48*Math.sin(a*Math.PI/180)} cy={120-48*Math.cos(a*Math.PI/180)} r="4" fill={c}/>)}</>}
      {kind === "setup" && <><rect x="22" y="52" width="70" height="48" fill="none" stroke={c} strokeWidth="6"/><rect x="108" y="52" width="70" height="48" fill="none" stroke={c} strokeWidth="6"/><rect x="62" y="112" width="76" height="52" fill="none" stroke={c} strokeWidth="6"/><path d="M34 196 L166 196 M48 210 L152 210" stroke={c} strokeWidth="7"/><circle cx="100" cy="138" r="12" fill={c}/></>}
      {kind === "music" && <><circle cx="100" cy="116" r="76" fill="#14101f" stroke={c} strokeWidth="6"/><circle cx="100" cy="116" r="52" fill="none" stroke={c} strokeWidth="3" opacity=".6"/><circle cx="100" cy="116" r="26" fill={c}/><circle cx="100" cy="116" r="6" fill="#14101f"/><path d="M152 30 L178 96" stroke={c} strokeWidth="7"/></>}
      {kind === "fashion" && <><path d="M72 34 L100 58 L128 34 L150 66 L128 82 L128 206 L72 206 L72 82 L50 66 Z" fill={c}/><path d="M100 58 L100 206" stroke="#e8dcc2" strokeWidth="5"/><circle cx="100" cy="96" r="5" fill="#e8dcc2"/><circle cx="100" cy="126" r="5" fill="#e8dcc2"/></>}
      {kind === "pinup" && <><circle cx="100" cy="112" r="82" fill={c} opacity=".22"/><circle cx="100" cy="52" r="20" fill={c}/><path d="M84 44 Q100 22 118 42 Q128 66 112 76 Q126 96 118 122 L136 188 Q100 206 64 188 L84 122 Q74 94 88 76 Q72 64 84 44Z" fill={c}/><path d="M64 188 Q100 172 136 188 L142 206 Q100 222 58 206Z" fill="#14101f" opacity=".35"/></>}
      {kind === "neon" && <><rect x="24" y="44" width="152" height="152" fill="none" stroke={c} strokeWidth="5"/><text x="100" y="128" textAnchor="middle" fontSize="58" fontWeight="900" fill="none" stroke={c} strokeWidth="2">GS</text><path d="M44 164 L156 164" stroke={c} strokeWidth="4"/></>}
      {kind === "figure" && <><rect x="48" y="24" width="104" height="192" fill="none" stroke={c} strokeWidth="6"/><circle cx="100" cy="78" r="26" fill={c}/><path d="M66 196 L82 116 L118 116 L134 196 M82 142 L118 142" stroke={c} strokeWidth="10" fill="none"/><path d="M48 44 L152 44" stroke={c} strokeWidth="4"/></>}
      {kind === "skate" && <><path d="M24 150 Q100 178 176 150 L176 166 Q100 194 24 166Z" fill={c}/><circle cx="62" cy="186" r="12" fill="#14101f" stroke={c} strokeWidth="5"/><circle cx="140" cy="186" r="12" fill="#14101f" stroke={c} strokeWidth="5"/><path d="M52 118 L148 84" stroke={c} strokeWidth="7"/><circle cx="100" cy="72" r="16" fill={c}/></>}
      {kind === "cat" && <><path d="M52 78 L40 30 L84 58 M148 78 L160 30 L116 58" fill={c}/><circle cx="100" cy="112" r="62" fill={c}/><circle cx="78" cy="106" r="7" fill="#14101f"/><circle cx="122" cy="106" r="7" fill="#14101f"/><path d="M88 134 Q100 142 112 134 M30 122 L64 128 M170 122 L136 128" stroke="#14101f" strokeWidth="5" fill="none"/></>}
    </svg>
  );
}
export default function RetroWorld({ onBack }: { onBack: () => void }) {
  const [game, setGame] = useState<GameId>("maze");
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [hi, setHi] = useState<Record<GameId, number>>({ maze: 0, snake: 0, brick: 0, memory: 0, block: 0, pong: 0 });
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("press start — or just press an arrow key");
  const [catIdx, setCatIdx] = useState(0);
  const [credits, setCredits] = useState(0);
  const [music, setMusic] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [inside, setInside] = useState(false);
  const [entering, setEntering] = useState(false);
  const [poster, setPoster] = useState<number | null>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [leaving, setLeaving] = useState<"" | "skip" | "exit">("");
  const [form, setForm] = useState({ name:"", email:"", kind:"A role / job", detail:"", message:"" });
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [sentNote, setSentNote] = useState("");
  const [showResume, setShowResume] = useState(false);
  const [ist, setIst] = useState("");
  useEffect(()=>{ const el=document.getElementById("contact"); if(!el) return;
    const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting) setLetterOpen(true); }),{threshold:0,rootMargin:"0px 0px -18% 0px"});
    io.observe(el); return ()=>io.disconnect(); },[]);
  /* bridge choreography + contact reveals, scrubbed by scroll */
  useEffect(()=>{ let raf=0;
    const f=()=>{ raf=0;
      const b=document.querySelector<HTMLElement>(".r-bridge");
      if(b){ const r=b.getBoundingClientRect(); const p=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height-innerHeight))); b.style.setProperty("--bp",p.toFixed(3)); }
      const c=document.getElementById("contact");
      if(c){ const r=c.getBoundingClientRect(); c.style.setProperty("--cpar",Math.min(1,Math.max(0,(innerHeight-r.top)/Math.max(1,r.height))).toFixed(3)); }
    };
    const on=()=>{ if(!raf) raf=requestAnimationFrame(f); };
    f(); addEventListener("scroll",on,{passive:true}); addEventListener("resize",on);
    const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }),{threshold:.12,rootMargin:"0px 0px -6% 0px"});
    document.querySelectorAll(".c-reveal").forEach(el=>io.observe(el));
    return ()=>{ removeEventListener("scroll",on); removeEventListener("resize",on); io.disconnect(); if(raf) cancelAnimationFrame(raf); }; },[]);
  useEffect(()=>{ const f=()=>setIst(new Date().toLocaleTimeString("en-IN",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit"}));
    f(); const t=setInterval(f,30000); return ()=>clearInterval(t); },[]);
  const draftText=()=>`Name: ${form.name}\nEmail: ${form.email}\nAbout: ${form.kind}${form.detail?` — ${form.detail}`:""}\n\n${form.message}`;
  const validate=()=>{ const e:Record<string,string>={};
    if(form.name.trim().length<2) e.name="Your name, please — the cat insists on introductions.";
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email="That email looks off — check it once.";
    if(form.message.trim().length<10) e.message="A line or two more — what are we building?";
    setErrors(e); return Object.keys(e).length===0; };
  const sendDraft=()=>{ if(!validate()){ setSentNote(""); return; }
    const subject=encodeURIComponent(`${form.kind} — ${form.name}`);
    window.location.href=`mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(draftText())}`;
    setSentNote(`Draft opened in your mail app, addressed to ${EMAIL} — hit send and it lands with me.`); };
  const copyDraft=async()=>{ if(!validate()) return;
    try{ await navigator.clipboard.writeText(draftText()); setSentNote("Copied. Paste it anywhere — GitHub, mail, carrier pigeon."); }
    catch{ setSentNote("Copy blocked by the browser — select the message text and copy manually."); } };
  const arcadeRef = useRef<HTMLHeadingElement>(null);
  const gateTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [toast, setToast] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const stateRef = useRef<any>(null);
  const dirRef = useRef<[number, number]>([1, 0]);
  const wantRef = useRef<[number, number]>([1, 0]);
  const paddleRef = useRef(0.5);
  const pongYRef = useRef(0.5);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode; timer: ReturnType<typeof setInterval> } | null>(null);
  const konamiAt = useRef(0);
  const scoreRef = useRef(0);
  const stopMusicRef = useRef<(() => void) | null>(null);
  /* memory */
  const [cards, setCards] = useState<{ sym: string; open: boolean; done: boolean }[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => { setHi({ maze: loadHi("maze"), snake: loadHi("snake"), brick: loadHi("brick"), memory: loadHi("memory"), block: loadHi("block"), pong: loadHi("pong") }); }, []);

  /* optional world: gate first, arcade only renders after entering.
     Scrolling past the gate lands on Contact — that is the skip. */
  const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  /* Re-entry must land on the arcade heading every time: the room mounts/
     unmounts (layout shifts under a smooth scroll), so jump instantly and
     re-assert after layout settles instead of one smooth scrollIntoView. */
  const scrollToArcade = useCallback(() => {
    const jump = () => { const el = arcadeRef.current ?? document.getElementById("arcade-heading");
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 84, behavior: "auto" }); };
    requestAnimationFrame(jump);
    [60, 260, 750].forEach(ms => gateTimers.current.push(setTimeout(jump, ms)));
  }, []);
  const enterArcade = () => {
    if (entering) return;
    setCredits(c => c + 1);
    if (inside) { scrollToArcade(); return; }
    setEntering(true);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    gateTimers.current.push(setTimeout(() => {
      setInside(true); setEntering(false);
      scrollToArcade();
      if (!reduced) {
        setWelcome(true);
        gateTimers.current.push(setTimeout(() => setLifting(true), 1500));
        gateTimers.current.push(setTimeout(() => { setWelcome(false); setLifting(false); }, 2200));
      }
    }, reduced ? 60 : 1050));
  };
  /* Retro -> Contact: arcade lights dim, pixel doors close over the
     screen, then dissolve into dawn as the sealed letter opens.
     Same choreography for skip-gate and exit-door; reduced motion jumps. */
  const goContact = (mode: "skip" | "exit") => {
    setPlaying(false); setPaused(false); stopMusicRef.current?.();
    const jump = () => { const el = document.getElementById("contact");
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "auto" }); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { jump(); setLetterOpen(true); return; }
    if (leaving) return;
    setLeaving(mode); setLetterOpen(false);
    gateTimers.current.push(setTimeout(jump, 950));
    gateTimers.current.push(setTimeout(() => setLetterOpen(true), 1250));
    gateTimers.current.push(setTimeout(() => setLeaving(""), 2250));
  };
  const skipArcade = () => goContact("skip");
  const exitArcade = () => goContact("exit");
  const backToGate = () => { setPlaying(false); setPaused(false); stopMusicRef.current?.(); setInside(false);
    const jump = () => { const el = document.getElementById("retro");
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "auto" }); };
    requestAnimationFrame(jump); [60, 260].forEach(ms => gateTimers.current.push(setTimeout(jump, ms))); };
  const skipWelcome = () => { setLifting(true); setTimeout(() => { setWelcome(false); setLifting(false); }, 520); };
  useEffect(() => () => gateTimers.current.forEach(clearTimeout), []);
  useEffect(() => { if (new URLSearchParams(location.search).has("arcade")) setInside(true); }, []);
  useEffect(() => {
    if (poster === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setPoster(null);
      if (e.key === "ArrowRight") setPoster(v => v === null ? v : (v + 1) % POSTERS.length);
      if (e.key === "ArrowLeft") setPoster(v => v === null ? v : (v - 1 + POSTERS.length) % POSTERS.length); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [poster]);

  const showToast = (t: string) => { setToast(t); setTimeout(() => setToast(""), 3200); };
  const bumpHi = useCallback((id: GameId, v: number) => {
    saveHi(id, v); setHi(h => ({ ...h, [id]: Math.max(h[id], v) }));
  }, []);
  /* One score path for every cabinet: a ref (no stale closures, no side
     effects inside state updaters). HI is the stored best only — it updates
     live as the score passes it, except Memory, whose HI is saved only on
     a finished board so an unfinished provisional score never reads as HI. */
  const addScore = useCallback((id: GameId, delta: number, saveBest = true) => {
    scoreRef.current += delta; setScore(scoreRef.current);
    if (saveBest) bumpHi(id, scoreRef.current);
  }, [bumpHi]);

  const initMaze = useCallback(() => {
    const pellets = new Set<string>();
    MAZE.forEach((row, y) => row.split("").forEach((c, x) => { if (c === ".") pellets.add(`${x},${y}`); }));
    stateRef.current = { px: 9, py: 11, gx: 9, gy: 7, pellets, tick: 0 };
    dirRef.current = [1, 0]; wantRef.current = [1, 0];
  }, []);
  const initSnake = useCallback(() => {
    stateRef.current = { body: [[10, 10], [9, 10], [8, 10]], food: [15, 10], tick: 0 };
    dirRef.current = [1, 0]; wantRef.current = [1, 0];
  }, []);
  const initBrick = useCallback(() => {
    const bricks: boolean[] = Array(8 * 5).fill(true);
    stateRef.current = { bx: 240, by: 300, vx: 3.2, vy: -3.6, bricks };
    paddleRef.current = 0.5;
  }, []);
  const initMemory = useCallback(() => {
    const syms = ["GS", "{ }", "☁", "★", "♥", "⚙"];
    const deck = [...syms, ...syms].map(sym => ({ sym, open: false, done: false }));
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    setCards(deck); setPicked([]); setMoves(0);
  }, []);

  const initBlock = useCallback(() => {
    stateRef.current = { board: Array.from({ length: 20 }, () => Array(10).fill(0)), piece: null, lines: 0 };
    spawnBlock(stateRef.current);
  }, []);
  const initPong = useCallback(() => {
    stateRef.current = { bx: 240, by: 200, vx: 3.4, vy: 2.2, ai: 0.5, mine: 0, theirs: 0 };
    pongYRef.current = 0.5;
  }, []);

  const start = useCallback((g: GameId = game) => {
    scoreRef.current = 0; setScore(0); setLives(3); setPlaying(true); setPaused(false); setStarted(true);
    if (g === "maze") { initMaze(); setStatus("eat every pellet — ghost is hunting"); }
    if (g === "snake") { initSnake(); setStatus("eat, grow, do not bite yourself"); }
    if (g === "brick") { initBrick(); setStatus("clear the wall — do not drop the ball"); }
    if (g === "memory") { initMemory(); setStatus("find the six pairs"); }
    if (g === "block") { initBlock(); setStatus("stack clean — clear lines to ship"); }
    if (g === "pong") { initPong(); setStatus("first to five — the cat is warmed up"); }
  }, [game, initMaze, initSnake, initBrick, initMemory, initBlock, initPong]);

  const pickGame = (g: GameId) => { setGame(g); setPlaying(false); setPaused(false); setStarted(false); scoreRef.current = 0; setScore(0); setLives(3); setStatus("press start — or just press an arrow key");
    if (g === "maze") initMaze(); else if (g === "snake") initSnake(); else if (g === "brick") initBrick();
    else if (g === "block") initBlock(); else if (g === "pong") initPong(); else initMemory(); };

  const togglePause = () => {
    if (playing) { setPlaying(false); setPaused(true); setStatus("paused — press resume when ready"); }
    else if (paused) { setPaused(false); setPlaying(true); setStatus("back in — good luck"); }
    else start();
  };

  /* ---- canvas games loop ---- */
  useEffect(() => {
    if (game === "memory") return;
    if (!stateRef.current || (game === "block" && !stateRef.current.board) || (game === "pong" && stateRef.current.mine === undefined)
      || (game === "maze" && !stateRef.current.pellets) || (game === "snake" && !stateRef.current.body) || (game === "brick" && !stateRef.current.bricks)) {
      if (game === "maze") initMaze(); else if (game === "snake") initSnake(); else if (game === "block") initBlock();
      else if (game === "pong") initPong(); else initBrick(); }
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let raf = 0, last = 0;
    const wall = (x: number, y: number) => MAZE[y]?.[x] === "#" || x < 0 || y < 0 || x >= 19 || y >= 15;

    const drawMaze = () => {
      const s = stateRef.current, W = cv.width, H = cv.height, cw = W / 19, ch = H / 15;
      ctx.fillStyle = "#14101f"; ctx.fillRect(0, 0, W, H);
      MAZE.forEach((row, y) => row.split("").forEach((c, x) => {
        if (c === "#") { ctx.fillStyle = "#2b2350"; ctx.fillRect(x * cw + 1, y * ch + 1, cw - 2, ch - 2);
          ctx.fillStyle = "#463a7d"; ctx.fillRect(x * cw + 1, y * ch + 1, cw - 2, 3); }
      }));
      ctx.fillStyle = "#f2e8d5";
      s.pellets.forEach((p: string) => { const [x, y] = p.split(",").map(Number);
        ctx.beginPath(); ctx.arc(x * cw + cw / 2, y * ch + ch / 2, 2.6, 0, Math.PI * 2); ctx.fill(); });
      /* chomper */
      const cx = s.px * cw + cw / 2, cy = s.py * ch + ch / 2, mouth = 0.25 + Math.abs(Math.sin(Date.now() / 90)) * 0.35;
      const ang = Math.atan2(dirRef.current[1], dirRef.current[0]);
      ctx.fillStyle = "#fabd2f"; ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, cw * 0.42, ang + mouth, ang + Math.PI * 2 - mouth); ctx.closePath(); ctx.fill();
      /* ghost */
      const gx = s.gx * cw, gy = s.gy * ch;
      ctx.fillStyle = "#fb4934";
      ctx.beginPath(); ctx.arc(gx + cw / 2, gy + ch * 0.45, cw * 0.4, Math.PI, 0);
      ctx.lineTo(gx + cw * 0.9, gy + ch * 0.92); ctx.lineTo(gx + cw * 0.7, gy + ch * 0.78);
      ctx.lineTo(gx + cw * 0.5, gy + ch * 0.92); ctx.lineTo(gx + cw * 0.3, gy + ch * 0.78);
      ctx.lineTo(gx + cw * 0.1, gy + ch * 0.92); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(gx + cw * 0.38, gy + ch * 0.42, 3.4, 0, Math.PI * 2); ctx.arc(gx + cw * 0.62, gy + ch * 0.42, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#14101f";
      ctx.beginPath(); ctx.arc(gx + cw * 0.38, gy + ch * 0.45, 1.8, 0, Math.PI * 2); ctx.arc(gx + cw * 0.62, gy + ch * 0.45, 1.8, 0, Math.PI * 2); ctx.fill();
    };
    const stepMaze = () => {
      const s = stateRef.current; s.tick++;
      const [wx, wy] = wantRef.current;
      if (!wall(s.px + wx, s.py + wy)) dirRef.current = [wx, wy];
      const [dx, dy] = dirRef.current;
      if (!wall(s.px + dx, s.py + dy)) { s.px += dx; s.py += dy; }
      const key = `${s.px},${s.py}`;
      if (s.pellets.has(key)) { s.pellets.delete(key); addScore("maze", 10);
        if (s.pellets.size === 0) { setPlaying(false); setStatus("maze cleared. Plus Ultra."); addScore("maze", 500); return; } }
      if (s.tick % 2 === 0) { /* ghost hunts, slightly slower */
        const opts = [[0,-1],[0,1],[-1,0],[1,0]].filter(([ox, oy]) => !wall(s.gx + ox, s.gy + oy));
        opts.sort((a, b) => (Math.abs(s.gx + a[0] - s.px) + Math.abs(s.gy + a[1] - s.py)) - (Math.abs(s.gx + b[0] - s.px) + Math.abs(s.gy + b[1] - s.py)));
        const pick = Math.random() < 0.82 ? opts[0] : opts[Math.floor(Math.random() * opts.length)];
        if (pick) { s.gx += pick[0]; s.gy += pick[1]; }
      }
      if (s.gx === s.px && s.gy === s.py) {
        setLives(v => { const n = v - 1;
          if (n <= 0) { setPlaying(false); setStatus("game over — the ghost sends its regards"); }
          else setStatus(`${n} ${n === 1 ? "life" : "lives"} left — run smarter`);
          return Math.max(0, n); });
        s.px = 9; s.py = 11; s.gx = 9; s.gy = 7; dirRef.current = [1, 0]; wantRef.current = [1, 0];
      }
    };
    const drawSnake = () => {
      const s = stateRef.current, W = cv.width, cw = W / 20, ch = cv.height / 20;
      ctx.fillStyle = "#101a14"; ctx.fillRect(0, 0, W, cv.height);
      ctx.strokeStyle = "rgba(184,187,38,.08)"; ctx.lineWidth = 1;
      for (let i = 1; i < 20; i++) { ctx.beginPath(); ctx.moveTo(i * cw, 0); ctx.lineTo(i * cw, cv.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * ch); ctx.lineTo(W, i * ch); ctx.stroke(); }
      ctx.fillStyle = "#fb4934";
      ctx.beginPath(); ctx.arc(s.food[0] * cw + cw / 2, s.food[1] * ch + ch / 2, cw * 0.34, 0, Math.PI * 2); ctx.fill();
      s.body.forEach(([x, y]: number[], i: number) => {
        ctx.fillStyle = i === 0 ? "#b8bb26" : `rgba(184,187,38,${Math.max(.35, 1 - i * .04)})`;
        ctx.fillRect(x * cw + 1.5, y * ch + 1.5, cw - 3, ch - 3);
      });
      const [hx, hy] = s.body[0]; ctx.fillStyle = "#101a14";
      ctx.fillRect(hx * cw + cw * .3, hy * ch + ch * .32, 3, 3); ctx.fillRect(hx * cw + cw * .62, hy * ch + ch * .32, 3, 3);
    };
    const stepSnake = () => {
      const s = stateRef.current;
      const [wx, wy] = wantRef.current, [dx, dy] = dirRef.current;
      if (!(wx === -dx && wy === -dy)) dirRef.current = [wx, wy];
      const head = [s.body[0][0] + dirRef.current[0], s.body[0][1] + dirRef.current[1]];
      if (head[0] < 0 || head[1] < 0 || head[0] >= 20 || head[1] >= 20 || s.body.some(([x, y]: number[]) => x === head[0] && y === head[1])) {
        setPlaying(false); setStatus("game over — walls and tails are undefeated"); return;
      }
      s.body.unshift(head);
      if (head[0] === s.food[0] && head[1] === s.food[1]) {
        addScore("snake", 10);
        let f: number[]; do { f = [Math.floor(Math.random() * 20), Math.floor(Math.random() * 20)]; }
        while (s.body.some(([x, y]: number[]) => x === f[0] && y === f[1]));
        s.food = f;
      } else s.body.pop();
    };
    const drawBrick = () => {
      const s = stateRef.current, W = cv.width, H = cv.height;
      ctx.fillStyle = "#16121f"; ctx.fillRect(0, 0, W, H);
      const cols = ["#fb4934", "#fe8019", "#fabd2f", "#b8bb26", "#83a598"];
      s.bricks.forEach((alive: boolean, i: number) => { if (!alive) return;
        const col = i % 8, row = Math.floor(i / 8);
        ctx.fillStyle = cols[row]; ctx.fillRect(24 + col * 55, 36 + row * 24, 50, 18);
        ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(24 + col * 55, 36 + row * 24, 50, 4); });
      const pw = 84, px = paddleRef.current * (W - pw);
      ctx.fillStyle = "#f2e8d5"; ctx.fillRect(px, H - 26, pw, 10);
      ctx.fillStyle = "#fabd2f"; ctx.beginPath(); ctx.arc(s.bx, s.by, 7, 0, Math.PI * 2); ctx.fill();
    };
    const stepBrick = () => {
      const s = stateRef.current, W = cv.width, H = cv.height;
      s.bx += s.vx; s.by += s.vy;
      if (s.bx < 8 || s.bx > W - 8) s.vx *= -1;
      if (s.by < 8) s.vy = Math.abs(s.vy);
      const pw = 84, px = paddleRef.current * (W - pw);
      if (s.vy > 0 && s.by > H - 36 && s.by < H - 14 && s.bx > px - 6 && s.bx < px + pw + 6) {
        s.vy = -Math.abs(s.vy) * 1.015;
        s.vx += ((s.bx - (px + pw / 2)) / (pw / 2)) * 1.6;
        s.vx = Math.max(-6, Math.min(6, s.vx));
      }
      s.bricks.forEach((alive: boolean, i: number) => { if (!alive) return;
        const col = i % 8, row = Math.floor(i / 8), x = 24 + col * 55, y = 36 + row * 24;
        if (s.bx > x - 6 && s.bx < x + 56 && s.by > y - 6 && s.by < y + 24) {
          s.bricks[i] = false; s.vy *= -1;
          addScore("brick", 25);
          if (s.bricks.every((b: boolean) => !b)) { setPlaying(false); setStatus("wall cleared. The bricks send a postcard."); }
        } });
      if (s.by > H + 10) {
        setLives(v => { const n = v - 1;
          if (n <= 0) { setPlaying(false); setStatus("game over — gravity remains champion"); }
          else setStatus(`${n} ${n === 1 ? "ball" : "balls"} left`);
          return Math.max(0, n); });
        s.bx = W / 2; s.by = H - 90; s.vx = 3.2 * (Math.random() < .5 ? -1 : 1); s.vy = -3.6;
      }
    };

    const BCOL = ["", "#83a598", "#fabd2f", "#d3869b", "#b8bb26", "#fb4934", "#fe8019", "#8ec07c"];
    const drawBlock = () => {
      const s = stateRef.current, W = cv.width, H = cv.height, cell = 19, ox = (W - cell * 10) / 2, oy = 8;
      ctx.fillStyle = "#12101f"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(242,232,213,.35)"; ctx.strokeRect(ox - 3, oy - 3, cell * 10 + 6, cell * 20 + 6);
      const cellDraw = (x: number, y: number, k: number) => { ctx.fillStyle = BCOL[k];
        ctx.fillRect(ox + x * cell + 1, oy + y * cell + 1, cell - 2, cell - 2);
        ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(ox + x * cell + 1, oy + y * cell + 1, cell - 2, 4); };
      s.board.forEach((row: number[], y: number) => row.forEach((k, x) => { if (k) cellDraw(x, y, k); }));
      if (s.piece) s.piece.shape.forEach((row: number[], dy: number) => row.forEach((v, dx) => {
        if (v && s.piece.y + dy >= 0) cellDraw(s.piece.x + dx, s.piece.y + dy, s.piece.kind); }));
      ctx.fillStyle = "#8f81ad"; ctx.font = "11px monospace";
      ctx.fillText(`lines ${s.lines}`, 18, 40); ctx.fillText("GS", W - 44, 40);
      ctx.fillText("ship it", 18, H - 18);
    };
    const lockBlock = () => {
      const s = stateRef.current, pc = s.piece;
      pc.shape.forEach((row: number[], dy: number) => row.forEach((v, dx) => {
        if (v && pc.y + dy >= 0) s.board[pc.y + dy][pc.x + dx] = pc.kind; }));
      const kept = s.board.filter((row: number[]) => row.some(k => !k));
      const cleared = 20 - kept.length;
      while (kept.length < 20) kept.unshift(Array(10).fill(0));
      s.board = kept; s.lines += cleared;
      if (cleared) { const pts = [0, 100, 300, 500, 800][cleared];
        addScore("block", pts);
        setStatus(cleared >= 4 ? "four lines — release shipped. Plus Ultra." : `${cleared} line${cleared > 1 ? "s" : ""} cleared`); }
      if (!spawnBlock(s)) { setPlaying(false); setStatus("game over — the stack reached production"); }
    };
    const stepBlock = () => { const s = stateRef.current; if (!s.piece) return;
      if (!blockHit(s, s.piece.shape, s.piece.x, s.piece.y + 1)) s.piece.y++; else lockBlock(); };
    const drawPong = () => {
      const s = stateRef.current, W = cv.width, H = cv.height;
      ctx.fillStyle = "#0d1420"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(142,192,124,.35)"; ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#8ec07c"; ctx.font = "700 34px monospace"; ctx.textAlign = "center";
      ctx.fillText(String(s.mine), W / 2 - 52, 48); ctx.fillText(String(s.theirs), W / 2 + 52, 48);
      ctx.font = "10px monospace"; ctx.fillStyle = "#8f81ad";
      ctx.fillText("YOU", W / 2 - 52, 66); ctx.fillText("CAT", W / 2 + 52, 66); ctx.textAlign = "left";
      const ph = 74;
      ctx.fillStyle = "#fabd2f"; ctx.fillRect(16, pongYRef.current * (H - ph), 10, ph);
      ctx.fillStyle = "#d3869b"; ctx.fillRect(W - 26, s.ai * (H - ph), 10, ph);
      ctx.fillStyle = "#f2e8d5"; ctx.beginPath(); ctx.arc(s.bx, s.by, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#14101f"; ctx.font = "700 8px monospace"; ctx.fillText("G", s.bx - 2.5, s.by + 3);
    };
    const stepPong = () => {
      const s = stateRef.current, W = cv.width, H = cv.height, ph = 74;
      s.bx += s.vx; s.by += s.vy;
      if (s.by < 8 || s.by > H - 8) s.vy *= -1;
      const aiTarget = Math.max(0, Math.min(1, (s.by - ph / 2) / (H - ph)));
      s.ai += Math.max(-0.016, Math.min(0.016, aiTarget - s.ai));
      const my = pongYRef.current * (H - ph), ay = s.ai * (H - ph);
      if (s.vx < 0 && s.bx < 34 && s.bx > 18 && s.by > my - 6 && s.by < my + ph + 6) {
        s.vx = Math.abs(s.vx) * 1.04; s.vy += ((s.by - (my + ph / 2)) / (ph / 2)) * 1.8; }
      if (s.vx > 0 && s.bx > W - 34 && s.bx < W - 18 && s.by > ay - 6 && s.by < ay + ph + 6) {
        s.vx = -Math.abs(s.vx) * 1.04; s.vy += ((s.by - (ay + ph / 2)) / (ph / 2)) * 1.8; }
      s.vy = Math.max(-6, Math.min(6, s.vy));
      if (s.bx < -10 || s.bx > W + 10) {
        if (s.bx > W + 10) { s.mine++; addScore("pong", 100);
          setStatus(s.mine >= 5 ? "you beat the cat. It demands a rematch." : `point to you — ${s.mine} : ${s.theirs}`); }
        else { s.theirs++; setLives(Math.max(0, 5 - s.theirs));
          setStatus(s.theirs >= 5 ? "game over — the cat keeps the coin" : `cat scores — ${s.mine} : ${s.theirs}`); }
        if (s.mine >= 5 || s.theirs >= 5) { setPlaying(false); return; }
        s.bx = W / 2; s.by = H / 2; s.vx = 3.4 * (Math.random() < .5 ? -1 : 1); s.vy = 2.2 * (Math.random() < .5 ? -1 : 1);
      }
    };

    let vis = true;
    const vio = new IntersectionObserver(([e]) => { vis = e.isIntersecting;
      if (vis && !raf) raf = requestAnimationFrame(loop); }, { threshold: .02 });
    if (rootRef.current) vio.observe(rootRef.current);
    const loop = (t: number) => {
      /* paint the preview once, then only run while on screen —
         never blank on arrival, never burning frames off-screen */
      raf = vis && !document.hidden ? requestAnimationFrame(loop) : 0;
      const interval = game === "maze" ? 145 : game === "snake" ? Math.max(70, 135 - score / 4)
        : game === "block" ? Math.max(140, 460 - score / 12) : 16;
      if (playing && t - last >= interval && !document.hidden) {
        last = t;
        if (game === "maze") stepMaze(); else if (game === "snake") stepSnake();
        else if (game === "block") stepBlock(); else if (game === "pong") stepPong(); else stepBrick();
      }
      if (game === "maze") drawMaze(); else if (game === "snake") drawSnake();
      else if (game === "block") drawBlock(); else if (game === "pong") drawPong(); else drawBrick();
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); vio.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, playing, score, lives, inside]);

  /* keyboard: only while retro world is on screen */
  useEffect(() => {
    const seq = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
    const key = (e: KeyboardEvent) => {
      const el = rootRef.current; if (!el) return;
      if (!inside) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      konamiAt.current = e.key === seq[konamiAt.current] ? konamiAt.current + 1 : (e.key === seq[0] ? 1 : 0);
      if (konamiAt.current === seq.length) { konamiAt.current = 0; setCredits(c => c + 30);
        setLives(v => v + 1); showToast("old code accepted · +30 credits · +1 life"); return; }
      if (paused && e.key !== " ") return;
      if (e.key in DIRS) {
        e.preventDefault();
        wantRef.current = DIRS[e.key];
        if (game === "brick") paddleRef.current = Math.max(0, Math.min(1, paddleRef.current + DIRS[e.key][0] * 0.09));
        if (game === "pong") pongYRef.current = Math.max(0, Math.min(1, pongYRef.current + DIRS[e.key][1] * 0.12));
        if (game === "block" && stateRef.current?.piece) {
          const s = stateRef.current, pc = s.piece, [dx, dy] = DIRS[e.key];
          if (dy === -1) { const rot = pc.shape[0].map((_: number, i: number) => pc.shape.map((r: number[]) => r[i]).reverse());
            if (!blockHit(s, rot, pc.x, pc.y)) pc.shape = rot; }
          else if (dy === 1) { while (!blockHit(s, pc.shape, pc.x, pc.y + 1)) pc.y++; }
          else if (!blockHit(s, pc.shape, pc.x + dx, pc.y)) pc.x += dx;
        }
        if (!playing && game !== "memory") start();
      }
      if (e.key === " " && !(t && (t.tagName === "BUTTON" || t.tagName === "A"))) { e.preventDefault(); togglePause(); }
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [game, playing, paused, start, inside]);

  const flipCard = (i: number) => {
    if (paused) return;
    if (!playing) { if (cards.length === 0 || cards.every(c => c.done)) { start("memory"); return; } setPlaying(true); setStarted(true); setStatus("find the six pairs"); }
    if (cards[i]?.open || cards[i]?.done || picked.length >= 2) return;
    const next = cards.map((c, j) => j === i ? { ...c, open: true } : c);
    setCards(next);
    const now = [...picked, i]; setPicked(now);
    if (now.length === 2) {
      const m = moves + 1; setMoves(m);
      if (next[now[0]].sym === next[now[1]].sym) {
        const done = next.map((c, j) => now.includes(j) ? { ...c, done: true } : c);
        setCards(done); setPicked([]);
        addScore("memory", 100, false);
        if (done.every(c => c.done)) { setPlaying(false);
          addScore("memory", Math.max(0, 300 - m * 12), false); bumpHi("memory", scoreRef.current);
          setStatus(`all pairs in ${m} moves — memory of a cat`); }
        else setStatus("pair found — keep going");
      } else {
        setTimeout(() => { setCards(cs => cs.map((c, j) => now.includes(j) ? { ...c, open: false } : c)); setPicked([]); }, 650);
      }
    }
  };
  useEffect(() => { if (game === "memory" && cards.length === 0) initMemory(); }, [game, cards.length, initMemory]);

  /* chiptune, off by default */
  const stopMusic = useCallback(() => { const a = audioRef.current; audioRef.current = null; setMusic(false);
    if (!a) return; clearInterval(a.timer);
    try { a.gain.disconnect(); } catch {} void a.ctx.close().catch(() => {}); }, []);
  stopMusicRef.current = stopMusic;
  const toggleMusic = () => {
    if (music) { stopMusic(); return; }
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const gain = ctx.createGain(); gain.gain.value = 0.035; gain.connect(ctx.destination);
      const notes = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99, 1046.5, 880, 783.99, 659.25, 587.33];
      let i = 0;
      const blip = () => { const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "square"; o.frequency.value = notes[i++ % notes.length];
        g.gain.setValueAtTime(0.5, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
        o.connect(g); g.connect(gain); o.start(); o.stop(ctx.currentTime + 0.17); };
      blip();
      const timer = setInterval(blip, 190);
      audioRef.current = { ctx, gain, timer }; setMusic(true);
    } catch {}
  };
  useEffect(() => () => { const a = audioRef.current; if (a) { clearInterval(a.timer); void a.ctx.close().catch(() => {}); } }, []);
  /* pause games when tab hidden / world off screen */
  useEffect(() => {
    const el = rootRef.current; if (!el) return;
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) { setPlaying(p => { if (p) setPaused(true); return false; }); stopMusic(); } }, { threshold: 0.05 });
    io.observe(el); return () => io.disconnect();
  }, [stopMusic]);

  const dpad = (d: [number, number]) => { if (paused) return; wantRef.current = d;
    if (game === "brick") paddleRef.current = Math.max(0, Math.min(1, paddleRef.current + d[0] * 0.14));
    if (game === "pong") pongYRef.current = Math.max(0, Math.min(1, pongYRef.current + d[1] * 0.16));
    if (game === "block" && stateRef.current?.piece) {
      const s = stateRef.current, pc = s.piece;
      if (d[1] === -1) { const rot = pc.shape[0].map((_: number, i: number) => pc.shape.map((r: number[]) => r[i]).reverse());
        if (!blockHit(s, rot, pc.x, pc.y)) pc.shape = rot; }
      else if (d[1] === 1) { while (!blockHit(s, pc.shape, pc.x, pc.y + 1)) pc.y++; }
      else if (!blockHit(s, pc.shape, pc.x + d[0], pc.y)) pc.x += d[0];
    }
    if (!playing && game !== "memory") start(); };

  return (
    <>
      <section className={`r-gate ${entering ? "entering" : ""}`} id="retro" aria-label="Retro arcade gate — choose to enter or skip">
        <div className="r-gate-door left" aria-hidden><span>GS</span><i>▚ ▞ ▚ ▞</i></div>
        <div className="r-gate-door right" aria-hidden><span>03</span><i>▞ ▚ ▞ ▚</i></div>
        <div className="r-gate-core">
          <p className="r-kicker">SECTION #06 · WORLD 03 / 03 — OPTIONAL</p>
          <h2 className="r-gate-h">The arcade<br /><em>is open.</em></h2>
          <div className="r-booth">
            <div className="r-booth-cat" aria-hidden>
              <svg viewBox="0 0 16 14" shapeRendering="crispEdges">
                {["..XX......XX..",".XXXX....XXXX.",".XXXXXXXXXXXX.","XX.XXXXXXXX.XX","XXXXXXXXXXXXXX","XX..XXXXXX..XX","XXXX.XXXX.XXXX",".XXXXXXXXXXXX.","..XX.XXXX.XX..","...XXXXXXXX...","..XXXXXXXXXX..",".XXXXXXXXXXXX.",".XX..XXXX..XX.",".XX........XX."].map((row, y) =>
                  row.split("").map((c, x) => c === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null))}
              </svg>
              <p>“One coin. Six cabinets.<br />Or skip me — no hard feelings.”</p>
            </div>
            <div className="r-booth-mid">
              <p className="r-booth-sign">TICKETS · GS COINS · FREE</p>
              <div className={`r-slot ${entering ? "drop" : ""}`} aria-hidden><span className="r-slot-coin">GS</span><i /></div>
              <p className="r-booth-line">Maze · Snake · Bricks · Memory · Blocks · Pong</p>
            </div>
          </div>
          <div className="r-gate-choices">
            <button className="r-choice enter" onClick={enterArcade} disabled={entering}>
              <sup>{entering ? "coin accepted…" : "insert coin"}</sup>
              <span>{inside ? "Back into the arcade" : "Enter the arcade"}</span>
              <em>world 03 · six playable cabinets →</em>
            </button>
            <button className="r-choice leave" onClick={skipArcade}>
              <sup>no coin, thanks</sup>
              <span>Skip to contact</span>
              <em>section #07 · straight to the point →</em>
            </button>
          </div>
          <p className="r-gate-hint">scrolling past this gate also skips — the choice is yours · high scores stay on your device</p>
        </div>
      </section>

      {inside && (
      <section className="retroworld r-room" id="arcade" ref={rootRef} aria-label="Retro arcade world">
        {welcome && (
          <div className={`r-welcome ${lifting ? "lifting" : ""}`} onClick={skipWelcome} role="button" tabIndex={0} aria-label="Welcome to world three, the retro arcade. Activate or press Enter to skip."
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); skipWelcome(); } }}>
            {[0,1,2,3,4,5,6,7].map(i => <div key={i} className={`r-slat ${i % 2 ? "alt" : ""}`} style={{ top: `${i * 12.5}%`, ["--i" as string]: i }} />)}
            <div className="r-welcome-text">
              <p className="r-welcome-pixels" aria-hidden>▚ ▞ ▚ ▞ ▚</p><p>WORLD 03 / 03 — RETRO ARCADE · SECTION #06</p>
              <h2>INSERT COIN<span>.</span></h2>
              <p className="r-welcome-sub">six cabinets · free credits · one pixel cat</p>
              <p className="r-welcome-skip">click or press Enter to skip</p>
            </div>
          </div>
        )}
        {toast && <div className="r-toast" role="status">{toast}</div>}
        <span className="r-ghost" aria-hidden>RETRO</span>
        <span className="r-float rf1" aria-hidden>✦</span><span className="r-float rf2" aria-hidden>♥</span><span className="r-float rf3" aria-hidden>●</span><span className="r-float rf4" aria-hidden>▲</span>
        <p className="r-kicker">SECTION #06 · WORLD 03 / 03 — RETRO ARCADE</p>
        <h2 className="r-h" id="arcade-heading" ref={arcadeRef}>Insert coin.<br /><em>Stay a while.</em></h2>
        <p className="r-intro">Six small cabinets, built clean and playable — keyboard or touch, start, pause, restart. High scores live on your device. The cat went pixel for this world; it insisted.</p>
        <p className="r-touch" aria-live="polite">{TOUCH[game]}</p>

        <div className="r-wall" aria-label="poster wall — click a poster">
          <p className="r-wall-h"><span>THE WALL</span><em>anime · films · cars · sneakers · watches · setups — click a poster</em></p>
          <div className="r-posters">
            {POSTERS.map((po, i) => (
              <button key={po.title} className="r-poster" style={{ background: po.bg, color: po.fg, ["--tilt" as string]: `${(i % 5 - 2) * 1.1}deg` }}
                onClick={() => setPoster(i)} aria-label={`${po.title} poster — open`}>
                <PosterArt kind={po.kind} fg={po.fg} />
                <span className="r-poster-t" style={{ color: po.fg }}>{po.title}</span>
                <em>{po.sub}</em>
              </button>
            ))}
          </div>
        </div>

        <div className="r-cabinets" role="tablist" aria-label="choose a game">
          {GAMES.map((g, gi) => (
            <button key={g.id} role="tab" id={`r-tab-${g.id}`} aria-selected={game === g.id}
              aria-controls="r-panel" tabIndex={game === g.id ? 0 : -1}
              className={`r-cab ${game === g.id ? "on" : ""}`} onClick={() => pickGame(g.id)}
              onKeyDown={e => { if (!["ArrowRight","ArrowLeft","Home","End"].includes(e.key)) return; e.preventDefault();
                const n = e.key === "Home" ? 0 : e.key === "End" ? GAMES.length - 1
                  : (gi + (e.key === "ArrowRight" ? 1 : -1) + GAMES.length) % GAMES.length;
                pickGame(GAMES[n].id); requestAnimationFrame(() => document.getElementById(`r-tab-${GAMES[n].id}`)?.focus()); }}>
              <sup>{g.n}</sup><span>{g.title}</span><em>hi {hi[g.id]}</em>
            </button>
          ))}
        </div>

        <div className="r-stage">
          <div className="r-screen" role="tabpanel" id="r-panel" aria-labelledby={`r-tab-${game}`}>
            <div className="r-hud">
              <span>{GAMES.find(g => g.id === game)?.title}</span>
              <span>score <b>{score}</b></span>
              <span>hi <b>{hi[game]}</b></span>
              {game !== "memory" && <span>lives <b>{"♥".repeat(Math.max(0, lives)) || "—"}</b></span>}
              {game === "memory" && <span>moves <b>{moves}</b></span>}
            </div>
            <div className="r-playwrap">
            {game === "memory" ? (
              <div className="r-memory" aria-label="memory cards">
                {cards.map((c, i) => (
                  <button key={i} className={`r-card ${c.open || c.done ? "open" : ""} ${c.done ? "done" : ""}`}
                    aria-label={c.open || c.done ? `card revealed: ${c.sym}` : "face down card"}
                    aria-pressed={c.open || c.done}
                    onClick={() => flipCard(i)}>
                    <span className="r-card-in" aria-hidden><i className="r-card-back">GS</i><i className="r-card-face">{c.open || c.done ? c.sym : ""}</i></span>
                  </button>
                ))}
              </div>
            ) : (
              <canvas ref={canvasRef} className="r-canvas" width={480} height={game === "maze" ? 380 : 400}
                aria-label={`${GAMES.find(g => g.id === game)?.title} game screen`}
                onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect();
                  if (game === "brick") paddleRef.current = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
                  if (game === "pong") pongYRef.current = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); }}
                onTouchMove={e => { const r = e.currentTarget.getBoundingClientRect(), t = e.touches[0];
                  if (game === "brick") paddleRef.current = Math.max(0, Math.min(1, (t.clientX - r.left) / r.width));
                  if (game === "pong") pongYRef.current = Math.max(0, Math.min(1, (t.clientY - r.top) / r.height)); }} />
            )}
            {paused && started && (
              <div className="r-paused" role="status" aria-label="game paused">
                <b>❚❚ PAUSED</b>
                <span>{GAMES.find(g => g.id === game)?.title} · score {score}</span>
                <button className="r-btn primary" onClick={togglePause}>▶ resume</button>
              </div>
            )}
            </div>
            <p className="r-status" aria-live="polite">{status}</p>
            <div className="r-controls">
              <button className="r-btn primary" onClick={togglePause} aria-pressed={paused}>
                {playing ? "❚❚ pause" : paused ? "▶ resume" : "▶ start"}
              </button>
              <button className="r-btn" onClick={() => start()}>↻ restart</button>
              <button className="r-btn" aria-pressed={music} onClick={toggleMusic}>{music ? "♪ chiptune on" : "♪ chiptune off"}</button>
              <span className="r-keys">{GAMES.find(g => g.id === game)?.keys} · space = pause</span>
            </div>
            {game !== "memory" && (
              <div className="r-dpad" aria-label="touch controls">
                <span />
                <button aria-label={game === "block" ? "rotate" : "up"} onClick={() => dpad([0, -1])}>{game === "block" ? "⟳" : "▲"}</button><span />
                <button aria-label="left" onClick={() => dpad([-1, 0])}>◀</button>
                <button aria-label={game === "block" ? "drop" : "down"} onClick={() => dpad([0, 1])}>{game === "block" ? "⤓" : "▼"}</button>
                <button aria-label="right" onClick={() => dpad([1, 0])}>▶</button>
              </div>
            )}
          </div>

          <aside className="r-side">
            <button className="r-coin" onClick={() => { setCredits(c => c + 1); setCatIdx(v => (v + 1) % CAT.length);
              if (credits + 1 === 10) showToast("10 credits — the cat respects persistence"); }}>
              <span className="r-coin-slot" aria-hidden />
              insert coin
              <em>credits {credits}</em>
            </button>
            <div className="r-pixelcat" role="button" tabIndex={0} aria-label="pixel cat — click for a line"
              onClick={() => setCatIdx(v => (v + 1) % CAT.length)}
              onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setCatIdx(v => (v + 1) % CAT.length); } }}>
              <svg viewBox="0 0 16 14" shapeRendering="crispEdges" aria-hidden>
                {["..XX......XX..",".XXXX....XXXX.",".XXXXXXXXXXXX.","XX.XXXXXXXX.XX","XXXXXXXXXXXXXX","XX..XXXXXX..XX","XXXX.XXXX.XXXX",".XXXXXXXXXXXX.","..XX.XXXX.XX..","...XXXXXXXX...","..XXXXXXXXXX..",".XXXXXXXXXXXX.",".XX..XXXX..XX.",".XX........XX."].map((row, y) =>
                  row.split("").map((c, x) => c === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null))}
              </svg>
              <p key={catIdx}>{CAT[catIdx]}</p>
            </div>
            <div className="r-scores">
              <p className="r-scores-h">high scores — this device</p>
              {GAMES.map(g => <p key={g.id}><span>{g.title}</span><b>{hi[g.id]}</b></p>)}
              <p className="r-scores-foot">there is an old code that works here too. ↑↑↓↓…</p>
            </div>
          </aside>
        </div>

        {poster !== null && (
          <div className="r-poster-zoom" role="dialog" aria-modal="true" aria-label={`${POSTERS[poster].title} poster`}
            onClick={() => setPoster(null)}>
            <div className="r-poster-big" style={{ background: POSTERS[poster].bg, color: POSTERS[poster].fg }} onClick={e => e.stopPropagation()}>
              <PosterArt kind={POSTERS[poster].kind} fg={POSTERS[poster].fg} />
              <span className="r-poster-t" style={{ color: POSTERS[poster].fg }}>{POSTERS[poster].title}</span>
              <em>{POSTERS[poster].sub}</em>
              <p>{POSTERS[poster].line}</p>
              <div className="r-poster-nav">
                <button onClick={() => setPoster((poster - 1 + POSTERS.length) % POSTERS.length)} aria-label="previous poster">←</button>
                <span>{poster + 1} / {POSTERS.length}</span>
                <button onClick={() => setPoster((poster + 1) % POSTERS.length)} aria-label="next poster">→</button>
                <button onClick={() => setPoster(null)}>close ✕</button>
              </div>
            </div>
          </div>
        )}

        <div className="r-exit">
          <p className="r-exit-line">“Game over is just a loading screen with worse music.”</p>
          <div className="r-exit-btns">
            <button className="r-exit-door" onClick={exitArcade}>
              <sup>exit door</sup><span>To contact →</span><em>section #07 · the engineer, again</em>
            </button>
            <button className="r-exit-door ghost" onClick={backToGate}>
              <sup>back</sup><span>To the gate</span><em>choose again, any time</em>
            </button>
          </div>
        </div>
      </section>
      )}

      <div className="r-bridge" aria-hidden>
        <div className="r-bridge-in">
          <span className="r-bridge-stars"><i /><i /><i /><i /><i /><i /><i /><i /></span>
          <span className="r-bridge-sun" />
          <span className="r-bridge-cabs"><i>◉</i><i>∿</i><i>▦</i><i>▣</i><i>⊞</i><i>◐</i></span>
          <span className="r-bridge-pixels">▚ ▞ ▚ ▞ ▚ ▞ ▚</span>
          <p><em className="rb-l1">lights down in the arcade…</em><strong className="rb-l2">dawn, and a sealed letter ↓</strong><span className="rb-l3">the engineer, again — section #07</span></p>
          <span className="r-bridge-envelope"><i>GS</i></span>
          <span className="r-bridge-paws"><i /><i /><i /><i /></span>
          <span className="r-bridge-pixels">▞ ▚ ▞ ▚ ▞ ▚ ▞</span>
          <span className="r-bridge-meter"><i /></span>
        </div>
      </div>
      {leaving && (
        <div className={`r-leaving ${leaving}`} aria-hidden>
          <div className="r-leaving-door left"><span>GS</span></div>
          <div className="r-leaving-door right"><span>03</span></div>
          <p className="r-leaving-sign">{leaving === "skip" ? "no coin — lights down" : "game over — lights down"}<em>…dawn next · a sealed letter waits</em></p>
          <span className="r-leaving-pixels" aria-hidden>▚ ▞ ▚ ▞ ▚ ▞ ▚ ▞ ▚</span>
          <span className="r-leaving-cat" aria-hidden>🐾</span>
          <div className="r-leaving-dawn" />
        </div>
      )}
      <section className={`contactworld ${letterOpen?"open":""}`} id="contact" aria-label="Contact Gurkamalpreet Singh">
        <span className="c-ghost" aria-hidden>HELLO</span>
        <span className="r-float rf1" aria-hidden>✳</span><span className="r-float rf2" aria-hidden>↗</span><span className="r-float rf3" aria-hidden>●</span>
        <p className="r-kicker">SECTION #07 · CONTACT · THE LAST DOOR</p>

        <div className="c-opening">
          <div className="c-envelope" aria-hidden>
            <div className="c-letter">
              <span className="c-letter-k">FROM THE HOUSE CAT</span>
              <p>“He builds. I supervise.<br/>Write to him — I read first.”</p>
              <span className="c-letter-sig">— GS HQ, Punjab, India</span>
            </div>
            <div className="c-env-body" />
            <div className="c-env-flap" />
            <div className="c-seal">GS</div>
            <svg className="c-cat" viewBox="0 0 120 110" aria-hidden>
              <path d="M28 38 L20 8 L48 26 M92 38 L100 8 L72 26" fill="#2a2118" stroke="#e8a33d" strokeWidth="3"/>
              <circle cx="60" cy="58" r="38" fill="#2a2118" stroke="#e8a33d" strokeWidth="3"/>
              <circle cx="46" cy="54" r="5" fill="#8ec07c"/><circle cx="74" cy="54" r="5" fill="#8ec07c"/>
              <path d="M52 72 Q60 78 68 72 M18 62 L38 66 M102 62 L82 66" stroke="#f2e8d5" strokeWidth="3" fill="none"/>
              <path className="c-paw" d="M96 84 Q112 70 108 52" stroke="#e8a33d" strokeWidth="7" fill="none" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="c-opening-copy">
            <h2 className="c-h">Let&apos;s build<br /><em>something real.</em></h2>
            <p className="c-intro">I&apos;m Gurkamalpreet Singh — B.E. CSE (Cloud Computing), Chandigarh University, 2026, based in Punjab. New to tech, already shipping: one flagship product live and this whole portfolio built end to end. Any tech seat where real things get built — frontend, full-stack, cloud, DevOps — I&apos;m in.</p>
            <div className="c-chips">
              <span className="c-chip live"><i/>Open to work</span>
              <span className="c-chip">Punjab, India · remote worldwide</span>
              <span className="c-chip">IST {ist || "--:--"}</span>
              <span className="c-chip">Replies within a day</span>
            </div>
          </div>
        </div>

        <div className="c-desk c-reveal">
          <form className="c-form" noValidate onSubmit={e=>{e.preventDefault();sendDraft();}}>
            <p className="c-form-k">WRITE THE LETTER <span>every field earns its place</span></p>
            <div className="c-grid2">
              <label>Your name *
                <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ada Lovelace" autoComplete="name" aria-invalid={!!errors.name}/>
                {errors.name&&<em className="c-err">{errors.name}</em>}
              </label>
              <label>Your email *
                <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@company.com" autoComplete="email" aria-invalid={!!errors.email}/>
                {errors.email&&<em className="c-err">{errors.email}</em>}
              </label>
            </div>
            <div className="c-grid2">
              <label>This is about
                <select value={form.kind} onChange={e=>setForm({...form,kind:e.target.value})}>
                  <option>A role / job</option><option>A freelance project</option>
                  <option>A gym / business system</option><option>Collaboration</option><option>Just saying hello</option>
                </select>
              </label>
              <label>Role or budget <span className="c-opt">optional</span>
                <input value={form.detail} onChange={e=>setForm({...form,detail:e.target.value})} placeholder="Any role, or budget"/>
              </label>
            </div>
            <label>The message *
              <textarea rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})}
                placeholder="What are we building, by when, and what does success look like?" aria-invalid={!!errors.message}/>
              {errors.message&&<em className="c-err">{errors.message}</em>}
            </label>
            <div className="c-form-btns">
              <button type="submit" className="c-send">Seal it &amp; open mail draft →</button>
              <button type="button" className="c-copy" onClick={copyDraft}>Copy message</button>
            </div>
            <p className="c-form-note">No fake backend: the draft opens in your mail app, addressed to {EMAIL}. Prefer plain email? The address is in the rows below — one click copies it.</p>
            {sentNote&&<p className="c-sent" role="status">{sentNote}</p>}
          </form>

          <aside className="c-side">
            <div className="c-resume">
              <p className="c-form-k">THE RESUME <span>one page, no fluff</span></p>
              <div className={`c-resume-card ${showResume?"show":""}`}>
                <div className="c-resume-head"><b>GS.</b><div><strong>Gurkamalpreet Singh</strong><span>Software Engineer · B.E. CSE Cloud Computing, Chandigarh University 2026</span></div></div>
                <ul>
                  <li>Flagship gym system — live, multi-country, owner console</li>
                  <li>This portfolio — terminal, 3D hero, arcade, all hand-built</li>
                  <li>React · Next.js · TypeScript · Supabase · Vercel</li>
                  <li>Punjab, India · remote worldwide · IST</li>
                  <li>Open to any tech role — frontend, full-stack, cloud, DevOps</li>
                </ul>
                <div className="c-resume-btns">
                  <button onClick={()=>setShowResume(v=>!v)}>{showResume?"Hide highlights":"View highlights"}</button>
                  <a href={RESUME} download="Gurkamalpreet-Singh-Resume.pdf">Download PDF ↓</a>
                  <a href={RESUME} target="_blank" rel="noreferrer">View PDF ↗</a>
                </div>
                <p className="c-resume-note">One page, ATS-friendly, links clickable. No phone on it — email reaches me fastest.</p>
              </div>
            </div>
            <div className="c-faq">
              <p className="c-form-k">BEFORE YOU ASK</p>
              {[["Are you available now?","Yes — open to any tech role and freelance builds. Frontend, full-stack, cloud, DevOps: if it ships software, I want in."],
                ["Remote or relocate?","Remote worldwide from Punjab, India (IST). Relocation: let's talk."],
                ["What do you build best?","Full products: dashboards, booking systems, sites with motion — shipped live, not screenshots."],
                ["How fast do you reply?","Within a day, usually faster. Email reaches me first."]].map(([q,a])=>(
                <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>))}
            </div>
          </aside>
        </div>

        <div className="c-rows c-reveal">
          <a href={GITHUB} target="_blank" rel="noreferrer"><sup>01</sup><span>GitHub</span><em>github.com/Gurkamxl ↗</em></a>
          <a href={GYM} target="_blank" rel="noreferrer"><sup>02</sup><span>Gym system — live demo</span><em>the flagship, running ↗</em></a>
          <a href={`mailto:${EMAIL}`} onClick={async e=>{ try{ await navigator.clipboard.writeText(EMAIL); showToast("Email copied — " + EMAIL); }catch{} }}><sup>03</sup><span>Email</span><em>{EMAIL} · click copies + opens mail ↗</em></a>
          <a href={LINKEDIN} target="_blank" rel="noreferrer"><sup>04</sup><span>LinkedIn</span><em>linkedin.com/in/gurkamal-preet-singh-410b91249 ↗</em></a>
          <button onClick={onBack}><sup>05</sup><span>Back to the terminal</span><em>type `contact` there too →</em></button>
          <button onClick={enterArcade}><sup>06</sup><span>One more game</span><em>back through the arcade gate →</em></button>
          <button onClick={() => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}><sup>07</sup><span>Back to the name</span><em>the engineer, from the top ↑</em></button>
        </div>
        <p className="c-quote c-reveal">“Believe in the me that believes in you.” <span>— and then check the GitHub. Proof beats quotes.</span></p>
        <footer className="c-footer c-reveal">
          <button className="c-logo" title="GS — click" onClick={() => showToast("GS. Gurkamalpreet Singh. That is the whole brand.")}>GS<i>.</i></button>
          <p>Gurkamalpreet Singh — Software Engineer · Punjab, India · remote worldwide</p>
          <p className="c-foot-meta">terminal · hero · paper · projects · retro · contact — three worlds, one engineer · © 2026</p>
        </footer>
        <div className="c-end c-reveal" aria-hidden>
          <span className="c-end-gs">GS.</span>
          <span className="c-end-paws"><i /><i /><i /><i /><i /></span>
          <p>FIN. — <em>scroll up to replay, or write the letter ↑</em></p>
        </div>
      </section>
    </>
  );
}
