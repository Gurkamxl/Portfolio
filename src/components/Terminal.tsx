"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { disableKeyBlips, enableKeyBlips, keyBlip } from "./audio";
import WorldWelcome, { type WelcomeAction } from "./WorldWelcome";
import { CatSvg } from "./CatCompanion";

/* Portfolio terminal — a real inline terminal: the prompt lives inside the
   output flow, commands type after it, output prints below, a fresh
   prompt follows. History, tab completion with ghost text, Ctrl+L/C,
   a guided play-button tour, fastfetch/top/matrix and friends. */

type Kind = "cmd" | "out" | "dim" | "accent" | "error" | "aqua" | "green" | "purple" | "orange";
type Line = { id: number; kind: Kind; text?: string; node?: ReactNode; cwd?: string };

const ALL_COMMANDS = [
  "help", "whoami", "fastfetch", "neofetch", "top", "skills", "projects", "contact",
  "about", "ls", "cat", "pwd", "cd", "echo", "date", "uptime", "history", "clear",
  "banner", "music", "enter", "open", "retro", "exit", "sudo", "rm", "matrix",
  "coffee", "fortune", "cowsay", "sl", "vim", "nano", "ping", "hack", "meow",
  "konami", "secret", "tour", "replay",
];
const FILES: Record<string, string[]> = {
  "about.txt": [
    "Gurkamalpreet Singh — software engineer, India.",
    "B.E. CSE (Cloud Computing, 2026). Builds full-stack and cloud",
    "products end to end: database, backend, interface, motion.",
    "Available for work and freelance.",
  ],
  "skills.txt": [
    "TypeScript · JavaScript · Rust · Python · SQL",
    "Next.js · React · Tailwind · Node.js",
    "PostgreSQL · Supabase · REST APIs · cloud",
    "Three.js · GSAP · Framer Motion · Git · Linux",
  ],
  "projects.txt": [
    "01 gym management system — live: https://gym-v2-five.vercel.app",
    "02 this portfolio — live, you are inside it",
    "concept: salon/clinic booking · freelancer invoicing · enquiry responder",
  ],
  ".secret": [
    "you found the hidden file. respect.",
    "hints: konami code works on this site. so does the ` key.",
    "the cat counts your clicks. the machine core likes triples.",
  ],
};
const DIRS = ["projects", "retro", "paper-world", "home"];
const TOUR = ["whoami", "fastfetch", "skills", "projects", "contact"];
const CHIPS = ["tour", "help", "fastfetch", "top", "skills", "projects", "meow", "matrix", "clear"];

const CAT_ASCII = ["  /\\_/\\", " ( o.o )", "  > ^ <"].join("\n");

/* bold GS block logo — heavy terminal blocks, G orange / S yellow,
   same height as the three header lines; click spins it */
const GS_LOGO: [string, string][] = [
  [" ███ ", " ███ "],
  ["█    ", "█    "],
  ["█  ██", " ██  "],
  ["█   █", "    █"],
  [" ███ ", " ███ "],
];
function GsLogo() {
  const [spins, setSpins] = useState(0);
  return (
    <button
      type="button"
      aria-label="GS logo — click to spin"
      title="GS"
      onClick={(e) => { e.stopPropagation(); setSpins((s) => s + 1); }}
      className="hidden shrink-0 cursor-pointer select-none self-center transition-[filter] duration-200 hover:brightness-125 focus-visible:outline-1 focus-visible:outline-gruv-yellow sm:block"
    >
      <span
        aria-hidden
        className="block whitespace-pre text-[14px] font-bold leading-[1.05] tracking-[0.02em] transition-transform duration-700 ease-out"
        style={{ transform: `rotate(${spins * 360}deg)` }}
      >
        {GS_LOGO.map(([g, s], i) => (
          <span key={i} className="block">
            <span className="text-gruv-orange">{g}</span>
            <span className="text-gruv-yellow">{s}</span>
          </span>
        ))}
      </span>
    </button>
  );
}

/* clean session header, like a real shell login — no welcome
   composition inside the terminal (that lives on the shutter) */
function SessionHeader() {
  return (
    <div className="mb-7">
      <div className="flex items-start gap-5">
        <GsLogo />
        <div className="text-[13px] leading-[1.75] sm:text-sm">
          <p className="text-gruv-gray">last login: just now on ttys000 · session live</p>
          <p>
            <span className="font-semibold text-gruv-yellow">Gurkamalpreet Singh</span>
            <span className="text-gruv-gray"> — software engineer · India · </span>
            <span className="text-gruv-green">available for work</span>
          </p>
          <p className="text-gruv-gray">
            type <span className="text-gruv-aqua">help</span> for commands ·{" "}
            <span className="text-gruv-aqua">tour</span> to watch it drive ·{" "}
            <span className="text-gruv-yellow">Enter</span> to go inside
          </p>
        </div>
      </div>
      <p aria-hidden className="mt-5 overflow-hidden whitespace-nowrap text-gruv-gray/35">{"─".repeat(96)}</p>
    </div>
  );
}

function linkify(text: string) {
  return text.split(/(https:\/\/[^\s]+)/g).map((part, i) =>
    part.startsWith("https://") ? (
      <a key={i} href={part} target="_blank" rel="noreferrer"
        className="text-gruv-blue underline decoration-gruv-blue/50 underline-offset-4 hover:text-gruv-aqua"
        onClick={(e) => e.stopPropagation()}>
        {part}
      </a>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function levenshtein(a: string, b: string) {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length];
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Prompt({ cwd }: { cwd: string }) {
  return (
    <span className="shrink-0 select-none">
      <span className="font-semibold text-gruv-green">guest</span>
      <span className="hidden text-gruv-gray sm:inline">@</span>
      <span className="hidden text-gruv-blue sm:inline">portfolio</span>
      <span className="text-gruv-gray">:</span>
      <span className="text-gruv-yellow">{cwd}</span>
      <span className="text-gruv-gray">$ </span>
    </span>
  );
}

const KIND_CLASS: Record<Kind, string> = {
  cmd: "text-gruv-fg", out: "text-gruv-fg", dim: "text-gruv-gray",
  accent: "font-semibold text-gruv-yellow", error: "text-gruv-red",
  aqua: "text-gruv-aqua", green: "text-gruv-green",
  purple: "text-gruv-purple", orange: "text-gruv-orange",
};

/* live `top` process table */
function TopView() {
  const base = useMemo(
    () => [
      { pid: 101, name: "creativity", base: 62 },
      { pid: 102, name: "orbit-machine", base: 44 },
      { pid: 103, name: "cat", base: 18 },
      { pid: 104, name: "coffee", base: 33 },
      { pid: 105, name: "music", base: 12 },
      { pid: 106, name: "terminal", base: 8 },
      { pid: 107, name: "sleep", base: 2 },
    ],
    [],
  );
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 700);
    return () => clearInterval(id);
  }, []);
  const rows = base
    .map((p, i) => ({
      ...p,
      cpu: Math.max(1, Math.min(98, p.base + Math.round(Math.sin(tick * 0.9 + i * 1.7) * 14 + Math.sin(tick * 0.37 + i) * 6))),
    }))
    .sort((a, b) => b.cpu - a.cpu);
  return (
    <div className="my-2 border border-gruv-gray/35 bg-gruv-bg0h px-3 py-3 text-[13px] leading-[1.7] sm:text-sm" role="status" aria-label="Live process table. Press q to exit.">
      <p className="text-gruv-yellow">GS-OS top — {rows.length} processes · cat supervised</p>
      <p className="text-gruv-gray">{"  PID  PROCESS          CPU"}</p>
      {rows.map((r) => (
        <p key={r.pid} className="whitespace-pre">
          <span className="text-gruv-gray">{String(r.pid).padStart(5)}  </span>
          <span className="text-gruv-aqua">{r.name.padEnd(16)}</span>
          <span className={r.cpu > 60 ? "text-gruv-red" : r.cpu > 30 ? "text-gruv-yellow" : "text-gruv-green"}>
            {"█".repeat(Math.round(r.cpu / 5)).padEnd(20, "░")}
          </span>
          <span className="text-gruv-fg"> {r.cpu}%</span>
        </p>
      ))}
      <p className="mt-1 text-gruv-gray">press <span className="text-gruv-yellow">q</span> / Esc / Ctrl+C to exit</p>
    </div>
  );
}

/* matrix rain overlay */
function MatrixRain() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    const chars = "アイウエオカキクケコサシスセソ0123456789GS<>/\\|";
    const colW = 16;
    const cols = Math.floor(canvas.width / colW);
    const drops = Array.from({ length: cols }, () => Math.floor(Math.random() * -40));
    let raf = 0;
    let last = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 50) return;
      last = t;
      ctx.fillStyle = "rgba(29,32,33,0.16)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = "15px monospace";
      for (let i = 0; i < cols; i++) {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = Math.random() < 0.08 ? "#ebdbb2" : "#b8bb26";
        ctx.fillText(ch, i * colW, drops[i] * colW);
        drops[i] += 1;
        if (drops[i] * colW > canvas.height && Math.random() > 0.976) drops[i] = 0;
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="absolute inset-0 z-30 bg-gruv-bg0h" role="status" aria-label="Matrix rain. Press Escape to exit.">
      <canvas ref={ref} className="h-full w-full" />
      <p className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-gruv-bg0h px-3 py-1 text-xs text-gruv-gray">
        wake up, guest… <span className="text-gruv-yellow">Esc</span> to exit
      </p>
    </div>
  );
}

