"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Dir = [number, number];
const DIRS: Record<string, Dir> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
function Dpad({ onDir }: { onDir: (d: string) => void }) {
  return (
    <div className="dpad grid grid-cols-3 gap-1 w-[164px] mx-auto mt-3" aria-label="Direction pad">
      <span /><button onClick={() => onDir("up")} aria-label="Up">↑</button><span />
      <button onClick={() => onDir("left")} aria-label="Left">←</button>
      <button onClick={() => onDir("down")} aria-label="Down">↓</button>
      <button onClick={() => onDir("right")} aria-label="Right">→</button>
    </div>
  );
}
function useKeys(active: boolean, fn: (d: string) => void) {
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => {
      const m: Record<string, string> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
      if (m[e.key]) { e.preventDefault(); fn(m[e.key]); }
    };
    addEventListener("keydown", h); return () => removeEventListener("keydown", h);
  }, [active, fn]);
}

/* Maze Chomper — original maze chase */
const MAZE = [
  "#############",
  "#.....#.....#",
  "#.###.#.###.#",
  "#.#.......#.#",
  "#.#.##.##.#.#",
  "#...#...#...#",
  "###.#.#.#.###",
  "#.....#.....#",
  "#.###...###.#",
  "#.....#.....#",
  "#############",
];
function Chomper({ active, onScore }: { active: boolean; onScore: (g: string, s: number) => void }) {
  const [p, setP] = useState<[number, number]>([1, 1]);
  const [ghost, setGhost] = useState<[number, number]>([11, 9]);
  const [eaten, setEaten] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState("Eat every dot. Avoid the warden.");
  const total = MAZE.join("").split("").filter(c => c === ".").length;
  const reset = () => { setP([1, 1]); setGhost([11, 9]); setEaten(new Set()); setScore(0); setMsg("Eat every dot. Avoid the warden."); };
  const move = useCallback((d: string) => {
    setP(([x, y]) => {
      const [dx, dy] = DIRS[d]; const nx = x + dx, ny = y + dy;
      if (MAZE[ny]?.[nx] === "#") return [x, y];
      const k = nx + "," + ny;
      setEaten(prev => {
        if (MAZE[ny][nx] === "." && !prev.has(k)) {
          const next = new Set(prev); next.add(k);
          setScore(s => { const v = s + 10; onScore("chomper", v); return v; });
          if (next.size >= total) setMsg("Maze cleared. The warden bows. 🏆");
          return next;
        }
        return prev;
      });
      return [nx, ny];
    });
    setGhost(([x, y]) => {
      const opts = Object.values(DIRS).map(([dx, dy]) => [x + dx, y + dy] as [number, number]).filter(([nx, ny]) => MAZE[ny]?.[nx] !== "#");
      opts.sort((a, b) => (Math.abs(a[0] - p[0]) + Math.abs(a[1] - p[1])) - (Math.abs(b[0] - p[0]) + Math.abs(b[1] - p[1])));
      const next = Math.random() < 0.72 ? opts[0] : opts[Math.floor(Math.random() * opts.length)];
      if (next && next[0] === p[0] && next[1] === p[1]) setMsg("Caught by the warden. Press restart, hero.");
      return next ?? [x, y];
    });
  }, [p, total, onScore]);
  useKeys(active, move);
  return (
    <div>
      <div className="flex justify-between mono text-xs mb-2"><span>SCORE {score}</span><span>{eaten.size}/{total} dots</span><button className="underline" onClick={reset}>restart</button></div>
      <div className="grid mx-auto" style={{ gridTemplateColumns: `repeat(13,1fr)`, maxWidth: 390 }}>
        {MAZE.map((row, y) => row.split("").map((c, x) => {
          const isP = p[0] === x && p[1] === y, isG = ghost[0] === x && ghost[1] === y;
          return <div key={x + "-" + y} className="aspect-square grid place-items-center text-[13px]"
            style={{ background: c === "#" ? "#2e3a4a" : "#101418", borderRadius: c === "#" ? 3 : 0, color: isP ? "#fabd2f" : isG ? "#fb4934" : "#8a7a66" }}>
            {isP ? "◐" : isG ? "♟" : c === "." && !eaten.has(x + "," + y) ? "·" : ""}
          </div>;
        }))}
      </div>
      <p className="text-center text-sm mt-2 opacity-80">{msg}</p><Dpad onDir={move} />
    </div>
  );
}

