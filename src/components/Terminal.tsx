"use client";
import { useEffect, useRef, useState } from "react";
import { blip } from "./audio";

type Line = { kind: "cmd" | "out" | "dim" | "accent" | "error" | "aqua"; text: string };

const COMMANDS = ["help", "whoami", "skills", "projects", "contact", "retro", "music", "enter", "clear"];

function linkify(text: string) {
  const parts = text.split(/(https:\/\/[^\s]+)/g);
  return parts.map((part, i) =>
    part.startsWith("https://") ? (
      <a key={i} href={part} target="_blank" rel="noreferrer" className="text-gruv-blue underline decoration-gruv-blue/50 underline-offset-4 hover:text-gruv-aqua">
        {part}
      </a>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export default function Terminal({
  onEnter, onToggleMusic, musicOn,
}: {
  onEnter: () => void;
  onToggleMusic: () => void;
  musicOn: boolean;
}) {
  const [lines, setLines] = useState<Line[]>([
    { kind: "dim", text: "GS-OS v1.0 — personal system of Gurkamalpreet Singh" },
    { kind: "dim", text: "boot ok · display ok · cat present" },
  ]);
  const [showBanner, setShowBanner] = useState(true);
  const [input, setInput] = useState("");
  const [typed, setTyped] = useState("");
  const [ready, setReady] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // auto-type whoami once
  useEffect(() => {
    const word = "whoami";
    let i = 0;
    const start = setTimeout(() => {
      const id = setInterval(() => {
        i += 1;
        setTyped(word.slice(0, i));
        if (i >= word.length) {
          clearInterval(id);
          setTimeout(() => {
            setTyped("");
            setLines((l) => [
              ...l,
              { kind: "cmd", text: "whoami" },
              { kind: "accent", text: "Gurkamalpreet Singh" },
              { kind: "out", text: "Software Engineer · B.E. CSE (Cloud Computing, 2026) · India" },
              { kind: "out", text: "Building full-stack and cloud products. Available for work and freelance." },
              { kind: "dim", text: "Press Enter to enter, or type a command. `help` lists them." },
            ]);
            setReady(true);
          }, 320);
        }
      }, 95);
    }, 450);
    return () => clearTimeout(start);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [lines, typed]);

  useEffect(() => { if (ready) inputRef.current?.focus({ preventScroll: true }); }, [ready]);

  const print = (newLines: Line[]) => setLines((l) => [...l, ...newLines]);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) { onEnter(); return; }
    print([{ kind: "cmd", text: raw.trim() }]);
    switch (cmd) {
      case "help":
        print([
          { kind: "out", text: "commands:" },
          ...COMMANDS.map((c) => ({ kind: "aqua" as const, text: `  ${c}` })),
          { kind: "dim", text: "empty Enter also enters the site." },
        ]);
        break;
      case "whoami":
        print([
          { kind: "accent", text: "Gurkamalpreet Singh" },
          { kind: "out", text: "Software Engineer · B.E. CSE (Cloud Computing, 2026) · India" },
          { kind: "out", text: "Available for work and freelance." },
        ]);
        break;
      case "skills":
        print([
          { kind: "out", text: "working with:" },
          { kind: "out", text: "  TypeScript · JavaScript · Rust · Python · SQL" },
          { kind: "out", text: "  Next.js · React · Tailwind · Node.js" },
          { kind: "out", text: "  PostgreSQL · Supabase · REST APIs · cloud" },
          { kind: "out", text: "  Three.js · GSAP · Framer Motion · Git · Linux" },
        ]);
        break;
      case "projects":
        print([
          { kind: "accent", text: "01 · Gym management system — live" },
          { kind: "out", text: "     Multi-gym platform: members, payments, classes, member portal," },
          { kind: "out", text: "     public gym websites. https://gym-v2-five.vercel.app" },
          { kind: "accent", text: "02 · This portfolio — live" },
          { kind: "out", text: "     You are inside it." },
          { kind: "dim", text: "in progress (concept): salon/clinic booking · freelancer invoicing · enquiry responder" },
        ]);
        break;
      case "contact":
        print([
          { kind: "out", text: "GitHub: https://github.com/Gurkamxl" },
          { kind: "dim", text: "More contact routes open with the contact world." },
        ]);
        break;
      case "retro":
        print([
          { kind: "accent", text: "insert coin…" },
          { kind: "out", text: "The retro arcade world opens in the next build stage. The cat is guarding the cabinet." },
        ]);
        break;
      case "music":
        onToggleMusic();
        print([{ kind: "out", text: musicOn ? "music off. silence, as the cat prefers." : "music on. quiet ambient, generated live." }]);
        break;
      case "enter":
      case "open":
        print([{ kind: "dim", text: "entering…" }]);
        setTimeout(onEnter, 350);
        break;
      case "clear":
        setLines([]);
        setShowBanner(false);
        break;
      case "cat":
        print([{ kind: "out", text: "  /\\_/\\" }, { kind: "out", text: " ( o.o )  hello." }, { kind: "out", text: "  > ^ <" }]);
        break;
      case "sudo":
        print([{ kind: "out", text: "nice try. the cat outranks you here." }]);
        break;
      default:
        print([
          { kind: "error", text: `command not found: ${cmd}` },
          { kind: "dim", text: "type `help` — or just press Enter to go in." },
        ]);
    }
  };

  const banner = [
    " ██████╗  ███████╗      ██████╗  ███████╗",
    "██╔════╝  ██╔════╝     ██╔═══██╗ ██╔════╝",
    "██║  ███╗ ███████╗     ██║   ██║ ███████╗",
    "██║   ██║ ╚════██║     ██║   ██║ ╚════██║",
    "╚██████╔╝ ███████║     ╚██████╔╝ ███████║",
    " ╚═════╝  ╚══════╝      ╚═════╝  ╚══════╝",
  ].join("\n");

  return (
    <div
      className="scanlines relative flex h-dvh w-full flex-col overflow-hidden bg-gruv-bg font-mono text-gruv-fg"
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      {/* integrated status bar */}
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b border-gruv-gray/25 bg-gruv-bg0h px-4 py-2.5 text-[11px] uppercase tracking-[0.22em] text-gruv-gray sm:px-8 lg:px-12">
        <span className="flex items-center gap-2.5">
          <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-gruv-green" aria-hidden />
          <span className="font-semibold text-gruv-yellow">GS-OS</span>
          <span className="hidden text-gruv-gray/70 sm:inline">/ world 00 — terminal</span>
        </span>
        <span className="hidden md:inline">guest@portfolio:~ · session 01 · cat present</span>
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
            onClick={(e) => { e.stopPropagation(); onEnter(); }}
            className="border border-gruv-gray/45 px-3 py-1.5 text-gruv-fg transition hover:bg-gruv-orange hover:text-gruv-bg0h"
          >
            skip →
          </button>
        </span>
      </header>

      {/* output history fills the screen */}
      <div
        ref={scrollRef}
        className="term-glow relative z-[1] w-full flex-1 overflow-y-auto px-4 py-6 text-[15px] leading-[1.8] sm:px-8 sm:py-8 sm:text-base lg:px-12 lg:text-lg"
        aria-live="polite"
      >
        {showBanner && (
          <div className="mb-7">
            <pre aria-hidden className="overflow-hidden whitespace-pre font-semibold leading-[1.15] text-gruv-orange" style={{ fontSize: "clamp(6.5px, 2.05vw, 15px)" }}>
              {banner}
            </pre>
            <p className="mt-4 text-[11px] uppercase tracking-[0.35em] text-gruv-gray sm:text-xs">
              personal system of Gurkamalpreet Singh — est. 2026
            </p>
            <div className="mt-5 border-t border-dashed border-gruv-gray/30" aria-hidden />
          </div>
        )}
        {lines.map((l, i) => (
          <div key={i} className={`whitespace-pre-wrap break-words ${
            l.kind === "dim" ? "text-gruv-gray" :
            l.kind === "error" ? "text-gruv-red" :
            l.kind === "aqua" ? "text-gruv-aqua" :
            l.kind === "accent" ? "font-semibold text-gruv-yellow" : "text-gruv-fg"
          }`}>
            {l.kind === "cmd" ? <><span className="text-gruv-green">guest</span><span className="hidden text-gruv-gray sm:inline">@</span><span className="hidden text-gruv-blue sm:inline">portfolio</span><span className="text-gruv-gray">:</span><span className="text-gruv-yellow">~</span><span className="text-gruv-gray">$ </span><span className="font-semibold text-gruv-aqua">{l.text}</span></> : linkify(l.text)}
          </div>
        ))}
        {!ready && (
          <div className="whitespace-pre-wrap">
            <span className="text-gruv-green">guest</span><span className="hidden text-gruv-gray sm:inline">@</span><span className="hidden text-gruv-blue sm:inline">portfolio</span><span className="text-gruv-gray">:</span><span className="text-gruv-yellow">~</span><span className="text-gruv-gray">$ </span><span className="font-semibold text-gruv-aqua">{typed}</span><span className="caret-blink text-gruv-yellow">▊</span>
          </div>
        )}
      </div>

      {/* bottom dock: chips above pinned prompt */}
      <div className="relative z-10 shrink-0 border-t border-gruv-gray/25 bg-gruv-bg0h px-4 pb-4 pt-3 sm:px-8 sm:pb-5 lg:px-12">
        <div className="flex gap-2 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Terminal commands">
          {COMMANDS.map((c) => (
            <button
              key={c}
              onClick={(e) => { e.stopPropagation(); if (ready) run(c); }}
              className="shrink-0 border border-gruv-gray/40 px-3.5 py-2 text-[13px] text-gruv-aqua transition hover:bg-gruv-aqua hover:text-gruv-bg0h active:scale-95"
            >
              {c}
            </button>
          ))}
          <button
            onClick={(e) => { e.stopPropagation(); onEnter(); }}
            className="shrink-0 bg-gruv-green px-5 py-2 text-[13px] font-semibold text-gruv-bg0h transition hover:bg-gruv-yellow active:scale-95"
          >
            enter ↵
          </button>
        </div>

        {ready ? (
          <form
            onSubmit={(e) => { e.preventDefault(); run(input); setInput(""); }}
            className="flex items-center border-t border-dashed border-gruv-gray/25 pt-3 text-[15px] sm:text-base lg:text-lg"
          >
            <label htmlFor="term-input" className="shrink-0 font-semibold"><span className="text-gruv-green">guest</span><span className="hidden text-gruv-gray sm:inline">@</span><span className="hidden text-gruv-blue sm:inline">portfolio</span><span className="text-gruv-gray">:</span><span className="text-gruv-yellow">~</span><span className="text-gruv-gray">$&nbsp;</span></label>
            <input
              id="term-input"
              ref={inputRef}
              value={input}
              onChange={(e) => { setInput(e.target.value); blip(660 + Math.random() * 220); }}
              autoComplete="off" autoCapitalize="off" spellCheck={false}
              aria-label="Terminal command input. Press Enter to enter the site, or type help."
              className="w-full min-w-0 bg-transparent text-gruv-fg caret-[#fabd2f] outline-none placeholder:text-gruv-gray/60"
              placeholder="type command or press Enter"
            />
            <span className="caret-blink shrink-0 text-gruv-yellow" aria-hidden>▊</span>
          </form>
        ) : (
          <p className="border-t border-dashed border-gruv-gray/25 pt-3 text-[13px] text-gruv-gray">booting session…</p>
        )}
        <p className="mt-2.5 hidden text-[10px] uppercase tracking-[0.25em] text-gruv-gray/70 sm:block">
          [enter] enter site · [help] all commands · [cat] say hello
        </p>
      </div>
    </div>
  );
}