/* The cat helper lives on the right side of the terminal (where the
   old rail was). Its note keeps rotating terminal tips; clicking the
   cat makes it jump/spin with a fresh tip, clicking the note advances
   the tip. It hands over to the site cat when you enter the site. */
const CAT_TIPS = [
  "type `help` for every command",
  "try `fastfetch` — system + human info",
  "press Tab to autocomplete a command",
  "`top` shows the live processes (q exits)",
  "type `meow`. trust me.",
  "↑ / ↓ walks your command history",
  "`ls -la` shows hidden things…",
  "Ctrl+L clears the screen",
  "type `tour` and I'll drive",
  "`secret` lists the easter eggs",
];

function CatHelper() {
  const [tip, setTip] = useState(0);
  const [noteOpen, setNoteOpen] = useState(true);
  const [blink, setBlink] = useState(false);
  const [jumpKey, setJumpKey] = useState(0);
  const clicks = useRef(0);
  const [milestone, setMilestone] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => { setMilestone(null); setTip((t) => (t + 1) % CAT_TIPS.length); }, 5200);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 160);
    }, 3800);
    return () => clearInterval(id);
  }, []);

  const nextTip = () => { setMilestone(null); setTip((t) => (t + 1) % CAT_TIPS.length); };

  return (
    <div className="absolute bottom-[4.25rem] right-3 z-20 flex items-end gap-2 sm:right-6 lg:hidden">
      {noteOpen ? (
        <div
          role="button"
          tabIndex={0}
          onClick={(e) => { e.stopPropagation(); nextTip(); }}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); nextTip(); } }}
          aria-label="Next cat tip"
          className="relative mb-9 max-w-[168px] cursor-pointer border border-dashed border-gruv-gray/45 bg-gruv-bg0h px-3 py-2.5 text-left text-[12px] leading-snug text-gruv-fg transition hover:border-gruv-yellow lg:max-w-[224px] lg:text-[13px]"
        >
          <span className="mb-1 block text-[9px] uppercase tracking-[0.3em] text-gruv-purple">cat says · tap for next</span>
          {milestone ?? CAT_TIPS[tip]}
          <button
            aria-label="Hide the cat note"
            onClick={(e) => { e.stopPropagation(); setNoteOpen(false); }}
            className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border border-gruv-gray/45 bg-gruv-bg text-[10px] text-gruv-gray hover:text-gruv-fg"
          >×</button>
        </div>
      ) : null}
      <button
        key={jumpKey}
        onClick={(e) => {
          e.stopPropagation();
          clicks.current += 1;
          setJumpKey((k) => k + 1);
          setNoteOpen(true);
          if (clicks.current === 5) setMilestone("five clicks. terminal staff, honorary.");
          else if (clicks.current === 10) setMilestone("ten. we run this terminal together now.");
          else nextTip();
        }}
        aria-label="Ask the terminal cat for a tip"
        data-cursor-label="Meow"
        className={`h-[58px] w-[65px] shrink-0 lg:h-[92px] lg:w-[104px] ${jumpKey > 0 ? "cat-jump" : ""}`}
      >
        <CatSvg blink={blink} />
      </button>
    </div>
  );
}

/* Right split pane (desktop): upper = the cat at its desk, coding;
   lower = live monitor strip + enter button. Everything fits the
   pane at common heights — no pane scroll. Mobile keeps CatHelper. */
const CAT_SPEECH = [
  "shhh… I'm coding. You explore the portfolio.",
  "ok fine. type `help`, I'll allow it.",
  "this is why the build fails.",
  "petting tax: one star on GitHub.",
  "…one more click and I deploy on a Friday.",
];

