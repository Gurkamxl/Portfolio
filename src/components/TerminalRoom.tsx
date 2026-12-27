"use client";
import { useEffect, useRef, useState } from "react";

const LINES: Record<string, string[]> = {
  help: ["commands: whoami · fastfetch · skills · projects · contact · ls · cat <file>", "top · date · uptime · echo · pwd · history · clear · banner · fortune", "coffee · matrix · sudo · meow · konami · secret · rules · tour · open <room>", "rooms: foyer study library gym arcade lab"],
  whoami: ["Gurkamalpreet Singh — software engineer.", "B.E. CSE, Cloud Computing, 2026. India, remote worldwide."],
  fastfetch: ["  GS    OS: Engineer's House 1.0", "        Host: Gurkamalpreet Singh", "        Kernel: full-stack + cloud", "        Shell: curiosity", "        Uptime: since the first commit", "        Theme: Gruvbox dark"],
  skills: ["Languages  TypeScript · JavaScript · Python · SQL", "Frontend   Next.js · React · Tailwind · Three.js · GSAP", "Backend    Node · PostgreSQL · Supabase · REST", "Cloud      Vercel · cloud architecture · deployment"],
  projects: ["01 Gym management system — LIVE  gym-v2-five.vercel.app", "02-11 Concept builds in the Gym Room. Flip the cards."],
  contact: ["GitHub  github.com/Gurkamxl", "The Lab at the end of the house has the rest."],
  ls: ["study/  library/  gym-room/  arcade/  lab/  .secret"],
  pwd: ["/home/gurkamalpreet/engineers-house/study"],
  coffee: ["☕ Brewing… the cat supervises quality."],
  meow: ["The cat looks up. \"You rang?\""],
  secret: ["Five keys. Five rooms. The Lab remembers."],
  rules: ["First rule of this house: you do talk about this house."],
  fortune: ["\"Do, or do not. There is no try.\"", "\"I'll be back.\" — every visitor, hopefully.", "\"Believe in the me that believes in you.\"", "\"May the Force be with you.\"", "\"Whatever you lose, you'll find it again.\""],
  sudo: ["Nice try. The cat is root here."],
  konami: ["↑ ↑ ↓ ↓ ← → ← → B A — try it outside the terminal."],
  banner: ["  ██████╗ ███████╗", " ██╔════╝ ██╔════╝", " ██║  ███╗███████╗", " ██║   ██║╚════██║", " ╚██████╔╝███████║", "  ╚═════╝ ╚══════╝"],
};
const FILES: Record<string, string[]> = {
  ".secret": ["You found it. Egg counted. The cat pretends not to care."],
  "readme": ["This house is the portfolio. Scroll is the drone."],
  "keys": ["study · library · gym · arcade · lab"],
};
const CHIPS = ["help", "whoami", "fastfetch", "skills", "projects", "tour", "fortune", "meow"];