function Snake({ active, onScore }: { active: boolean; onScore: (g: string, s: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ snake: [[8, 8], [7, 8], [6, 8]], dir: [1, 0] as Dir, food: [13, 8], score: 0, dead: false });
  const [score, setScore] = useState(0); const [dead, setDead] = useState(false);
  const reset = () => { state.current = { snake: [[8, 8], [7, 8], [6, 8]], dir: [1, 0], food: [13, 8], score: 0, dead: false }; setScore(0); setDead(false); };
  const move = useCallback((d: string) => { const nd = DIRS[d]; const cur = state.current.dir; if (nd[0] !== -cur[0] || nd[1] !== -cur[1]) state.current.dir = nd; }, []);
  useKeys(active, move);
  useEffect(() => {
    if (!active) return;
    const cv = ref.current; if (!cv) return; const ctx = cv.getContext("2d"); if (!ctx) return;
    const id = setInterval(() => {
      const s = state.current;
      if (!s.dead) {
        const head: [number, number] = [s.snake[0][0] + s.dir[0], s.snake[0][1] + s.dir[1]];
        if (head[0] < 0 || head[1] < 0 || head[0] > 19 || head[1] > 19 || s.snake.some(q => q[0] === head[0] && q[1] === head[1])) { s.dead = true; setDead(true); }
        else {
          s.snake.unshift(head);
          if (head[0] === s.food[0] && head[1] === s.food[1]) { s.score += 10; setScore(s.score); onScore("snake", s.score); s.food = [Math.floor(Math.random() * 20), Math.floor(Math.random() * 20)]; }
          else s.snake.pop();
        }
      }
      ctx.fillStyle = "#101418"; ctx.fillRect(0, 0, 400, 400);
      ctx.fillStyle = "#fb4934"; ctx.beginPath(); ctx.arc(s.food[0] * 20 + 10, s.food[1] * 20 + 10, 7, 0, 7); ctx.fill();
      s.snake.forEach((q, i) => { ctx.fillStyle = i === 0 ? "#fabd2f" : "#8ec07c"; ctx.fillRect(q[0] * 20 + 2, q[1] * 20 + 2, 16, 16); });
    }, 130);
    return () => clearInterval(id);
  }, [active, onScore]);
  return <div><div className="flex justify-between mono text-xs mb-2"><span>SCORE {score}</span><span>{dead ? "Game over, hero." : "Eat. Grow. Repeat."}</span><button className="underline" onClick={reset}>restart</button></div>
    <canvas ref={ref} width={400} height={400} className="w-full max-w-[390px] mx-auto block rounded-xl" /><Dpad onDir={move} /></div>;
}