function CatPane({ onEnter, onCommand }: { onEnter: () => void; onCommand: (c: string) => void }) {
  const [speech, setSpeech] = useState<string | null>(null);
  const [disturbed, setDisturbed] = useState(false);
  const speechIdx = useRef(0);
  const speechTimer = useRef<number | undefined>(undefined);
  const [tip, setTip] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const startRef = useRef(Date.now());
  const still = reducedMotion();
  const [hover, setHover] = useState<string | null>(null);
  const [burst, setBurst] = useState<{ k: string; n: number }>({ k: "", n: 0 });
  const [coffeeFull, setCoffeeFull] = useState(false);
  const [fast, setFast] = useState(false);
  const [lampOn, setLampOn] = useState(true);
  const [palette, setPalette] = useState(0);
  const [clockFmt, setClockFmt] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    const id = setInterval(() => setTip((t) => (t + 1) % CAT_TIPS.length), 5200);
    return () => clearInterval(id);
  }, []);

  const say = (text: string, cat = false) => {
    window.clearTimeout(speechTimer.current);
    setSpeech(text);
    setDisturbed(cat);
    speechTimer.current = window.setTimeout(() => { setSpeech(null); setDisturbed(false); speechIdx.current = 0; }, 3600);
  };
  const pokeCat = () => {
    if (speechIdx.current >= CAT_SPEECH.length) {
      speechIdx.current = 0;
      setSpeech(null);
      setDisturbed(false);
      return;
    }
    say(CAT_SPEECH[speechIdx.current], true);
    speechIdx.current += 1;
  };
  const fire = (k: string) => setBurst((b) => ({ k, n: b.n + 1 }));
  const item = (label: string, action: () => void) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": label,
    "data-cursor-label": label.split(" — ")[0],
    className: "pane-item",
    onClick: (e: React.MouseEvent) => { e.stopPropagation(); action(); },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); action(); }
    },
    onMouseEnter: () => setHover(label),
    onMouseLeave: () => setHover(null),
    onFocus: () => setHover(label),
    onBlur: () => setHover(null),
  });

  const actions = {
    books: () => { fire("books"); say("the stack, in print. running `skills`."); onCommand("skills"); },
    coffee: () => {
      fire("coffee"); setCoffeeFull(true);
      say("refilled. productivity +40%.");
      window.setTimeout(() => setCoffeeFull(false), 7000);
    },
    keyboard: () => {
      fire("keyboard"); setFast(true);
      say("fine. typing faster. happy?");
      window.setTimeout(() => setFast(false), 2600);
    },
    mouse: () => { fire("mouse"); say("mouse moved. very productive."); },
    monitor: () => {
      fire("monitor"); setPalette((x) => (x + 1) % 3);
      say("new theme. running `fastfetch`.");
      onCommand("fastfetch");
    },
    lamp: () => { setLampOn((v) => !v); say(lampOn ? "lights out. coding in the dark now." : "warm light. proper desk hours."); },
    plant: () => { fire("plant"); setTip((t) => (t + 1) % CAT_TIPS.length); say("watered. fresh tip below."); },
    sticky: () => { fire("sticky"); say("note says: type `secret`."); },
  };

  const ist = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).format(now);
  const ist12 = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true,
  }).format(now).toUpperCase();
  const dateLine = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", weekday: "short", day: "2-digit", month: "short", year: "numeric",
  }).format(now);
  const dateBig = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", weekday: "short", day: "2-digit", month: "short",
  }).format(now).toUpperCase().replace(",", " ·");
  const upS = Math.floor((now.getTime() - startRef.current) / 1000);
  const uptime = `${String(Math.floor(upS / 60)).padStart(2, "0")}:${String(upS % 60).padStart(2, "0")}`;
  const clockMain = clockFmt === 0 ? ist : clockFmt === 1 ? ist12 : dateBig;
  const clockSub = clockFmt === 0 ? `${dateLine} · India` : clockFmt === 1 ? `${dateLine} · IST` : `session up ${uptime} · ${ist} IST`;
  const clockTag = clockFmt === 0 ? "24H IST" : clockFmt === 1 ? "12H IST" : "DATE";
  const t = still ? 0 : upS;
  const bars: [string, number, string][] = [
    ["creativity", Math.round(72 + Math.sin(t * 0.7) * 16), "#fabd2f"],
    ["coffee", coffeeFull ? 96 : Math.round(48 + Math.sin(t * 0.45 + 2) * 20), "#fe8019"],
    ["cat-focus", disturbed ? 12 : Math.round(84 + Math.sin(t * 0.9 + 4) * 10), "#b8bb26"],
  ];
  const palettes = [
    ["#d3869b", "#83a598", "#a89984", "#b8bb26", "#fabd2f", "#8ec07c", "#a89984", "#fe8019"],
    ["#8ec07c", "#fabd2f", "#a89984", "#83a598", "#d3869b", "#b8bb26", "#a89984", "#fb4934"],
    ["#83a598", "#fe8019", "#a89984", "#fabd2f", "#8ec07c", "#d3869b", "#a89984", "#b8bb26"],
  ];
  const codeWidths = [62, 88, 44, 74, 52, 96, 38, 68];

  return (
    <aside
      aria-label="Cat at work and live monitor"
      className="hidden w-[clamp(360px,34vw,460px)] shrink-0 flex-col overflow-hidden border-l border-dashed border-gruv-gray/30 bg-[#242424] lg:flex"
    >
      {/* upper ~58%: the cat's workspace — every item clickable */}
      <div className="relative flex min-h-0 flex-[58] flex-col px-4 pb-1 pt-3.5">
        <p className="flex shrink-0 items-center justify-between text-[10px] uppercase tracking-[0.28em] text-gruv-gray">
          <span><span className="text-gruv-purple">pane 01</span> · cat@work</span>
          <span className={disturbed ? "text-gruv-orange" : "text-gruv-green"}>{disturbed ? "● disturbed" : "● coding"}</span>
        </p>
        <div className="relative min-h-0 w-full flex-1">
          <svg viewBox="0 0 400 312" className="h-full w-full" role="img" aria-label="A cat typing code at a desk with books, coffee, lamp and plant" preserveAspectRatio="xMidYMid meet">
            <defs>
              <clipPath id="cat-code-clip"><rect x="242" y="50" width="136" height="88" /></clipPath>
            </defs>
            {/* lamp glow: solid warm wash, toggled by the lamp */}
            <polygon points="66,132 104,124 168,230 34,230" fill="#fabd2f" opacity={lampOn ? 0.1 : 0} className="pane-glow" />
            {/* sticky notes */}
            <g {...item("sticky note — read it", actions.sticky)}>
              <rect x="140" y="18" width="58" height="52" fill="transparent" />
              <g className={burst.k === "sticky" ? "pane-wiggle" : ""} key={`sticky-${burst.n}`}>
                <rect x="148" y="26" width="34" height="34" fill="#fabd2f" opacity="0.88" transform="rotate(-4 165 43)" />
                <path d="M155 38 L176 36 M155 46 L170 44" stroke="#282828" strokeWidth="2" strokeLinecap="round" />
                <rect x="182" y="36" width="26" height="26" fill="#d3869b" opacity="0.8" transform="rotate(5 195 49)" />
                <path d="M188 47 L202 48" stroke="#282828" strokeWidth="2" strokeLinecap="round" />
              </g>
            </g>
            {/* plant on a shelf */}
            <g {...item("plant — water it", actions.plant)}>
              <rect x="8" y="6" width="74" height="64" fill="transparent" />
              <path d="M12 62 L82 62" stroke="#a89984" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="4 4" />
              <g className={burst.k === "plant" ? "pane-wiggle" : ""} key={`plant-${burst.n}`}>
                <path d="M47 44 q-16 -20 -28 -18 q8 16 24 22 M47 42 q-2 -24 8 -32 q8 16 -2 30 M47 44 q14 -18 27 -16 q-6 15 -23 20" fill="none" stroke="#b8bb26" strokeWidth="3" strokeLinecap="round" />
                <path d="M34 44 L60 44 L56 62 L38 62 Z" fill="#3c3836" stroke="#fe8019" strokeWidth="1.6" strokeLinejoin="round" />
              </g>
            </g>
            {/* desk lamp */}
            <g {...item("lamp — toggle light", actions.lamp)}>
              <rect x="18" y="92" width="96" height="140" fill="transparent" />
              <path d="M44 228 L44 156 L76 122" fill="none" stroke="#a89984" strokeWidth="3" strokeLinecap="round" />
              <circle cx="44" cy="156" r="4" fill="#a89984" />
              <polygon points="58,112 94,100 106,128 68,138" fill={lampOn ? "#fabd2f" : "#3c3836"} stroke="#a89984" strokeOpacity="0.7" strokeWidth="1.6" strokeLinejoin="round" className="pane-glow" />
              <ellipse cx="44" cy="230" rx="18" ry="4" fill="#3c3836" stroke="#a89984" strokeOpacity="0.6" strokeWidth="1.4" />
            </g>
            {/* monitor */}
            <g {...item("monitor — switch theme", actions.monitor)}>
              <rect x="226" y="34" width="168" height="122" fill="transparent" />
              <rect x="232" y="42" width="156" height="104" rx="6" fill="#1d2021" stroke="#a89984" strokeOpacity="0.55" strokeWidth="1.6" />
              <g clipPath="url(#cat-code-clip)">
                <g className="pane-code">
                  {[0, 96].map((dy) => (
                    <g key={dy}>
                      {codeWidths.map((w, i) => (
                        <rect key={i} x={250 + (i % 3) * 10} y={58 + dy + i * 11} width={w} height="4.5" rx="2" fill={palettes[palette][i]} opacity="0.85" />
                      ))}
                    </g>
                  ))}
                </g>
                <g className={burst.k === "mouse" ? "pane-cursor-wiggle" : ""} key={`cursor-${burst.n}`}>
                  <path d="M330 96 l0 16 l4.5 -4 l3 7 l3.4 -1.6 l-3 -6.6 l6 0 Z" fill="#ebdbb2" stroke="#282828" strokeWidth="1" />
                </g>
                <rect x="250" y="128" width="7" height="11" fill="#fabd2f" className="caret-blink" />
              </g>
              <path d="M310 146 L310 168 M274 168 L346 168 M292 168 L292 228 M328 168 L328 228" stroke="#a89984" strokeOpacity="0.4" strokeWidth="2.2" strokeLinecap="round" />
            </g>
            {/* desk */}
            <path d="M14 230 L390 230" stroke="#a89984" strokeOpacity="0.4" strokeWidth="1.6" strokeDasharray="5 5" />
            {/* books stack */}
            <g {...item("books — run skills", actions.books)}>
              <rect x="40" y="164" width="86" height="68" fill="transparent" />
              <g transform="translate(-10 0)">
                <g className={burst.k === "books" ? "pane-book-tilt" : ""} key={`books-${burst.n}`}>
                  <rect x="58" y="212" width="70" height="16" rx="2" fill="#3c3836" stroke="#83a598" strokeWidth="1.6" />
                  <rect x="64" y="196" width="60" height="16" rx="2" fill="#3c3836" stroke="#d3869b" strokeWidth="1.6" />
                  <rect x="70" y="180" width="50" height="16" rx="2" fill="#3c3836" stroke="#fabd2f" strokeWidth="1.6" />
                  <path d="M66 220 L118 220 M72 204 L116 204 M78 188 L112 188" stroke="#ebdbb2" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
                </g>
              </g>
            </g>
            {/* tail + chair + body, from behind */}
            <path className="pane-tail" d="M104 262 q-40 8 -48 -24 q-4 -20 12 -30" fill="none" stroke="#ebdbb2" strokeOpacity="0.8" strokeWidth="7" strokeLinecap="round" />
            <path d="M92 282 q0 -88 66 -88 q66 0 66 88" fill="none" stroke="#a89984" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 6" />
            <ellipse cx="158" cy="228" rx="54" ry="56" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" />
            <path d="M126 198 q32 13 64 0 M122 226 q36 13 72 0" fill="none" stroke="#ebdbb2" strokeOpacity="0.28" strokeWidth="2.4" strokeLinecap="round" />
            {/* head: turns back when poked */}
            <g className={`pane-head ${disturbed ? "pane-head-back" : ""}`}>
              <polygon points="124,104 118,64 150,86" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" strokeLinejoin="round" />
              <polygon points="192,104 198,64 166,86" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" strokeLinejoin="round" />
              <polygon points="128,96 125,75 142,87" fill="#d3869b" opacity="0.75" />
              <polygon points="188,96 191,75 174,87" fill="#d3869b" opacity="0.75" />
              <circle cx="158" cy="128" r="44" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" />
              <path d="M136 92 q4 12 0 22 M158 88 q0 12 0 22 M180 92 q-4 12 0 22" fill="none" stroke="#ebdbb2" strokeOpacity="0.3" strokeWidth="2.4" strokeLinecap="round" />
              <g className="pane-face" opacity={disturbed ? 1 : 0}>
                <circle cx="142" cy="126" r="4.2" fill="#fabd2f" />
                <circle cx="174" cy="126" r="4.2" fill="#fabd2f" />
                <path d="M153 140 q5 4 10 0 M158 140 q0 6 -6 7 M158 140 q0 6 6 7" fill="none" stroke="#ebdbb2" strokeWidth="2" strokeLinecap="round" />
                <path d="M106 134 L132 138 M108 148 L132 144 M210 134 L184 138 M208 148 L184 144" stroke="#a89984" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            </g>
            {/* keyboard */}
            <g {...item("keyboard — type faster", actions.keyboard)}>
              <rect x="156" y="240" width="188" height="48" fill="transparent" />
              <polygon points="176,252 322,252 338,278 160,278" fill="#1d2021" stroke="#a89984" strokeOpacity="0.55" strokeWidth="1.5" />
              <g className={burst.k === "keyboard" ? "pane-keys-flash" : ""} key={`keys-${burst.n}`} fill="#a89984" opacity="0.65">
                {[260, 269].map((y) => [188, 214, 240, 266, 292].map((x) => (
                  <rect key={`${x}-${y}`} x={x} y={y} width="16" height="4" rx="2" />
                )))}
              </g>
            </g>
            {/* mouse */}
            <g {...item("mouse — wiggle it", actions.mouse)}>
              <rect x="336" y="240" width="52" height="44" fill="transparent" />
              <path d="M356 254 q-6 -22 14 -30" fill="none" stroke="#a89984" strokeOpacity="0.5" strokeWidth="1.6" />
              <g className={burst.k === "mouse" ? "pane-wiggle" : ""} key={`mouse-${burst.n}`}>
                <ellipse cx="360" cy="266" rx="17" ry="11" fill="#3c3836" stroke="#8ec07c" strokeWidth="1.6" />
                <path d="M360 256 L360 264" stroke="#8ec07c" strokeWidth="2" strokeLinecap="round" />
              </g>
            </g>
            {/* coffee: on the desk right of the cat, clear of its silhouette */}
            <g {...item("coffee — refill", actions.coffee)}>
              <rect x="224" y="168" width="66" height="66" fill="transparent" />
              <g className={burst.k === "coffee" ? "pane-steam-burst" : ""} key={`coffee-${burst.n}`}>
                <path className="pane-steam" d="M248 202 q4 -8 0 -15 q-4 -7 0 -14" fill="none" stroke="#a89984" strokeWidth="1.8" strokeLinecap="round" />
                <path className="pane-steam pane-steam-2" d="M260 202 q4 -8 0 -15 q-4 -7 0 -14" fill="none" stroke="#a89984" strokeWidth="1.8" strokeLinecap="round" />
              </g>
              <ellipse cx="256" cy="230" rx="25" ry="4" fill="#1d2021" stroke="#a89984" strokeOpacity="0.55" strokeWidth="1.4" />
              <rect x="238" y="206" width="32" height="22" rx="3" fill="#3c3836" stroke="#fe8019" strokeWidth="1.6" />
              <path d="M270 210 q11 3 0 13" fill="none" stroke="#fe8019" strokeWidth="1.8" />
              <path d="M244 217 L264 217" stroke="#fe8019" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
            </g>
            {/* paws: typing, or one raised to mouth when disturbed */}
            {disturbed ? (
              <g>
                <ellipse cx="216" cy="262" rx="17" ry="11" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" />
                <ellipse cx="180" cy="152" rx="14" ry="17" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.9" strokeWidth="2" transform="rotate(-18 180 152)" />
              </g>
            ) : (
              <g>
                <ellipse className={`pane-paw-a ${fast ? "pane-paw-fast" : ""}`} cx="208" cy="260" rx="17" ry="11" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" />
                <ellipse className={`pane-paw-b ${fast ? "pane-paw-fast" : ""}`} cx="248" cy="264" rx="17" ry="11" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" />
              </g>
            )}
            {/* cat hit area on top of head/body */}
            <g {...item("cat — poke it", pokeCat)}>
              <circle cx="158" cy="128" r="48" fill="transparent" />
              <ellipse cx="158" cy="228" rx="52" ry="52" fill="transparent" />
            </g>
          </svg>
          {speech && (
            <span className="absolute left-0 top-1 max-w-[238px] border border-dashed border-gruv-yellow/60 bg-gruv-bg0h px-3 py-2 text-left text-[13px] leading-snug text-gruv-fg">
              <span className="mb-0.5 block text-[9px] uppercase tracking-[0.3em] text-gruv-purple">cat says</span>
              {speech}
            </span>
          )}
          {hover && !speech && (
            <span className="pointer-events-none absolute bottom-1 left-0 border border-dashed border-gruv-gray/45 bg-gruv-bg0h px-2 py-1 text-[11px] text-gruv-aqua">
              {hover}
            </span>
          )}
        </div>
      </div>

      {/* lower ~42%: terminal clock + live monitor + enter */}
      <div className="flex min-h-0 flex-[42] flex-col justify-between gap-2 overflow-hidden border-t border-dashed border-gruv-gray/30 px-4 py-3">
        <p className="flex shrink-0 items-baseline justify-between text-[12px] text-gruv-gray">
          <span className="text-[10px] uppercase tracking-[0.28em]"><span className="text-gruv-purple">pane 02</span> · monitor</span>
          <span>up <span className="text-gruv-aqua">{uptime}</span></span>
        </p>
        <button
          onClick={(e) => { e.stopPropagation(); setClockFmt((f) => (f + 1) % 3); }}
          aria-label={`Clock, ${clockTag}. Activate to change format.`}
          data-cursor-label="Clock"
          title="click: 24h → 12h → date"
          className="group shrink-0 border border-dashed border-gruv-gray/40 bg-gruv-bg0h px-3.5 py-2 text-left transition hover:border-gruv-yellow active:scale-[0.99]"
        >
          <span className="flex items-baseline justify-between gap-2">
            <span aria-hidden className="text-[32px] font-bold leading-none tracking-[0.06em] text-gruv-yellow [font-variant-numeric:tabular-nums]">
              {[...clockMain].map((ch, i) => (
                <span key={`${i}-${ch}`} className={ch === ":" ? "caret-blink text-gruv-orange" : "pane-digit"}>{ch}</span>
              ))}
            </span>
            <span className="shrink-0 text-[10px] uppercase tracking-[0.24em] text-gruv-purple">{clockTag} ↻</span>
          </span>
          <span className="mt-1 block text-[11.5px] leading-none text-gruv-gray">{clockSub}</span>
        </button>
        <div className="shrink-0 space-y-1.5" aria-hidden>
          {bars.map(([label, v, c]) => (
            <p key={label} className="flex items-center gap-2.5 text-[11px] leading-none text-gruv-gray">
              <span className="w-[74px] shrink-0">{label}</span>
              <span className="h-[7px] flex-1 bg-gruv-bg0h">
                <span className="block h-full transition-[width] duration-1000 ease-linear" style={{ width: `${v}%`, background: c }} />
              </span>
              <span className="w-8 shrink-0 text-right text-gruv-fg">{v}%</span>
            </p>
          ))}
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); setTip((x) => (x + 1) % CAT_TIPS.length); }}
          aria-label="Next cat tip"
          className="shrink-0 border border-dashed border-gruv-gray/40 bg-gruv-bg0h px-3 py-1.5 text-left text-[12.5px] leading-snug text-gruv-fg transition hover:border-gruv-yellow"
        >
          <span className="mr-2 text-[9px] uppercase tracking-[0.28em] text-gruv-purple">tip</span>
          {CAT_TIPS[tip]}
        </button>
        <p className="flex shrink-0 items-center gap-1 text-[13px] leading-none" role="group" aria-label="Quick commands">
          <span aria-hidden className="mr-1 text-gruv-gray">→</span>
          {["help", "projects", "contact"].map((c) => (
            <button key={c} onClick={(e) => { e.stopPropagation(); onCommand(c); }}
              className="px-1.5 py-0.5 text-gruv-aqua underline decoration-dotted underline-offset-4 transition hover:text-gruv-yellow active:scale-95">
              {c}
            </button>
          ))}
        </p>
        <button
          onClick={(e) => { e.stopPropagation(); onEnter(); }}
          aria-label="Enter the site"
          data-cursor-label="Enter"
          className="group relative shrink-0 overflow-hidden bg-gruv-green py-2.5 text-left text-gruv-bg0h transition active:scale-[0.98]"
        >
          <span aria-hidden className="absolute inset-0 translate-y-full bg-gruv-orange transition-transform duration-300 ease-out group-hover:translate-y-0" />
          <span className="relative flex items-center justify-between px-4">
            <span className="text-[15px] font-bold uppercase tracking-[0.18em]">↵ Enter the site</span>
            <span aria-hidden className="text-lg font-bold transition-transform duration-300 group-hover:translate-x-1.5">→</span>
          </span>
        </button>
      </div>
    </aside>
  );
}

