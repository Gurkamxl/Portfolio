"use client";
import { useEffect, useRef, useState } from "react";
import { blip } from "./audio";

type Line = { kind: "cmd" | "out" | "dim" | "accent"; text: string };

const COMMANDS = ["help", "whoami", "skills", "projects", "contact", "retro", "music", "enter", "clear"];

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
          ...COMMANDS.map((c) => ({ kind: "dim" as const, text: `  ${c}` })),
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
          { kind: "out", text: "  TypeScript · Next.js · React · Node.js" },
          { kind: "out", text: "  Supabase · PostgreSQL · REST APIs" },
          { kind: "out", text: "  Cloud fundamentals · Vercel · Git & GitHub" },
          { kind: "out", text: "  Three.js · GSAP · Framer Motion" },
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
        break;
      case "cat":
        print([{ kind: "out", text: "  /\\_/\\" }, { kind: "out", text: " ( o.o )  hello." }, { kind: "out", text: "  > ^ <" }]);
        break;
      case "sudo":
        print([{ kind: "out", text: "nice try. the cat outranks you here." }]);
        break;
      default:
        print([
          { kind: "out", text: `command not found: ${cmd}` },
          { kind: "dim", text: "type `help` — or just press Enter to go in." },
        ]);
    }
  };

  return (
    <div
      className="scanlines relative flex min-h-dvh flex-col bg-termbg font-mono text-phos"
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      <div className="flex items-center justify-between border-b border-phos/20 px-4 py-3 text-[11px] uppercase tracking-[0.22em] text-phos/70 sm:px-8">
        <span>GS-OS · terminal</span>
        <span className="hidden sm:inline">guest@portfolio:~</span>
        <button
          onClick={(e) => { e.stopPropagation(); onEnter(); }}
          className="border border-phos/40 px-3 py-1 text-phos transition hover:bg-phos hover:text-termbg"
        >
          skip →
        </button>
      </div>

      <div ref={scrollRef} className="term-glow mx-auto w-full max-w-3xl flex-1 overflow-y-auto px-4 py-8 text-[13.5px] leading-[1.75] sm:px-6 sm:text-[15px]">
        {lines.map((l, i) => (
          <div key={i} className={
            l.kind === "dim" ? "text-phos/55" :
            l.kind === "accent" ? "font-semibold text-[#b6ffc9]" : "text-phos"
          }>
            {l.kind === "cmd" ? <><span className="text-phos/60">guest@portfolio:~$ </span>{l.text}</> : l.text}
          </div>
        ))}
        {!ready && (
          <div><span className="text-phos/60">guest@portfolio:~$ </span>{typed}<span className="caret-blink">▊</span></div>
        )}
        {ready && (
          <form
            onSubmit={(e) => { e.preventDefault(); run(input); setInput(""); }}
            className="mt-1 flex items-center"
          >
            <label htmlFor="term-input" className="shrink-0 text-phos/60">guest@portfolio:~$&nbsp;</label>
            <input
              id="term-input"
              ref={inputRef}
              value={input}
              onChange={(e) => { setInput(e.target.value); blip(660 + Math.random() * 220); }}
              autoComplete="off" autoCapitalize="off" spellCheck={false}
              aria-label="Terminal command input. Press Enter to enter the site, or type help."
              className="w-full bg-transparent text-phos caret-[#33ff66] outline-none placeholder:text-phos/30"
              placeholder="type a command, or press Enter"
            />
          </form>
        )}
      </div>

      <div className="mx-auto w-full max-w-3xl px-4 pb-8 sm:px-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Terminal commands">
          {COMMANDS.map((c) => (
            <button
              key={c}
              onClick={(e) => { e.stopPropagation(); if (ready) run(c); }}
              className="border border-phos/35 px-3 py-1.5 text-xs text-phos transition hover:bg-phos hover:text-termbg active:scale-95"
            >
              {c}
            </button>
          ))}
          <button
            onClick={(e) => { e.stopPropagation(); onEnter(); }}
            className="bg-phos px-4 py-1.5 text-xs font-semibold text-termbg transition hover:bg-[#b6ffc9] active:scale-95"
          >
            enter ↵
          </button>
        </div>
      </div>
    </div>
  );
}