export default function TerminalRoom({ onEgg, go }: { onEgg: (id: string) => void; go: (room: string) => void }) {
  const [out, setOut] = useState<string[]>(["Last login: just now, from the foyer.", "Type `help`, or press play and watch the tour."]);
  const [input, setInput] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [catLine, setCatLine] = useState("shhh… I'm coding. You explore the house.");
  const scrollRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: 99999 }); }, [out, input]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const print = (lines: string[]) => setOut(o => [...o.slice(-160), ...lines]);
  const run = (raw: string) => {
    const cmd = raw.trim(); if (!cmd) return;
    print([`guest@house:~$ ${cmd}`]); setHist(h => [cmd, ...h]); setHi(-1);
    const [head, ...rest] = cmd.toLowerCase().split(/\s+/);
    const arg = rest.join(" ");
    if (head === "clear") { setOut([]); return; }
    if (head === "date") return print([new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST"]);
    if (head === "uptime") return print(["up " + Math.max(1, Math.round(performance.now() / 60000)) + " min, load average: curiosity"]);
    if (head === "echo") return print([arg || ""]);
    if (head === "history") return print(hist.slice().reverse().map((h, i) => `${i + 1}  ${h}`));
    if (head === "cat") { const f = FILES[arg]; if (arg === ".secret") onEgg("term-secret"); return print(f ?? [`cat: ${arg || "?"}: no such file. Try ls.`]); }
    if (head === "open" || head === "cd") { if (["foyer", "study", "library", "gym", "arcade", "lab"].includes(arg)) { print([`Flying to ${arg}…`]); go(arg); } else print(["Rooms: foyer study library gym arcade lab"]); return; }
    if (head === "tour") return play();
    if (head === "top") return print(["PID  COMMAND        CPU", "  1  cat-supervisor  99%", "  2  drone           42%", "  3  coffee          12%", "  4  build           ✓ passing"]);
    if (head === "matrix") { onEgg("term-matrix"); return print(["Wake up… the house has you.", "01001000 01101111 01110101 01110011 01100101"]); }
    if (head === "rm") { onEgg("term-rm"); return print(["Permission denied. The house stays."]); }
    if (head === "exit") return print(["There is no exit. Only the next room."]);
    if (head === "fortune") { const f = LINES.fortune; return print([f[Math.floor(Math.random() * f.length)]]); }
    if (LINES[head]) { if (["rules", "secret", "konami", "meow"].includes(head)) onEgg("term-" + head); return print(LINES[head]); }
    print([`command not found: ${head}. Type help — the cat insists.`]);
  };
  const play = () => {
    if (playing) return; setPlaying(true);
    const seq = ["whoami", "fastfetch", "skills", "projects", "contact"];
    let i = 0;
    const step = () => {
      if (i >= seq.length) { setPlaying(false); print(["✓ tour complete. Press Enter in the house, or keep typing."]); return; }
      const cmd = seq[i++]; let j = 0; setInput("");
      const type = () => {
        if (j <= cmd.length) { setInput(cmd.slice(0, j++)); timer.current = setTimeout(type, 55); }
        else { setInput(""); run(cmd); timer.current = setTimeout(step, 650); }
      };
      type();
    };
    step();
  };
  const items: [string, string][] = [
    ["Books", "Reading list: systems, clouds, and one manga."],
    ["Coffee", "Refilled. Productivity +10%."],
    ["Keyboard", "Mechanical. The neighbours know."],
    ["Monitor", "Green text. Professional."],
    ["Lamp", "Warm light, late builds."],
    ["Plant", "Alive. Unlike my sleep schedule."],
  ];
  return (
    <div className="term">
      <div className="flex items-center gap-2 px-5 py-3" style={{ background: "#1d2021", borderBottom: "1px solid #3c3836" }}>
        <span className="w-3 h-3 rounded-full" style={{ background: "#fb4934" }} /><span className="w-3 h-3 rounded-full" style={{ background: "#fabd2f" }} /><span className="w-3 h-3 rounded-full" style={{ background: "#b8bb26" }} />
        <span className="text-xs ml-2" style={{ color: "#a89984" }}>guest@house: ~/study</span>
        <button onClick={play} className="ml-auto term-chip" aria-label="Play terminal tour">{playing ? "■ touring…" : "▶ run tour"}</button>
      </div>
      <div className="grid md:grid-cols-[1fr_240px]">
        <div className="p-5">
          <div ref={scrollRef} className="overflow-y-auto text-[13px] leading-6" style={{ height: 320 }} onClick={() => document.getElementById("term-input")?.focus()}>
            {out.map((l, i) => <pre key={i} style={{ color: l.startsWith("guest@") ? "#8ec07c" : "#ebdbb2" }}>{l}</pre>)}
            <div className="flex items-center gap-2">
              <span style={{ color: "#b8bb26" }}>guest@house:~$</span>
              <input id="term-input" value={input} onChange={e => setInput(e.target.value)} aria-label="Terminal input"
                onKeyDown={e => {
                  if (e.key === "Enter") { run(input); setInput(""); }
                  if (e.key === "ArrowUp") { e.preventDefault(); const n = Math.min(hist.length - 1, hi + 1); setHi(n); if (hist[n]) setInput(hist[n]); }
                  if (e.key === "ArrowDown") { e.preventDefault(); const n = hi - 1; setHi(n); setInput(n >= 0 ? hist[n] : ""); }
                  if (e.key === "Tab") { e.preventDefault(); const m = Object.keys(LINES).find(k => k.startsWith(input.toLowerCase())); if (m) setInput(m); }
                  if (e.key === "l" && e.ctrlKey) { e.preventDefault(); setOut([]); }
                }}
                className="bg-transparent outline-none flex-1 min-w-0" style={{ color: "#fabd2f", caretColor: "#fabd2f" }} placeholder="type help…" autoComplete="off" />
              <span className="caret" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">{CHIPS.map(c => <button key={c} className="term-chip" onClick={() => run(c)}>{c}</button>)}</div>
        </div>
        <aside className="p-5" style={{ borderLeft: "1px dashed #504945", background: "#242424" }}>
          <p className="text-[11px] tracking-[.25em] uppercase" style={{ color: "#a89984" }}>pane 01 · cat@work</p>
          <button className="w-full text-left mt-3" onClick={() => { setCatLine(["shhh… I'm coding. You explore the house.", "Fine. Type help. I'll allow it.", "This is why the build fails.", "Petting tax: one star on GitHub."][Math.floor(Math.random() * 4)]); onEgg("term-cat"); }} aria-label="Disturb the cat">
            <pre className="text-[13px] leading-5" style={{ color: "#d5c4a1" }}>{"  /\\_/\\\n ( o.o )  ⌨\n  > ^ <   ☕"}</pre>
          </button>
          <p className="text-xs mt-2 leading-5" style={{ color: "#ebdbb2" }}>{catLine}</p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {items.map(([n, line]) => <button key={n} className="term-chip" onClick={() => { setCatLine(line); onEgg("desk-" + n.toLowerCase()); }}>{n}</button>)}
          </div>
          <p className="text-[11px] mt-4" style={{ color: "#a89984" }}>↑↓ history · Tab complete · Ctrl+L clear</p>
        </aside>
      </div>
    </div>
  );
}