export default function Terminal({
  onEnter, onSkip, onToggleMusic, musicOn, overlay = false, onClose,
}: {
  onEnter: () => void;
  onSkip?: () => void;
  onToggleMusic: () => void;
  musicOn: boolean;
  overlay?: boolean;
  onClose?: () => void;
}) {
  const [lines, setLines] = useState<Line[]>([{ id: 0, kind: "out", node: <SessionHeader /> }]);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState("~");
  const [mode, setMode] = useState<"shell" | "top" | "matrix" | "crash">("shell");
  const [tour, setTour] = useState<{ step: number; total: number } | null>(null);
  const [tourDone, setTourDone] = useState(false);
  /* after the tour, `tour` sits at the prompt as a ghost suggestion
     (Tab / → / click accepts it) until the visitor types anything */
  const [replayHint, setReplayHint] = useState(false);
  /* entry sequence, first visit only: welcome shutter (auto-lifts,
     no button) -> blurred terminal with only the play button sharp
     -> play unblurs and starts the tour. Repeat visitors and the
     overlay go straight to an open terminal. */
  const [gate, setGate] = useState<"welcome" | "play" | "open">(overlay ? "open" : "welcome");
  const shutterOpen = gate === "welcome";
  const playRef = useRef<HTMLButtonElement>(null);
  const [clock, setClock] = useState("");
  const idRef = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<string[]>([]);
  const histIdxRef = useRef(-1);
  const draftRef = useRef("");
  const tourTokenRef = useRef(0);
  const bootRef = useRef(Date.now());
  const busyRef = useRef(false);
  const tourStarterRef = useRef<() => Promise<void>>(async () => {});
  const mountedRef = useRef(true);

  const print = useCallback((newLines: Omit<Line, "id">[]) => {
    setLines((l) => [...l, ...newLines.map((n) => ({ ...n, id: idRef.current++ }))]);
  }, []);

  const focusInput = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);

  useLayoutEffect(() => {
    if (overlay) return;
    const force = new URLSearchParams(window.location.search).has("welcome");
    const seen = (() => { try { return localStorage.getItem("gs-welcome-terminal") === "1"; } catch { return false; } })();
    if (!force && (seen || reducedMotion())) setGate("open");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (gate === "open") focusInput(); }, [focusInput, mode, gate]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion() ? "auto" : "smooth" });
  }, [lines, input, mode, tourDone]);

  useEffect(() => {
    const fmt = () =>
      setClock(new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour12: false }));
    fmt();
    const id = setInterval(fmt, 1000);
    return () => clearInterval(id);
  }, []);

  const uptimeStr = () => {
    const s = Math.floor((Date.now() - bootRef.current) / 1000);
    const m = Math.floor(s / 60);
    return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
  };

  /* ---------- rich outputs ---------- */

  const fastfetchNode = (): ReactNode => {
    const info: [string, string][] = [
      ["guest@portfolio", ""],
      ["OS", "GS-OS (personal system)"],
      ["Host", "Gurkamalpreet Singh — software engineer"],
      ["Kernel", "curiosity 6.9.0-cat"],
      ["Uptime", uptimeStr() + " (this session)"],
      ["Shell", "guest shell · type `help`"],
      ["Terminal", "this one, full-screen Gruvbox"],
      ["Theme", "Gruvbox dark · cream paper beyond"],
      ["Degree", "B.E. CSE, Cloud Computing 2026"],
      ["Location", "India · remote"],
      ["Flagship", "gym platform — live"],
      ["Cat", "present, supervising"],
    ];
    const logo = [
      "  ██████╗ ███████╗",
      " ██╔════╝ ██╔════╝",
      " ██║  ███╗███████╗",
      " ██║   ██║╚════██║",
      " ╚██████╔╝███████║",
      "  ╚═════╝ ╚══════╝",
      "  gurkamalpreet",
      "",
    ];
    const palette = ["#fb4934", "#b8bb26", "#fabd2f", "#83a598", "#d3869b", "#8ec07c", "#fe8019", "#ebdbb2"];
    return (
      <div className="my-2 flex flex-wrap gap-x-8 gap-y-3">
        <pre aria-hidden className="whitespace-pre font-semibold leading-[1.35] text-gruv-orange" style={{ fontSize: "clamp(9px,2.4vw,14px)" }}>
          {logo.join("\n")}
        </pre>
        <div className="min-w-[240px] text-[13px] leading-[1.75] sm:text-sm">
          {info.map(([k, v], i) =>
            i === 0 ? (
              <p key={k}>
                <span className="font-semibold text-gruv-green">guest</span>
                <span className="text-gruv-gray">@</span>
                <span className="font-semibold text-gruv-blue">portfolio</span>
                <span className="block text-gruv-gray">{"─".repeat(22)}</span>
              </p>
            ) : (
              <p key={k}>
                <span className="font-semibold text-gruv-yellow">{k}:</span>{" "}
                <span className="text-gruv-fg">{v}</span>
              </p>
            ),
          )}
          <p className="mt-2 flex gap-1" aria-hidden>
            {palette.map((c) => (
              <span key={c} className="inline-block h-3.5 w-6" style={{ background: c }} />
            ))}
          </p>
        </div>
      </div>
    );
  };

  const helpNode = (): ReactNode => {
    const groups: [string, [string, string][]][] = [
      ["about me", [["whoami", "who is this"], ["fastfetch", "system + human info"], ["about", "the short story"], ["skills", "the stack"], ["projects", "what's built"], ["contact", "reach me"]]],
      ["shell", [["ls", "list files (try -la)"], ["cat", "read a file"], ["pwd", "where am I"], ["cd", "wander"], ["echo", "say it back"], ["date", "India time"], ["uptime", "session uptime"], ["history", "your commands"], ["clear", "clean slate"], ["banner", "session header"]]],
      ["play", [["tour", "guided tour"], ["replay", "tour again"], ["top", "live processes"], ["matrix", "rain"], ["meow", "summon cat"], ["coffee", "brew"], ["fortune", "wisdom"], ["cowsay", "cow says"], ["sl", "choo choo"], ["hack", "very serious"], ["ping", "are we live"], ["secret", "hints"]]],
      ["site", [["enter", "go inside"], ["music", "on / off"], ["retro", "arcade status"], ["exit", "leave terminal"]]],
    ];
    return (
      <div className="my-1">
        {groups.map(([g, cmds]) => (
          <div key={g} className="mb-2.5">
            <p className="text-[11px] uppercase tracking-[0.3em] text-gruv-purple">{g}</p>
            <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
              {cmds.map(([c, desc]) => (
                <button key={c} onClick={(e) => { e.stopPropagation(); void typeAndRun(c); }}
                  className="group text-left" aria-label={`Run ${c}`}>
                  <span className="font-semibold text-gruv-aqua group-hover:bg-gruv-aqua group-hover:text-gruv-bg0h">{c}</span>
                  <span className="text-gruv-gray"> — {desc}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="text-gruv-gray">tips: ↑/↓ history · Tab completes · Ctrl+L clears · empty Enter enters the site</p>
      </div>
    );
  };

  /* ---------- command engine ---------- */

  /* kill the tour loop and its typing sound right now — entering the
     site, closing the overlay, or unmounting must never leave blips
     running behind the hero */
  const haltTour = useCallback(() => {
    tourTokenRef.current += 1;
    busyRef.current = false;
    setTour(null);
    disableKeyBlips();
  }, []);

  const enterSite = useCallback(() => {
    haltTour();
    if (overlay && onClose) onClose();
    else onEnter();
  }, [overlay, onClose, onEnter, haltTour]);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; tourTokenRef.current += 1; disableKeyBlips(); };
  }, []);

  const staged = async (steps: [number, Omit<Line, "id">[]][], token: number) => {
    for (const [delay, ls] of steps) {
      await wait(reducedMotion() ? 30 : delay);
      if (tourTokenRef.current !== token) return;
      print(ls);
    }
  };

  const runCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      const [head, ...rest] = trimmed.split(/\s+/);
      const cmd = (head || "").toLowerCase();
      const arg = rest.join(" ");
      const argLow = arg.toLowerCase();
      print([{ kind: "cmd", text: trimmed, cwd }]);
      if (!trimmed) return;

      switch (cmd) {
        case "help":
          print([{ kind: "out", node: helpNode() }]);
          break;
        case "whoami":
          print([
            { kind: "accent", text: "Gurkamalpreet Singh" },
            { kind: "out", text: "Software Engineer · B.E. CSE (Cloud Computing, 2026) · India" },
            { kind: "out", text: "Building full-stack and cloud products. Available for work and freelance." },
          ]);
          break;
        case "about":
          print([
            { kind: "out", text: "Engineer who builds products end to end — database, backend," },
            { kind: "out", text: "interface, and the motion that makes it feel alive." },
            { kind: "out", text: "Flagship: a live multi-gym management platform." },
            { kind: "dim", text: "scroll the paper world inside for the full story." },
          ]);
          break;
        case "fastfetch":
        case "neofetch":
          print([{ kind: "out", node: fastfetchNode() }]);
          break;
        case "top":
          setMode("top");
          break;
        case "skills":
          print([
            { kind: "out", text: "working with:" },
            { kind: "aqua", text: "  TypeScript · JavaScript · Rust · Python · SQL" },
            { kind: "aqua", text: "  Next.js · React · Tailwind · Node.js" },
            { kind: "aqua", text: "  PostgreSQL · Supabase · REST APIs · cloud" },
            { kind: "aqua", text: "  Three.js · GSAP · Framer Motion · Git · Linux" },
          ]);
          break;
        case "projects":
          print([
            { kind: "accent", text: "01 · Gym management system — live" },
            { kind: "out", text: "     Multi-gym platform: members, payments, classes, member portal," },
            { kind: "out", text: "     public gym websites. https://gym-v2-five.vercel.app" },
            { kind: "accent", text: "02 · This portfolio — live" },
            { kind: "out", text: "     You are inside it. The terminal is world 00." },
            { kind: "dim", text: "concept / in progress: salon-clinic booking · freelancer invoicing · enquiry responder" },
          ]);
          break;
        case "contact":
          print([
            { kind: "out", text: "GitHub: https://github.com/Gurkamxl" },
            { kind: "dim", text: "More contact routes open with the contact world." },
          ]);
          break;
        case "ls": {
          const all = argLow.includes("-a") || argLow.includes("-la") || argLow.includes("-al");
          print([
            { kind: "out", node: (
              <span className="flex flex-wrap gap-x-6">
                {DIRS.map((d) => <span key={d} className="font-semibold text-gruv-blue">{d}/</span>)}
                {Object.keys(FILES).filter((f) => all || !f.startsWith(".")).map((f) => (
                  <span key={f} className={f.startsWith(".") ? "text-gruv-purple" : "text-gruv-fg"}>{f}</span>
                ))}
              </span>
            ) },
            ...(all ? [] : [{ kind: "dim" as const, text: "psst — `ls -la` shows hidden things." }]),
          ]);
          break;
        }
        case "cat": {
          if (!argLow) {
            print([{ kind: "out", text: CAT_ASCII }, { kind: "dim", text: "(usage: cat about.txt — or just enjoy the cat)" }]);
            window.dispatchEvent(new CustomEvent("gs-cat", { detail: { message: "You summoned me from the terminal. Respect." } }));
          } else if (FILES[argLow]) {
            print(FILES[argLow].map((t) => ({ kind: "out" as const, text: t })));
          } else {
            print([{ kind: "error", text: `cat: ${arg}: no such file` }, { kind: "dim", text: "try `ls -la` first." }]);
          }
          break;
        }
        case "meow":
          print([
            { kind: "orange", text: CAT_ASCII },
            { kind: "out", text: "mrrp. the house cat acknowledges you." },
          ]);
          window.dispatchEvent(new CustomEvent("gs-cat", { detail: { message: "Mrrp. Terminal visitor. I like you already." } }));
          break;
        case "pwd":
          print([{ kind: "out", text: cwd === "~" ? "/home/guest" : `/home/guest/${cwd.replace("~/", "")}` }]);
          break;
        case "cd": {
          if (!argLow || argLow === "~" || argLow === "home" || argLow === "..") {
            setCwd("~");
            print([{ kind: "dim", text: "home. the cat is on the rug." }]);
          } else if (DIRS.includes(argLow.replace("/", ""))) {
            const d = argLow.replace("/", "");
            setCwd(`~/${d}`);
            print([{ kind: "dim", text: d === "retro" ? "the arcade door is locked… for now. (next build stage)" : `you wander into ${d}/ — not much here yet, the real thing is inside the site.` }]);
          } else {
            print([{ kind: "error", text: `cd: no such directory: ${arg}` }]);
          }
          break;
        }
        case "echo":
          print([{ kind: "out", text: arg || "" }]);
          break;
        case "date":
          print([{ kind: "out", text: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "medium" }) + " IST" }]);
          break;
        case "uptime":
          print([{ kind: "out", text: `up ${uptimeStr()} · 1 user · load average: cat, coffee, curiosity` }]);
          break;
        case "history":
          print(historyRef.current.length
            ? historyRef.current.map((h, i) => ({ kind: "out" as const, text: `  ${i + 1}  ${h}` }))
            : [{ kind: "dim", text: "no history yet. make some." }]);
          break;
        case "clear":
          setLines([]);
          break;
        case "banner":
          print([{ kind: "out", node: <SessionHeader /> }]);
          break;
        case "music": {
          if (argLow === "on" && !musicOn) onToggleMusic();
          else if (argLow === "off" && musicOn) onToggleMusic();
          else if (!argLow) onToggleMusic();
          const willBeOn = argLow === "on" ? true : argLow === "off" ? false : !musicOn;
          if (!willBeOn) disableKeyBlips();
          print([{ kind: "out", text: willBeOn ? "music on. quiet ambient, generated live." : "music off. silence, as the cat prefers." }]);
          break;
        }
        case "enter":
        case "open":
          print([{ kind: "dim", text: "entering the site…" }]);
          setTimeout(enterSite, reducedMotion() ? 30 : 380);
          break;
        case "exit":
          print([{ kind: "dim", text: overlay ? "closing terminal — back to the site." : "logout. (taking you inside instead)" }]);
          setTimeout(enterSite, reducedMotion() ? 30 : 380);
          break;
        case "tour":
        case "replay":
          print([{ kind: "purple", text: "starting the guided tour…" }]);
          setTimeout(() => void tourStarterRef.current(), 60);
          break;
        case "retro":
          print([
            { kind: "accent", text: "insert coin…" },
            { kind: "out", text: "The retro arcade world opens in the next build stage. The cat is guarding the cabinet." },
          ]);
          break;
        case "sudo":
          if (argLow.includes("sandwich")) {
            print([{ kind: "out", text: "🥪 okay. one sandwich, made with root privileges." }]);
          } else {
            print([{ kind: "out", text: "guest is not in the sudoers file. this incident will be reported to the cat." }]);
          }
          break;
        case "rm": {
          if (argLow.includes("-rf") && (argLow.includes("/") || argLow.includes("*"))) {
            setMode("crash");
            const token = ++tourTokenRef.current;
            void (async () => {
              await wait(reducedMotion() ? 200 : 2600);
              if (tourTokenRef.current !== token) return;
              setMode("shell");
              setLines([
                { id: idRef.current++, kind: "dim", text: "GS-OS rebooted. everything is fine. it was a joke. the cat stopped you." },
                { id: idRef.current++, kind: "dim", text: "type `help`, or press Enter to go inside." },
              ]);
              focusInput();
            })();
          } else {
            print([{ kind: "out", text: "rm: permission denied — this filesystem is mostly vibes anyway." }]);
          }
          break;
        }
        case "matrix":
          print([{ kind: "green", text: "following the white rabbit… (Esc to exit)" }]);
          setTimeout(() => setMode("matrix"), reducedMotion() ? 30 : 420);
          break;
        case "coffee":
          print([
            { kind: "orange", text: "      ( (" },
            { kind: "orange", text: "       ) )" },
            { kind: "orange", text: "    ┌───────┐" },
            { kind: "orange", text: "    │       │]" },
            { kind: "orange", text: "    └───────┘" },
            { kind: "dim", text: "brewed. productivity +12%. (results may vary)" },
          ]);
          break;
        case "fortune": {
          const fortunes = [
            "First rule of this terminal: we DO talk about this terminal.",
            "I'll be back. — every deploy, eventually.",
            "May the Force be with your uptime.",
            "Believe in the me that believes in you. Ship it.",
            "It's dangerous to go alone. Take the cat.",
            "ship the small thing today; the big thing is watching.",
            "the cat says: nap, then deploy.",
            "a recruiter will click the orbit machine. make it spin well.",
            "your next commit is braver than your last excuse.",
            "cream paper, rust ink, honest numbers. that's the brand.",
          ];
          print([{ kind: "purple", text: "✦ " + fortunes[Math.floor(Math.random() * fortunes.length)] }]);
          break;
        }
        case "cowsay": {
          const msg = arg || "moo. hire Gurkamalpreet.";
          const bar = "─".repeat(Math.min(msg.length, 44) + 2);
          print([
            { kind: "out", text: `  ┌${bar}┐` },
            { kind: "out", text: `  │ ${msg.slice(0, 44)} │` },
            { kind: "out", text: `  └${bar}┘` },
            { kind: "out", text: "        \\   ^__^" },
            { kind: "out", text: "         \\  (oo)\\_______" },
            { kind: "out", text: "            (__)\\       )\\/\\" },
            { kind: "out", text: "                ||----w |" },
            { kind: "out", text: "                ||     ||" },
          ]);
          break;
        }
        case "sl":
          print([{ kind: "out", node: (
            <span className="sl-train block overflow-hidden whitespace-pre text-gruv-yellow" aria-label="A train crosses the terminal">
              {"      ====        ________                ___________\n  _D _|  |_______/        \\__I_I_____===__|_________| \n   |(_)---  |   H\\________/ |   |        =|___ ___|   \n   /     |  |   H  |  |     |   |         ||_| |_||   \n  |      |  |   H  |__--------------------| [___] |   \n  | ________|___H__/__|_____/[][]~\\_______|       |   \n  |/ |   |-----------I_____I [][] []  D   |=======|__ \n__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|__ \n |/-=|___|=    ||    ||    ||    |_____/~\\___/        \n  \\_/      \\O=====O=====O=====O_/      \\_/            "}
            </span>
          ) }, { kind: "dim", text: "you meant `ls`. everyone does. the train forgives you." }]);
          break;
        case "vim":
          print([{ kind: "out", text: "vim opened. good luck getting out. (hint: this is a joke, you're free)" }]);
          break;
        case "nano":
          print([{ kind: "out", text: "nano: the friendly one. still not installed. the cat uses paw-pad." }]);
          break;
        case "ping": {
          const token = ++tourTokenRef.current;
          print([{ kind: "out", text: "PING portfolio (127.0.0.1): 56 data bytes" }]);
          void staged([
            [420, [{ kind: "out", text: "64 bytes from portfolio: time=0.42 ms" }]],
            [420, [{ kind: "out", text: "64 bytes from portfolio: time=0.38 ms" }]],
            [420, [{ kind: "green", text: "--- portfolio ping statistics: 2 transmitted, 2 received, 0% loss. we're live." }]],
          ], token);
          break;
        }
        case "hack": {
          const token = ++tourTokenRef.current;
          print([{ kind: "green", text: "initiating very serious hack sequence…" }]);
          void staged([
            [520, [{ kind: "dim", text: "bypassing firewall… done (it was open)" }]],
            [560, [{ kind: "dim", text: "downloading mainframe… [██████░░░░] 60%" }]],
            [560, [{ kind: "dim", text: "downloading mainframe… [██████████] 100%" }]],
            [520, [{ kind: "accent", text: "access granted: you may now hire Gurkamalpreet. github.com/Gurkamxl" }]],
          ], token);
          break;
        }
        case "konami":
          print([{ kind: "purple", text: "↑ ↑ ↓ ↓ ← → ← → B A — try it on the site. the cat knows." }]);
          break;
        case "secret":
          print([
            { kind: "purple", text: "easter eggs live here:" },
            { kind: "out", text: "  · konami code anywhere on the site" },
            { kind: "out", text: "  · press ` (backtick) inside the site to reopen this terminal" },
            { kind: "out", text: "  · type meow or hire on the page · click the cat a lot" },
            { kind: "out", text: "  · click the GS logo 5 times · triple-click the machine core" },
            { kind: "out", text: "  · ls -la, then cat what you find" },
          ]);
          break;
        default: {
          const best = ALL_COMMANDS.map((c) => [c, levenshtein(cmd, c)] as const).sort((a, b) => a[1] - b[1])[0];
          print([
            { kind: "error", text: `guest@portfolio: command not found: ${cmd}` },
            ...(best && best[1] <= 2
              ? [{ kind: "dim" as const, text: `did you mean \`${best[0]}\`?` }]
              : [{ kind: "dim" as const, text: "type `help` — or just press Enter to go in." }]),
          ]);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cwd, musicOn, overlay, onClose, onEnter, onToggleMusic, print],
  );

  /* type a command into the inline prompt at human rhythm, then run it */
  const typeAndRun = useCallback(
    async (command: string, token?: number) => {
      if (busyRef.current && token === undefined) return;
      busyRef.current = true;
      setTourDone(false);
      const reduced = reducedMotion();
      for (let i = 1; i <= command.length; i++) {
        if (token !== undefined && tourTokenRef.current !== token) { busyRef.current = false; return; }
        setInput(command.slice(0, i));
        if (token !== undefined) keyBlip(600 + Math.random() * 320);
        await wait(reduced ? 5 : 42 + Math.random() * 68);
      }
      await wait(reduced ? 30 : 340);
      if (token !== undefined && tourTokenRef.current !== token) { busyRef.current = false; return; }
      setInput("");
      historyRef.current.push(command);
      runCommand(command);
      busyRef.current = false;
    },
    [runCommand],
  );

  const startTour = useCallback(async () => {
    if (!mountedRef.current) return;
    enableKeyBlips();
    const token = ++tourTokenRef.current;
    setTourDone(false);
    setReplayHint(false);
    setInput("");
    print([
      { kind: "purple", text: "▶ guided tour — sit back. type anything to take over." },
    ]);
    for (let i = 0; i < TOUR.length; i++) {
      if (tourTokenRef.current !== token) return;
      setTour({ step: i + 1, total: TOUR.length });
      await wait(reducedMotion() ? 60 : 520);
      if (tourTokenRef.current !== token) return;
      await typeAndRun(TOUR[i], token);
      await wait(reducedMotion() ? 80 : 1150);
    }
    if (tourTokenRef.current !== token) return;
    setTour(null);
    disableKeyBlips();
    /* finale is plain output in the flow — no floating box over the
       text, no extra buttons. The one enter button lives in the
       right pane (chips row on mobile); staying = just keep typing,
       replay = the `tour` ghost suggestion now sitting at the prompt */
    print([
      { kind: "accent", text: "✓ tour complete." },
      { kind: "out", text: "press Enter or use the enter button to go inside · stay and type `help` to explore · Tab accepts `tour` to replay it" },
    ]);
    setTourDone(true);
    setReplayHint(true);
    focusInput();
  }, [print, typeAndRun, focusInput]);

  tourStarterRef.current = startTour;

  /* welcome shutter lifted on its own: now the blurred play gate */
  const onShutterDone = useCallback((action: WelcomeAction) => {
    if (action === "manual" && !overlay && onSkip) { onSkip(); return; }
    setGate(action === "skip" ? "open" : "play");
  }, [overlay, onSkip]);

  const playFromGate = useCallback(() => {
    setGate("open");
    window.setTimeout(() => { if (mountedRef.current) void startTour(); }, 420);
  }, [startTour]);

  const manualFromGate = useCallback(() => {
    setGate("open");
    window.setTimeout(focusInput, 60);
  }, [focusInput]);

  /* Enter / Esc at the play gate = explore yourself, unblurred */
  useEffect(() => {
    if (gate !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        manualFromGate();
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (!overlay && onSkip) onSkip(); else manualFromGate();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [gate, manualFromGate, overlay, onSkip]);

  const stopTour = useCallback((why: string) => {
    tourTokenRef.current += 1;
    busyRef.current = false;
    setTour(null);
    disableKeyBlips();
    setInput("");
    print([{ kind: "dim", text: why }]);
    focusInput();
  }, [print, focusInput]);

  /* ghost suggestion: after the tour it is `tour` itself (replay);
     otherwise completion or history suffix */
  const ghost = useMemo(() => {
    if (replayHint && !input) return "tour";
    if (!input || input.includes(" ")) return "";
    const lower = input.toLowerCase();
    const fromCmd = ALL_COMMANDS.find((c) => c.startsWith(lower) && c !== lower);
    if (fromCmd) return fromCmd.slice(input.length);
    const fromHist = [...historyRef.current].reverse().find((h) => h.startsWith(input) && h !== input);
    return fromHist ? fromHist.slice(input.length) : "";
  }, [input, replayHint]);

  const acceptGhost = useCallback(() => {
    if (!ghost || input.includes(" ")) return false;
    setInput(input + ghost + " ");
    setReplayHint(false);
    return true;
  }, [ghost, input]);

  const complete = () => {
    const parts = input.split(/\s+/);
    if (parts.length <= 1) {
      const matches = ALL_COMMANDS.filter((c) => c.startsWith(parts[0].toLowerCase()));
      if (matches.length === 1) setInput(matches[0] + " ");
      else if (matches.length > 1) {
        const common = matches.reduce((a, b) => {
          let i = 0;
          while (i < a.length && a[i] === b[i]) i++;
          return a.slice(0, i);
        });
        if (common.length > parts[0].length) setInput(common);
        print([{ kind: "dim", text: matches.join("   ") }]);
      }
    } else if (["cat", "cd"].includes(parts[0].toLowerCase())) {
      const pool = parts[0].toLowerCase() === "cat" ? Object.keys(FILES) : DIRS;
      const matches = pool.filter((f) => f.startsWith(parts[1].toLowerCase()));
      if (matches.length === 1) setInput(`${parts[0]} ${matches[0]}`);
      else if (matches.length > 1) print([{ kind: "dim", text: matches.join("   ") }]);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (gate !== "open") return;
    if (mode === "top" || mode === "matrix") {
      if (e.key === "q" || e.key === "Escape" || (e.ctrlKey && e.key.toLowerCase() === "c")) {
        e.preventDefault();
        setMode("shell");
        print([{ kind: "dim", text: mode === "top" ? "^C — top closed." : "matrix closed. welcome back." }]);
      }
      return;
    }
    if (tour && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      stopTour("tour interrupted — the keyboard is yours.");
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const value = input;
      setInput("");
      histIdxRef.current = -1;
      if (!value.trim()) {
        print([{ kind: "cmd", text: "", cwd }]);
        if (tourDone || !overlay) {
          print([{ kind: "dim", text: "entering the site…" }]);
          setTimeout(enterSite, reducedMotion() ? 30 : 320);
        }
        return;
      }
      historyRef.current.push(value.trim());
      runCommand(value);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const h = historyRef.current;
      if (!h.length) return;
      if (histIdxRef.current === -1) draftRef.current = input;
      histIdxRef.current = Math.min(histIdxRef.current + 1, h.length - 1);
      setInput(h[h.length - 1 - histIdxRef.current]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const h = historyRef.current;
      if (histIdxRef.current <= 0) {
        histIdxRef.current = -1;
        setInput(draftRef.current);
      } else {
        histIdxRef.current -= 1;
        setInput(h[h.length - 1 - histIdxRef.current]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (!acceptGhost()) complete();
    } else if (e.key === "ArrowRight" && ghost && e.currentTarget.selectionStart === input.length) {
      /* → at end of line accepts the suggestion (incl. replay `tour`);
         empty Enter still enters the site, untouched */
      e.preventDefault();
      acceptGhost();
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setLines([]);
    } else if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      print([{ kind: "cmd", text: input + "^C", cwd }]);
      setInput("");
      histIdxRef.current = -1;
    }
  };

  /* global keys while top/matrix/crash are up (input may lose focus) */
  useEffect(() => {
    if (mode === "shell") return;
    const onKey = (e: KeyboardEvent) => {
      if (mode === "crash") return;
      if (e.key === "q" || e.key === "Escape" || (e.ctrlKey && e.key.toLowerCase() === "c")) {
        e.preventDefault();
        setMode("shell");
        print([{ kind: "dim", text: mode === "top" ? "^C — top closed." : "matrix closed. welcome back." }]);
        focusInput();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, print, focusInput]);

  /* tour progress is a slim bar in the layout flow (between output
     and the chips row) while the tour runs — never floating over
     text. No finale box and no extra enter/stay/replay buttons:
     the one enter button is in the right pane (chips row on
     mobile), staying is just typing, replay is the ghost `tour`
     suggestion at the prompt. */
  const tourControls = tour ? (
    <div className="flex shrink-0 items-center gap-3 border-t border-dashed border-gruv-gray/30 px-4 py-2 sm:px-10">
      <span className="flex items-center gap-2.5 text-sm text-gruv-yellow">
        <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-gruv-yellow" aria-hidden />
        tour {tour.step}/{tour.total}
      </span>
      <span className="hidden gap-1.5 sm:flex" aria-hidden>
        {TOUR.map((_, i) => (
          <span key={i} className={`h-1.5 w-7 ${i < tour.step ? "bg-gruv-green" : "bg-gruv-gray/35"}`} />
        ))}
      </span>
      <button onClick={(e) => { e.stopPropagation(); stopTour("tour stopped. the keyboard is yours."); }}
        className="ml-auto border border-gruv-gray/45 px-3 py-1.5 text-[13px] text-gruv-fg transition hover:bg-gruv-red hover:text-gruv-bg0h active:scale-95">
        ■ stop
      </button>
    </div>
  ) : null;

  return (
    <div
      className="scanlines term-bg relative flex h-dvh w-full flex-col overflow-hidden bg-gruv-bg font-mono text-gruv-fg"
      onClick={() => { if (gate === "open") focusInput(); }}
    >
      {/* everything terminal; blurred behind the play gate, sharp
          once play (or Enter / click elsewhere) opens it */}
      <div
        aria-hidden={gate !== "open"}
        inert={gate !== "open"}
        className="relative flex min-h-0 flex-1 flex-col"
        style={{
          filter: gate === "open" ? "none" : "blur(11px) brightness(0.68)",
          transform: gate === "open" ? "none" : "scale(1.015)",
          transition: "filter .65s cubic-bezier(.22,1,.36,1), transform .65s cubic-bezier(.22,1,.36,1)",
          pointerEvents: gate === "open" ? "auto" : "none",
        }}
      >

      <div aria-hidden className="term-vignette pointer-events-none absolute inset-0 z-[3]" />

      {/* slim top line */}
      <header className="relative z-10 flex h-10 shrink-0 items-center justify-between gap-3 border-b border-dashed border-gruv-gray/30 px-4 text-[10px] uppercase tracking-[0.22em] text-gruv-gray sm:px-6">
        <span className="flex items-center gap-2.5">
          <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-gruv-green" aria-hidden />
          <span className="font-semibold tracking-[0.3em] text-gruv-yellow">GS-OS</span>
          <span className="text-gruv-gray/50">|</span>
          <span><span className="text-gruv-green">guest</span>@<span className="text-gruv-blue">portfolio</span></span>
          <span className="hidden text-gruv-gray/60 sm:inline">— terminal · world 00</span>
        </span>
        <span className="flex items-center gap-4">
          <span className="hidden md:inline">{clock} IST · cat present</span>
          <button onClick={(e) => { e.stopPropagation(); if (musicOn) disableKeyBlips(); onToggleMusic(); }}
            aria-pressed={musicOn} aria-label={musicOn ? "Turn music off" : "Turn music on"}
            className="underline decoration-dotted underline-offset-4 transition hover:text-gruv-yellow">
            {musicOn ? "♪ on" : "♪ off"}
          </button>
          <button onClick={(e) => { e.stopPropagation(); if (!overlay && onSkip) { haltTour(); onSkip(); } else enterSite(); }}
            className="underline decoration-dotted underline-offset-4 transition hover:text-gruv-orange">
            {overlay ? "close ✕" : "skip →"}
          </button>
        </span>
      </header>

      <div className="relative z-[1] flex min-h-0 flex-1">
        {/* main column: session header + output flow */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div
            ref={scrollRef}
            className="term-glow w-full flex-1 overflow-y-auto px-5 pb-10 pt-6 text-[15px] leading-[1.8] sm:px-10 sm:pt-9 sm:text-base lg:text-lg"
            aria-live="polite"
            aria-label="Terminal output"
          >
            {lines.map((l) => (
              <div key={l.id} className={`whitespace-pre-wrap break-words ${KIND_CLASS[l.kind]}`}>
                {l.kind === "cmd" ? (
                  <>
                    <Prompt cwd={l.cwd ?? "~"} />
                    <span className="font-semibold text-gruv-aqua">{l.text}</span>
                  </>
                ) : l.node ? (
                  l.node
                ) : (
                  linkify(l.text ?? "")
                )}
              </div>
            ))}

            {mode === "top" && <TopView />}

            {mode === "shell" && (
              <div className="relative whitespace-pre-wrap break-words" aria-label="Terminal prompt">
                <Prompt cwd={cwd} />
                <span className="font-semibold text-gruv-aqua">{input}</span>
                {ghost && (
                  <span
                    className="relative z-10 cursor-pointer text-gruv-gray/45"
                    aria-hidden
                    title={replayHint && !input ? "accept: replay the tour" : undefined}
                    onClick={(e) => { e.stopPropagation(); acceptGhost(); focusInput(); }}
                  >
                    {ghost}
                  </span>
                )}
                <span className="caret-blink text-gruv-yellow" aria-hidden>▊</span>
                {!input && !tour && (
                  <span className="ml-2 text-gruv-gray/60">
                    {replayHint
                      ? "↹ replay · ↵ go inside"
                      : tourDone
                        ? "press Enter, or type help"
                        : "type a command"}
                  </span>
                )}
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (e.target.value) setReplayHint(false);
                    histIdxRef.current = -1;
                  }}
                  onKeyDown={onKeyDown}
                  autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
                  aria-label="Terminal command input. Press Enter to enter the site, or type help for commands."
                  className="absolute inset-0 h-full w-full text-base opacity-0 outline-none"
                  style={{ caretColor: "transparent" }}
                />
              </div>
            )}
            {mode !== "shell" && mode !== "crash" && (
              <p className="text-gruv-gray">[{mode} running — q / Esc to exit]</p>
            )}
          </div>

          {tourControls}

          {/* slim command row, every size — no dock, no rail */}
          <div className="flex shrink-0 items-center gap-2 border-t border-dashed border-gruv-gray/30 px-4 py-2 sm:px-10">
            <span aria-hidden className="hidden shrink-0 text-[10px] uppercase tracking-[0.3em] text-gruv-purple sm:inline">try</span>
            <div className="flex flex-1 gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Terminal commands">
              {CHIPS.map((c) => (
                <button key={c} onClick={(e) => { e.stopPropagation(); void typeAndRun(c); }}
                  className="shrink-0 px-2 py-1.5 text-[13px] text-gruv-aqua underline decoration-dotted underline-offset-4 transition hover:text-gruv-yellow active:scale-95">
                  {c}
                </button>
              ))}
            </div>
            {/* the single enter button on mobile (pane hidden);
                desktop's one enter button is in the right pane */}
            <button onClick={(e) => { e.stopPropagation(); enterSite(); }}
              className="shrink-0 border border-gruv-orange px-3.5 py-1.5 text-[13px] text-gruv-orange transition hover:bg-gruv-orange hover:text-gruv-bg0h active:scale-95 lg:hidden">
              ↵ enter
            </button>
          </div>
        </div>
        <CatPane onEnter={enterSite} onCommand={(c) => void typeAndRun(c)} />
      </div>

      <CatHelper />

      {mode === "matrix" && <MatrixRain />}

      {mode === "crash" && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-gruv-bg0h px-6 text-center" role="alert">
          <p className="text-6xl text-gruv-red" aria-hidden>:(</p>
          <p className="mt-6 max-w-md text-gruv-fg">
            GS-OS ran into a problem: someone typed <span className="text-gruv-red">rm -rf /</span>
          </p>
          <p className="mt-2 text-sm text-gruv-gray">collecting cat hair… rebooting… nothing was harmed.</p>
          <p className="caret-blink mt-6 text-gruv-yellow" aria-hidden>▊</p>
        </div>
      )}

      </div>

      {/* play gate: the only sharp thing on screen. Play unblurs and
          starts the tour; click elsewhere / Enter / Esc unblurs to a
          manual terminal. Shown once, first visit only. */}
      {gate === "play" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Play the guided terminal tour, or click anywhere to explore yourself"
          onClick={manualFromGate}
          className="absolute inset-0 z-40 px-6"
        >
          {/* button centre pinned to exact viewport centre (50%/50%);
              hint is positioned absolutely below so it cannot shift it */}
          <div className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 sm:h-36 sm:w-36">
            <button
              ref={playRef}
              onClick={(e) => { e.stopPropagation(); playFromGate(); }}
              aria-label="Play the guided terminal tour"
              data-cursor-label="Play"
              className="group flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-full border-2 border-gruv-green bg-gruv-bg0h/70 text-gruv-green shadow-[0_0_0_10px_rgba(29,32,33,0.45)] transition hover:bg-gruv-green hover:text-gruv-bg0h active:scale-95"
            >
              <span aria-hidden className="text-5xl leading-none transition group-hover:scale-125">▶</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.24em]">run tour</span>
            </button>
          </div>
          {!overlay && onSkip && (
            <button onClick={(e) => { e.stopPropagation(); onSkip(); }}
              className="absolute bottom-8 right-8 border border-gruv-gray/45 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-gruv-fg transition hover:bg-gruv-yellow hover:text-gruv-bg0h">
              skip to site →
            </button>
          )}
          <p className="absolute left-1/2 top-[calc(50%+92px)] w-full max-w-md -translate-x-1/2 px-6 text-center text-[12px] text-gruv-gray sm:top-[calc(50%+100px)]">
            click anywhere else, or press Enter, to explore yourself
          </p>
        </div>
      )}

      {shutterOpen && (
        <WorldWelcome
          storageKey="gs-welcome-terminal"
          eyebrow="world 00 · the terminal · guest@portfolio"
          subtitle="to Gurkamalpreet Singh's terminal"
          theme={{
            bg: "#282828", bgAlt: "#242424", fg: "#ebdbb2",
            muted: "#a89984", accent: "#b8bb26",
            line: "rgba(168,153,132,0.28)", mono: true,
          }}
          onDone={onShutterDone}
        />
      )}
    </div>
  );
}
