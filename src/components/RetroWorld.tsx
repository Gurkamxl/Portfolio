"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const GITHUB = "https://github.com/Gurkamxl";
const GYM = "https://gym-v2-five.vercel.app";
type GameId = "maze" | "snake" | "brick" | "memory";
const GAMES: { id: GameId; n: string; title: string; line: string; keys: string }[] = [
  { id: "maze", n: "01", title: "Maze Chomper", line: "Eat every pellet. One ghost, no mercy, original maze.", keys: "arrows / WASD · d-pad on touch" },
  { id: "snake", n: "02", title: "Snake", line: "The classic. Longer every bite, faster every few.", keys: "arrows / WASD · d-pad on touch" },
  { id: "brick", n: "03", title: "Brick Breaker", line: "Paddle, ball, wall of bricks. Clear the wall.", keys: "← → or move pointer on the screen" },
  { id: "memory", n: "04", title: "House Memory", line: "Six pairs, face down. Fewest moves wins.", keys: "click / tap / Enter on a card" },
];
const CAT = [
  "World three. I am pixel now. It suits me.",
  "Insert coin. Or don't — credits are free here.",
  "High scores save on this device. Beat your own ghost.",
  "The maze ghost has one job. Respect the hustle.",
  "Plus Ultra — clear a cabinet, then contact below.",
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

export default function RetroWorld({ onBack }: { onBack: () => void }) {
  const [game, setGame] = useState<GameId>("maze");
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [hi, setHi] = useState<Record<GameId, number>>({ maze: 0, snake: 0, brick: 0, memory: 0 });
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("press start — or just press an arrow key");
  const [catIdx, setCatIdx] = useState(0);
  const [credits, setCredits] = useState(0);
  const [music, setMusic] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [toast, setToast] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const stateRef = useRef<any>(null);
  const dirRef = useRef<[number, number]>([1, 0]);
  const wantRef = useRef<[number, number]>([1, 0]);
  const paddleRef = useRef(0.5);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode; timer: ReturnType<typeof setInterval> } | null>(null);
  const konamiAt = useRef(0);
  /* memory */
  const [cards, setCards] = useState<{ sym: string; open: boolean; done: boolean }[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => { setHi({ maze: loadHi("maze"), snake: loadHi("snake"), brick: loadHi("brick"), memory: loadHi("memory") }); }, []);

  /* retro welcome shutter, first time the world scrolls into view */
  useEffect(() => {
    const el = rootRef.current; if (!el) return;
    let seen = false; try { seen = localStorage.getItem("gs-welcome-retro") === "1"; } catch {}
    const force = new URLSearchParams(location.search).has("welcome");
    if (seen && !force) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; io.disconnect();
      setWelcome(true);
      timers.push(setTimeout(() => setLifting(true), 2300));
      timers.push(setTimeout(() => { setWelcome(false); setLifting(false); try { localStorage.setItem("gs-welcome-retro", "1"); } catch {} }, 3100));
    }, { threshold: 0.06, rootMargin: "0px 0px -18% 0px" });
    io.observe(el); return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []);
  const skipWelcome = () => { setLifting(true); try { localStorage.setItem("gs-welcome-retro", "1"); } catch {} setTimeout(() => { setWelcome(false); setLifting(false); }, 520); };

  const showToast = (t: string) => { setToast(t); setTimeout(() => setToast(""), 3200); };
  const bumpHi = useCallback((id: GameId, v: number) => {
    saveHi(id, v); setHi(h => ({ ...h, [id]: Math.max(h[id], v) }));
  }, []);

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
    const syms = ["◆", "▲", "●", "■", "★", "♥"];
    const deck = [...syms, ...syms].map(sym => ({ sym, open: false, done: false }));
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    setCards(deck); setPicked([]); setMoves(0);
  }, []);

  const start = useCallback((g: GameId = game) => {
    setScore(0); setLives(3); setPlaying(true);
    if (g === "maze") { initMaze(); setStatus("eat every pellet — ghost is hunting"); }
    if (g === "snake") { initSnake(); setStatus("eat, grow, do not bite yourself"); }
    if (g === "brick") { initBrick(); setStatus("clear the wall — do not drop the ball"); }
    if (g === "memory") { initMemory(); setStatus("find the six pairs"); }
  }, [game, initMaze, initSnake, initBrick, initMemory]);

  const pickGame = (g: GameId) => { setGame(g); setPlaying(false); setScore(0); setLives(3); setStatus("press start — or just press an arrow key");
    if (g === "maze") initMaze(); else if (g === "snake") initSnake(); else if (g === "brick") initBrick(); else initMemory(); };

  /* ---- canvas games loop ---- */
  useEffect(() => {
    if (game === "memory") return;
    if (!stateRef.current) { if (game === "maze") initMaze(); else if (game === "snake") initSnake(); else initBrick(); }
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
      if (s.pellets.has(key)) { s.pellets.delete(key); setScore(v => { const n = v + 10; bumpHi("maze", n); return n; });
        if (s.pellets.size === 0) { setPlaying(false); setStatus("maze cleared. Plus Ultra."); setScore(v => { const n = v + 500; bumpHi("maze", n); return n; }); return; } }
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
        setScore(v => { const n = v + 10; bumpHi("snake", n); return n; });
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
          setScore(v => { const n = v + 25; bumpHi("brick", n); return n; });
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

    let drawnKey = "";
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const rect = cv.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      if (!playing) { const k = `${game}|${score}|${lives}`; if (k === drawnKey) return; drawnKey = k; }
      const interval = game === "maze" ? 145 : game === "snake" ? Math.max(70, 135 - score / 4) : 16;
      if (playing && t - last >= interval && !document.hidden) {
        last = t;
        if (game === "maze") stepMaze(); else if (game === "snake") stepSnake(); else stepBrick();
      }
      if (game === "maze") drawMaze(); else if (game === "snake") drawSnake(); else drawBrick();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, playing, score, lives]);

  /* keyboard: only while retro world is on screen */
  useEffect(() => {
    const seq = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
    const key = (e: KeyboardEvent) => {
      const el = rootRef.current; if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      konamiAt.current = e.key === seq[konamiAt.current] ? konamiAt.current + 1 : (e.key === seq[0] ? 1 : 0);
      if (konamiAt.current === seq.length) { konamiAt.current = 0; setCredits(c => c + 30);
        setLives(v => v + 1); showToast("old code accepted · +30 credits · +1 life"); return; }
      if (e.key in DIRS) {
        e.preventDefault();
        wantRef.current = DIRS[e.key];
        if (game === "brick") paddleRef.current = Math.max(0, Math.min(1, paddleRef.current + DIRS[e.key][0] * 0.09));
        if (!playing && game !== "memory") start();
      }
      if (e.key === " " && game !== "memory" && !(t && (t.tagName === "BUTTON" || t.tagName === "A"))) { e.preventDefault(); playing ? setPlaying(false) : start(); }
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [game, playing, start]);

  const flipCard = (i: number) => {
    if (!playing) { if (cards.length === 0 || cards.every(c => c.done)) { start("memory"); return; } setPlaying(true); setStatus("find the six pairs"); }
    if (cards[i]?.open || cards[i]?.done || picked.length >= 2) return;
    const next = cards.map((c, j) => j === i ? { ...c, open: true } : c);
    setCards(next);
    const now = [...picked, i]; setPicked(now);
    if (now.length === 2) {
      const m = moves + 1; setMoves(m);
      if (next[now[0]].sym === next[now[1]].sym) {
        const done = next.map((c, j) => now.includes(j) ? { ...c, done: true } : c);
        setCards(done); setPicked([]);
        const pts = Math.max(60, 300 - m * 12);
        setScore(pts);
        if (done.every(c => c.done)) { setPlaying(false); bumpHi("memory", pts);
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
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) { setPlaying(false); stopMusic(); } }, { threshold: 0.05 });
    io.observe(el); return () => io.disconnect();
  }, [stopMusic]);

  const dpad = (d: [number, number]) => { wantRef.current = d;
    if (game === "brick") paddleRef.current = Math.max(0, Math.min(1, paddleRef.current + d[0] * 0.14));
    if (!playing && game !== "memory") start(); };

  return (
    <>
      <section className="retroworld" id="retro" ref={rootRef} aria-label="Retro arcade world">
        {welcome && (
          <div className={`r-welcome ${lifting ? "lifting" : ""}`} onClick={skipWelcome} role="button" tabIndex={0} aria-label="Welcome to world three, the retro arcade. Activate or press Enter to skip."
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); skipWelcome(); } }}>
            {[0,1,2,3,4,5,6,7].map(i => <div key={i} className={`r-slat ${i % 2 ? "alt" : ""}`} style={{ top: `${i * 12.5}%`, ["--i" as string]: i }} />)}
            <div className="r-welcome-text">
              <p className="r-welcome-pixels" aria-hidden>▚ ▞ ▚ ▞ ▚</p><p>WORLD 03 / 03 — RETRO ARCADE · SECTION #06</p>
              <h2>INSERT COIN<span>.</span></h2>
              <p className="r-welcome-sub">four cabinets · free credits · one pixel cat</p>
              <p className="r-welcome-skip">click or press Enter to skip</p>
            </div>
          </div>
        )}
        {toast && <div className="r-toast" role="status">{toast}</div>}
        <span className="r-ghost" aria-hidden>RETRO</span>
        <span className="r-float rf1" aria-hidden>✦</span><span className="r-float rf2" aria-hidden>♥</span><span className="r-float rf3" aria-hidden>●</span><span className="r-float rf4" aria-hidden>▲</span>
        <p className="r-kicker">SECTION #06 · WORLD 03 / 03 — RETRO ARCADE</p>
        <h2 className="r-h">Insert coin.<br /><em>Stay a while.</em></h2>
        <p className="r-intro">Four small cabinets, built clean and playable — keyboard or touch. High scores live on your device. The cat went pixel for this world; it insisted.</p>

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
              <span>hi <b>{Math.max(hi[game], score)}</b></span>
              {game !== "memory" && <span>lives <b>{"♥".repeat(Math.max(0, lives)) || "—"}</b></span>}
              {game === "memory" && <span>moves <b>{moves}</b></span>}
            </div>
            {game === "memory" ? (
              <div className="r-memory" aria-label="memory cards">
                {cards.map((c, i) => (
                  <button key={i} className={`r-card ${c.open || c.done ? "open" : ""} ${c.done ? "done" : ""}`}
                    aria-label={c.open || c.done ? `card ${c.sym}` : "face down card"}
                    onClick={() => flipCard(i)}>
                    <span className="r-card-in"><i className="r-card-back">GS</i><i className="r-card-face">{c.sym}</i></span>
                  </button>
                ))}
              </div>
            ) : (
              <canvas ref={canvasRef} className="r-canvas" width={480} height={game === "maze" ? 380 : 400}
                aria-label={`${GAMES.find(g => g.id === game)?.title} game screen`}
                onPointerMove={e => { if (game !== "brick") return;
                  const r = e.currentTarget.getBoundingClientRect();
                  paddleRef.current = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); }}
                onTouchMove={e => { if (game !== "brick") return;
                  const r = e.currentTarget.getBoundingClientRect(), t = e.touches[0];
                  paddleRef.current = Math.max(0, Math.min(1, (t.clientX - r.left) / r.width)); }} />
            )}
            <p className="r-status" aria-live="polite">{status}</p>
            <div className="r-controls">
              <button className="r-btn primary" onClick={() => playing ? setPlaying(false) : start()}>
                {playing ? "❚❚ pause" : "▶ start"}
              </button>
              <button className="r-btn" onClick={() => start()}>↻ restart</button>
              <button className="r-btn" aria-pressed={music} onClick={toggleMusic}>{music ? "♪ chiptune on" : "♪ chiptune off"}</button>
              <span className="r-keys">{GAMES.find(g => g.id === game)?.keys} · space = pause</span>
            </div>
            {game !== "memory" && (
              <div className="r-dpad" aria-label="touch controls">
                <span />
                <button aria-label="up" onClick={() => dpad([0, -1])}>▲</button><span />
                <button aria-label="left" onClick={() => dpad([-1, 0])}>◀</button>
                <button aria-label="down" onClick={() => dpad([0, 1])}>▼</button>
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
      </section>

      <section className="contactworld" id="contact" aria-label="Contact Gurkamalpreet Singh">
        <span className="c-ghost" aria-hidden>HELLO</span>
        <span className="r-float rf1" aria-hidden>✳</span><span className="r-float rf2" aria-hidden>↗</span><span className="r-float rf3" aria-hidden>●</span>
        <p className="r-kicker">SECTION #07 · CONTACT</p>
        <h2 className="c-h">Let&apos;s build<br /><em>something real.</em></h2>
        <p className="c-intro">I am Gurkamalpreet Singh — software engineer, B.E. CSE Cloud Computing 2026, based in India and working remote worldwide. One flagship product already live; the next one could be yours.</p>
        <div className="c-rows">
          <a href={GITHUB} target="_blank" rel="noreferrer"><sup>01</sup><span>GitHub</span><em>github.com/Gurkamxl ↗</em></a>
          <a href={GYM} target="_blank" rel="noreferrer"><sup>02</sup><span>Gym system — live demo</span><em>the flagship, running ↗</em></a>
          <button onClick={onBack}><sup>03</sup><span>Back to the terminal</span><em>type `contact` there too →</em></button>
          <button onClick={() => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}><sup>04</sup><span>Back to the name</span><em>world 02 / 03, the engineer ↑</em></button>
        </div>
        <p className="c-note">No public email here — GitHub is the fastest route in, and the cat reads everything first.</p>
        <p className="c-quote">“Believe in the me that believes in you.” <span>— and then check the GitHub. Proof beats quotes.</span></p>
        <footer className="c-footer">
          <button className="c-logo" title="GS — click" onClick={() => showToast("GS. Gurkamalpreet Singh. That is the whole brand.")}>GS<i>.</i></button>
          <p>Gurkamalpreet Singh — Software Engineer · India · remote worldwide</p>
          <p className="c-foot-meta">terminal · hero · paper · projects · retro · contact — three worlds, one engineer · © 2026</p>
        </footer>
      </section>
    </>
  );
}