function Breakout({ active, onScore }: { active: boolean; onScore: (g: string, s: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0); const [msg, setMsg] = useState("Move with mouse, touch, or ← →.");
  const st = useRef({ x: 200, y: 300, vx: 2.4, vy: -3, paddle: 170, bricks: [] as boolean[], score: 0, run: true });
  const reset = () => { st.current = { x: 200, y: 300, vx: 2.4, vy: -3, paddle: 170, bricks: Array(40).fill(true), score: 0, run: true }; setScore(0); setMsg("Move with mouse, touch, or ← →."); };
  useEffect(() => { reset(); }, []);
  const move = useCallback((d: string) => { st.current.paddle = Math.max(0, Math.min(320, st.current.paddle + (d === "left" ? -28 : d === "right" ? 28 : 0))); }, []);
  useKeys(active, move);
  useEffect(() => {
    if (!active) return; const cv = ref.current; if (!cv) return; const ctx = cv.getContext("2d"); if (!ctx) return;
    let raf = 0;
    const cols = ["#c25e2e", "#e0a458", "#7a7c4f", "#51606e", "#8a4a3a"];
    const tick = () => {
      raf = requestAnimationFrame(tick); const s = st.current;
      if (s.run) {
        s.x += s.vx; s.y += s.vy;
        if (s.x < 8 || s.x > 392) s.vx *= -1;
        if (s.y < 8) s.vy *= -1;
        if (s.y > 372 && s.y < 386 && s.x > s.paddle && s.x < s.paddle + 80) { s.vy = -Math.abs(s.vy); s.vx += (s.x - s.paddle - 40) / 28; }
        if (s.y > 400) { s.run = false; setMsg("Ball lost. Restart, champion."); }
        const col = Math.floor(s.x / 50), row = Math.floor((s.y - 40) / 22);
        if (row >= 0 && row < 5 && col >= 0 && col < 8 && s.bricks[row * 8 + col]) {
          s.bricks[row * 8 + col] = false; s.vy *= -1; s.score += 10; setScore(s.score); onScore("breakout", s.score);
          if (s.bricks.every(b => !b)) { s.run = false; setMsg("Wall cleared. 🏆"); }
        }
      }
      ctx.fillStyle = "#101418"; ctx.fillRect(0, 0, 400, 400);
      s.bricks.forEach((b, i) => { if (!b) return; ctx.fillStyle = cols[Math.floor(i / 8)]; ctx.fillRect((i % 8) * 50 + 3, 40 + Math.floor(i / 8) * 22, 44, 16); });
      ctx.fillStyle = "#f3ead9"; ctx.fillRect(s.paddle, 376, 80, 10);
      ctx.beginPath(); ctx.arc(s.x, s.y, 7, 0, 7); ctx.fillStyle = "#fabd2f"; ctx.fill();
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [active, onScore]);
  const point = (e: React.PointerEvent) => { const r = (e.target as HTMLElement).getBoundingClientRect(); st.current.paddle = Math.max(0, Math.min(320, (e.clientX - r.left) / r.width * 400 - 40)); };
  return <div><div className="flex justify-between mono text-xs mb-2"><span>SCORE {score}</span><button className="underline" onClick={reset}>restart</button></div>
    <canvas ref={ref} width={400} height={400} onPointerMove={point} onPointerDown={point} className="w-full max-w-[390px] mx-auto block rounded-xl touch-none" />
    <p className="text-center text-sm mt-2 opacity-80">{msg}</p></div>;
}

const PAIRS = ["⚿", "🐾", "⌨", "☕", "🏠", "★", "◆", "●"];
function Memory({ onScore }: { onScore: (g: string, s: number) => void }) {
  const [deck, setDeck] = useState<string[]>(() => [...PAIRS, ...PAIRS].sort(() => Math.random() - 0.5));
  const [open, setOpen] = useState<number[]>([]); const [done, setDone] = useState<Set<number>>(new Set()); const [moves, setMoves] = useState(0);
  const reset = () => { setDeck([...PAIRS, ...PAIRS].sort(() => Math.random() - 0.5)); setOpen([]); setDone(new Set()); setMoves(0); };
  const pick = (i: number) => {
    if (open.includes(i) || done.has(i) || open.length === 2) return;
    const next = [...open, i]; setOpen(next);
    if (next.length === 2) {
      setMoves(m => m + 1);
      if (deck[next[0]] === deck[next[1]]) { const d = new Set(done); next.forEach(x => d.add(x)); setDone(d); setOpen([]); onScore("memory", Math.max(10, 160 - moves * 10)); }
      else setTimeout(() => setOpen([]), 650);
    }
  };
  return <div><div className="flex justify-between mono text-xs mb-2"><span>MOVES {moves}</span><span>{done.size === 16 ? "Perfect memory. 🏆" : "Find the pairs."}</span><button className="underline" onClick={reset}>restart</button></div>
    <div className="grid grid-cols-4 gap-2 max-w-[390px] mx-auto">
      {deck.map((c, i) => <button key={i} onClick={() => pick(i)} aria-label="Memory card"
        className="aspect-square rounded-xl text-2xl grid place-items-center transition-all duration-300 hover:-translate-y-1"
        style={{ background: done.has(i) ? "#7a7c4f" : open.includes(i) ? "#e0a458" : "#2e3440", color: "#141210", transform: open.includes(i) || done.has(i) ? "rotateY(0)" : "rotateY(8deg)" }}>
        {open.includes(i) || done.has(i) ? c : "?"}</button>)}
    </div></div>;
}

const GAMES = [
  { id: "chomper", name: "Maze Chomper", line: "\"It's dangerous to go alone. Take this.\"" },
  { id: "snake", name: "Snake", line: "\"Snake? Snake?! SNAAKE!\"" },
  { id: "breakout", name: "Brick Breaker", line: "\"Finish him!\" — the wall, probably." },
  { id: "memory", name: "House Memory", line: "\"A mind needs books like a sword needs a whetstone.\"" },
];
export default function Games({ onScore, onEgg }: { onScore: (g: string, s: number) => void; onEgg: (id: string) => void }) {
  const [game, setGame] = useState("chomper");
  const [best, setBest] = useState<Record<string, number>>(() => { try { return JSON.parse(localStorage.getItem("house-scores") || "{}"); } catch { return {}; } });
  const score = useCallback((g: string, s: number) => {
    onScore(g, s);
    setBest(prev => { if ((prev[g] || 0) >= s) return prev; const next = { ...prev, [g]: s }; try { localStorage.setItem("house-scores", JSON.stringify(next)); } catch { } return next; });
  }, [onScore]);
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        {GAMES.map(g => <button key={g.id} className={"game-btn" + (game === g.id ? " on" : "")}
          onClick={() => { setGame(g.id); onEgg("game-" + g.id); }}>{g.name}{best[g.id] ? ` · ${best[g.id]}` : ""}</button>)}
      </div>
      <p className="serif italic text-lg mb-4 opacity-85">{GAMES.find(g => g.id === game)?.line}</p>
      {game === "chomper" && <Chomper active onScore={score} />}
      {game === "snake" && <Snake active onScore={score} />}
      {game === "breakout" && <Breakout active onScore={score} />}
      {game === "memory" && <Memory onScore={score} />}
      <p className="mono text-[11px] mt-4 opacity-60">High scores saved on this device. Beat 100 in any game for a key hint.</p>
    </div>
  );
}
