"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { enableKeyBlips, keyBlip } from "./audio";

/* GS-OS terminal — a real inline terminal: the prompt lives inside the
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
  "konami", "secret",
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
const CHIPS = ["help", "fastfetch", "top", "skills", "projects", "meow", "matrix", "clear"];

const BANNER = [
  " ██████╗  ███████╗      ██████╗  ███████╗",
  "██╔════╝  ██╔════╝     ██╔═══██╗ ██╔════╝",
  "██║  ███╗ ███████╗     ██║   ██║ ███████╗",
  "██║   ██║ ╚════██║     ██║   ██║ ╚════██║",
  "╚██████╔╝ ███████║     ╚██████╔╝ ███████║",
  " ╚═════╝  ╚══════╝      ╚═════╝  ╚══════╝",
].join("\n");

const CAT_ASCII = ["  /\\_/\\", " ( o.o )", "  > ^ <"].join("\n");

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

export default function Terminal({
  onEnter, onToggleMusic, musicOn, overlay = false, onClose,
}: {
  onEnter: () => void;
  onToggleMusic: () => void;
  musicOn: boolean;
  overlay?: boolean;
  onClose?: () => void;
}) {
  const [lines, setLines] = useState<Line[]>([
    { id: 0, kind: "dim", text: "GS-OS v2.0 — personal system of Gurkamalpreet Singh" },
    { id: 1, kind: "dim", text: "boot ok · display ok · cat present · type `help`, or press ▶ and watch" },
  ]);
  const [showBanner, setShowBanner] = useState(true);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState("~");
  const [mode, setMode] = useState<"shell" | "top" | "matrix" | "crash">("shell");
  const [tour, setTour] = useState<{ step: number; total: number } | null>(null);
  const [tourDone, setTourDone] = useState(false);
  const [clock, setClock] = useState("");
  const idRef = useRef(2);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<string[]>([]);
  const histIdxRef = useRef(-1);
  const draftRef = useRef("");
  const tourTokenRef = useRef(0);
  const bootRef = useRef(Date.now());
  const busyRef = useRef(false);

  const print = useCallback((newLines: Omit<Line, "id">[]) => {
    setLines((l) => [...l, ...newLines.map((n) => ({ ...n, id: idRef.current++ }))]);
  }, []);

  const focusInput = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);

  useEffect(() => { focusInput(); }, [focusInput, mode]);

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
      ["OS", "GS-OS v2.0 (personal system)"],
      ["Host", "Gurkamalpreet Singh — software engineer"],
      ["Kernel", "curiosity 6.9.0-cat"],
      ["Uptime", uptimeStr() + " (this session)"],
      ["Shell", "gs-sh · type `help`"],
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
      "   G S — O S",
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
      ["shell", [["ls", "list files (try -la)"], ["cat", "read a file"], ["pwd", "where am I"], ["cd", "wander"], ["echo", "say it back"], ["date", "India time"], ["uptime", "session uptime"], ["history", "your commands"], ["clear", "clean slate"], ["banner", "the big letters"]]],
      ["play", [["top", "live processes"], ["matrix", "rain"], ["meow", "summon cat"], ["coffee", "brew"], ["fortune", "wisdom"], ["cowsay", "cow says"], ["sl", "choo choo"], ["hack", "very serious"], ["ping", "are we live"], ["secret", "hints"]]],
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

  const enterSite = useCallback(() => {
    if (overlay && onClose) onClose();
    else onEnter();
  }, [overlay, onClose, onEnter]);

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
          setShowBanner(false);
          break;
        case "banner":
          setShowBanner(true);
          print([{ kind: "orange", text: BANNER }]);
          break;
        case "music": {
          if (argLow === "on" && !musicOn) onToggleMusic();
          else if (argLow === "off" && musicOn) onToggleMusic();
          else if (!argLow) onToggleMusic();
          const willBeOn = argLow === "on" ? true : argLow === "off" ? false : !musicOn;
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
              setShowBanner(true);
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
            { kind: "error", text: `gs-sh: command not found: ${cmd}` },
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
        keyBlip(600 + Math.random() * 320);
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
    enableKeyBlips();
    const token = ++tourTokenRef.current;
    setTourDone(false);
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
    print([
      { kind: "accent", text: "✓ tour complete." },
      { kind: "out", text: "Press Enter to enter the site — or stay here and type `help` to explore." },
    ]);
    setTourDone(true);
    focusInput();
  }, [print, typeAndRun, focusInput]);

  const stopTour = useCallback((why: string) => {
    tourTokenRef.current += 1;
    busyRef.current = false;
    setTour(null);
    setInput("");
    print([{ kind: "dim", text: why }]);
    focusInput();
  }, [print, focusInput]);

  /* ghost suggestion: completion or history suffix */
  const ghost = useMemo(() => {
    if (!input || input.includes(" ")) return "";
    const lower = input.toLowerCase();
    const fromCmd = ALL_COMMANDS.find((c) => c.startsWith(lower) && c !== lower);
    if (fromCmd) return fromCmd.slice(input.length);
    const fromHist = [...historyRef.current].reverse().find((h) => h.startsWith(input) && h !== input);
    return fromHist ? fromHist.slice(input.length) : "";
  }, [input]);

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
      if (ghost && !input.includes(" ")) setInput(input + ghost + " ");
      else complete();
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setLines([]);
      setShowBanner(false);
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

  return (
    <div
      className="scanlines relative flex h-dvh w-full flex-col overflow-hidden bg-gruv-bg font-mono text-gruv-fg"
      onClick={focusInput}
    >
      {/* status bar */}
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b border-gruv-gray/25 bg-gruv-bg0h px-4 py-2.5 text-[11px] uppercase tracking-[0.22em] text-gruv-gray sm:px-8 lg:px-12">
        <span className="flex items-center gap-2.5">
          <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-gruv-green" aria-hidden />
          <span className="font-semibold text-gruv-yellow">GS-OS</span>
          <span className="hidden text-gruv-gray/70 sm:inline">/ world 00 — terminal</span>
        </span>
        <span className="hidden md:inline">guest@portfolio:{cwd} · {clock} IST · cat present</span>
        <span className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); onToggleMusic(); }}
            aria-pressed={musicOn}
            aria-label={musicOn ? "Turn music off" : "Turn music on"}
            className="border border-gruv-gray/45 px-3 py-1.5 text-gruv-fg transition hover:bg-gruv-yellow hover:text-gruv-bg0h"
          >
            {musicOn ? "♪ on" : "♪ off"}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); enterSite(); }}
            className="border border-gruv-gray/45 px-3 py-1.5 text-gruv-fg transition hover:bg-gruv-orange hover:text-gruv-bg0h"
          >
            {overlay ? "close ✕" : "skip →"}
          </button>
        </span>
      </header>

      {/* output flow — prompt lives here, inline, like a real terminal */}
      <div
        ref={scrollRef}
        className="term-glow relative z-[1] w-full flex-1 overflow-y-auto px-4 py-6 text-[15px] leading-[1.8] sm:px-8 sm:py-8 sm:text-base lg:px-12 lg:text-lg"
        aria-live="polite"
        aria-label="Terminal output"
      >
        {showBanner && (
          <div className="mb-7">
            <pre aria-hidden className="overflow-hidden whitespace-pre font-semibold leading-[1.15] text-gruv-orange" style={{ fontSize: "clamp(6.5px, 2.05vw, 15px)" }}>
              {BANNER}
            </pre>
            <p className="mt-4 text-[11px] uppercase tracking-[0.35em] text-gruv-gray sm:text-xs">
              personal system of Gurkamalpreet Singh — est. 2026
            </p>
            <div className="mt-5 border-t border-dashed border-gruv-gray/30" aria-hidden />
          </div>
        )}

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

        {/* the live prompt line */}
        {mode === "shell" && (
          <div className="relative whitespace-pre-wrap break-words" aria-label="Terminal prompt">
            <Prompt cwd={cwd} />
            <span className="font-semibold text-gruv-aqua">{input}</span>
            {ghost && <span className="text-gruv-gray/45" aria-hidden>{ghost}</span>}
            <span className="caret-blink text-gruv-yellow" aria-hidden>▊</span>
            {!input && !tour && (
              <span className="ml-2 text-gruv-gray/60">
                {tourDone ? "press Enter, or type help" : "type a command"}
              </span>
            )}
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                histIdxRef.current = -1;
                keyBlip(660 + Math.random() * 220);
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

      {/* dock: play button + chips */}
      <div className="relative z-10 shrink-0 border-t border-gruv-gray/25 bg-gruv-bg0h px-4 pb-4 pt-3 sm:px-8 sm:pb-5 lg:px-12">
        {tour ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2.5 text-sm text-gruv-yellow">
              <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-gruv-yellow" aria-hidden />
              tour running — step {tour.step}/{tour.total}
            </span>
            <span className="flex gap-1.5" aria-hidden>
              {TOUR.map((_, i) => (
                <span key={i} className={`h-1.5 w-7 ${i < tour.step ? "bg-gruv-green" : "bg-gruv-gray/35"}`} />
              ))}
            </span>
            <button onClick={(e) => { e.stopPropagation(); stopTour("tour stopped. the keyboard is yours."); }}
              className="border border-gruv-gray/45 px-4 py-2 text-[13px] text-gruv-fg transition hover:bg-gruv-red hover:text-gruv-bg0h active:scale-95">
              ■ stop
            </button>
            <button onClick={(e) => { e.stopPropagation(); stopTour("tour skipped."); enterSite(); }}
              className="border border-gruv-gray/45 px-4 py-2 text-[13px] text-gruv-fg transition hover:bg-gruv-orange hover:text-gruv-bg0h active:scale-95">
              skip → enter site
            </button>
          </div>
        ) : tourDone ? (
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={(e) => { e.stopPropagation(); enterSite(); }}
              className="bg-gruv-green px-6 py-3 text-sm font-bold text-gruv-bg0h transition hover:bg-gruv-yellow active:scale-95">
              ↵ Enter the site
            </button>
            <button onClick={(e) => { e.stopPropagation(); setTourDone(false); focusInput(); }}
              className="border border-gruv-gray/45 px-5 py-3 text-sm text-gruv-fg transition hover:bg-gruv-aqua hover:text-gruv-bg0h active:scale-95">
              stay &amp; explore — type `help`
            </button>
            <button onClick={(e) => { e.stopPropagation(); void startTour(); }}
              className="border border-gruv-gray/45 px-5 py-3 text-sm text-gruv-gray transition hover:text-gruv-yellow active:scale-95">
              ↻ replay tour
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={(e) => { e.stopPropagation(); void startTour(); }}
              aria-label="Run the guided terminal tour"
              className="group flex items-center gap-3 bg-gruv-green px-6 py-3 text-sm font-bold uppercase tracking-[0.08em] text-gruv-bg0h transition hover:bg-gruv-yellow active:scale-95"
            >
              <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-gruv-bg0h text-[11px] transition group-hover:scale-110">▶</span>
              Run the tour
            </button>
            <button onClick={(e) => { e.stopPropagation(); enterSite(); }}
              className="border border-gruv-gray/45 px-5 py-3 text-sm text-gruv-fg transition hover:bg-gruv-orange hover:text-gruv-bg0h active:scale-95">
              ↵ enter site
            </button>
            <span className="hidden text-[11px] uppercase tracking-[0.22em] text-gruv-gray/80 lg:inline">
              or type below — try fastfetch, top, matrix
            </span>
          </div>
        )}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Terminal commands">
          {CHIPS.map((c) => (
            <button
              key={c}
              onClick={(e) => { e.stopPropagation(); void typeAndRun(c); }}
              className="shrink-0 border border-gruv-gray/40 px-3.5 py-2 text-[13px] text-gruv-aqua transition hover:bg-gruv-aqua hover:text-gruv-bg0h active:scale-95"
            >
              {c}
            </button>
          ))}
        </div>
        <p className="mt-2 hidden text-[10px] uppercase tracking-[0.25em] text-gruv-gray/70 sm:block">
          [enter] enter site · [↑↓] history · [tab] complete · [ctrl+l] clear · [help] everything
        </p>
      </div>
    </div>
  );
}
