"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/* Reusable world-welcome shutter.
   First time a visitor enters a world, a full-screen welcome sits in
   the centre of the screen, then lifts UP like a slatted shutter to
   reveal the world underneath. Shown once per visitor (localStorage),
   always skippable (click / Enter / Esc / scroll), auto-lifts if the
   visitor does nothing, and never appears under reduced motion.
   Future worlds (Projects / Retro / Contact) plug into this same
   component with their own colours and wording. */

export type WelcomeAction = "tour" | "manual" | "auto" | "skip";

export type WelcomeTheme = {
  bg: string;
  bgAlt: string;
  fg: string;
  muted: string;
  accent: string;
  line: string;
  mono?: boolean;
};

const SLATS = 8;
const LIFT_MS = 980;

export default function WorldWelcome({
  storageKey,
  eyebrow,
  title = "Welcome",
  subtitle,
  theme,
  play = false,
  autoMs = 2600,
  eggCat = false,
  onDone,
}: {
  storageKey: string;
  eyebrow: string;
  title?: string;
  subtitle: string;
  theme: WelcomeTheme;
  play?: boolean;
  autoMs?: number;
  eggCat?: boolean;
  onDone: (action: WelcomeAction) => void;
}) {
  const [lifting, setLifting] = useState(false);
  const [gone, setGone] = useState(false);
  const [catLine, setCatLine] = useState("the house cat is on duty");
  const catClicks = useRef(0);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const finish = useCallback((action: WelcomeAction) => {
    if (doneRef.current) return;
    doneRef.current = true;
    try { localStorage.setItem(storageKey, "1"); } catch { /* private mode */ }
    setGone(true);
    onDoneRef.current(action);
  }, [storageKey]);

  const lift = useCallback((action: WelcomeAction) => {
    if (doneRef.current || lifting) return;
    setLifting(true);
    /* last slat starts (SLATS-1)*42ms late — wait for it to clear */
    window.setTimeout(() => finish(action), LIFT_MS + (SLATS - 1) * 42 + 60);
  }, [finish, lifting]);

  /* once per visitor; reduced motion = no shutter at all.
     ?welcome=1 forces it (for review/testing). */
  useEffect(() => {
    const force = new URLSearchParams(window.location.search).has("welcome");
    const seen = (() => { try { return localStorage.getItem(storageKey) === "1"; } catch { return false; } })();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!force && (seen || reduced)) finish("skip");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* auto-lift if the visitor does nothing */
  useEffect(() => {
    if (gone || lifting) return;
    const t = window.setTimeout(() => lift("auto"), autoMs);
    return () => window.clearTimeout(t);
  }, [autoMs, gone, lifting, lift]);

  /* keyboard + scroll skip, captured before anything underneath */
  useEffect(() => {
    if (gone) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        lift(e.key === "Escape" ? "skip" : "manual");
      }
    };
    const onWheel = () => lift("manual");
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onWheel);
    };
  }, [gone, lift]);

  if (gone) return null;

  const ease = "cubic-bezier(.76,0,.24,1)";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — ${subtitle}`}
      onClick={() => lift("manual")}
      className="fixed inset-0 z-[82] overflow-hidden"
      style={{ fontFamily: theme.mono ? "var(--font-mono), monospace" : undefined }}
    >
      {/* shutter slats: each strip travels up off the top, bottom first */}
      {Array.from({ length: SLATS }).map((_, i) => (
        <div
          key={i}
          aria-hidden
          className="absolute left-0 w-full"
          style={{
            top: `${(i * 100) / SLATS}%`,
            height: `calc(${100 / SLATS}% + 1px)`,
            background: i % 2 === 0 ? theme.bg : theme.bgAlt,
            borderBottom: `1px solid ${theme.line}`,
            transform: lifting ? `translateY(-${(i + 1) * 100}%)` : "translateY(0)",
            transition: `transform ${LIFT_MS}ms ${ease} ${(SLATS - 1 - i) * 42}ms`,
            willChange: "transform",
          }}
        />
      ))}
      {/* scanline/phosphor wash while it lifts */}
      <div
        aria-hidden
        className="scanlines pointer-events-none absolute inset-0"
        style={{
          opacity: lifting ? 0.9 : 0.45,
          transform: lifting ? "translateY(-12%)" : "none",
          transition: `opacity .5s ease, transform ${LIFT_MS}ms ${ease}`,
        }}
      />

      {/* centred welcome */}
      <div
        className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
        style={{
          color: theme.fg,
          opacity: lifting ? 0 : 1,
          transform: lifting ? "translateY(-46vh)" : "none",
          transition: `opacity .45s ease, transform ${LIFT_MS}ms ${ease}`,
        }}
      >
        <p
          className="text-[10px] uppercase tracking-[0.4em] sm:text-[11px]"
          style={{ color: theme.muted }}
        >
          {eyebrow}
        </p>
        <p className="mt-4 font-sans text-[clamp(64px,15vw,168px)] font-black leading-[0.9] tracking-tight">
          {title}
          <span style={{ color: theme.accent }}>.</span>
        </p>
        <p
          className="mt-4 max-w-md font-serif text-[clamp(18px,3.2vw,27px)] italic leading-snug"
          style={{ color: theme.muted }}
        >
          {subtitle}
        </p>

        {play && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); lift("tour"); }}
              aria-label="Play the guided terminal tour"
              data-cursor-label="Play"
              className="group mt-10 flex h-28 w-28 flex-col items-center justify-center gap-1 rounded-full border-2 transition active:scale-95 sm:h-32 sm:w-32"
              style={{ borderColor: theme.accent, color: theme.accent }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = theme.accent;
                e.currentTarget.style.color = theme.bg;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = theme.accent;
              }}
            >
              <span aria-hidden className="text-4xl leading-none transition group-hover:scale-125">▶</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.22em]">run tour</span>
            </button>
            <p className="mt-6 text-[12px] leading-relaxed sm:text-[13px]" style={{ color: theme.muted }}>
              <span style={{ color: theme.accent }}>▶</span> run the tour · click anywhere else to explore yourself
            </p>
          </>
        )}
        {!play && (
          <p className="mt-8 text-[11px] uppercase tracking-[0.3em]" style={{ color: theme.muted }}>
            click, scroll, or wait — it lifts itself
          </p>
        )}

        {eggCat && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              catClicks.current += 1;
              setCatLine(
                catClicks.current >= 5
                  ? "five shutter clicks. the cat is impressed."
                  : ["mrrp.", "the shutter cat acknowledges you.", "psst — try `meow` inside.", "still on duty."][catClicks.current % 4],
              );
            }}
            aria-label="Pet the shutter cat"
            data-cursor-label="Meow"
            className="mt-8 flex flex-col items-center gap-1.5 transition active:scale-95"
            style={{ color: theme.accent }}
          >
            <pre aria-hidden className="whitespace-pre text-left text-[13px] leading-[1.3]">
              {"  /\\_/\\\n ( o.o )\n  > ^ <"}
            </pre>
            <span className="text-[11px]" style={{ color: theme.muted }}>{catLine}</span>
          </button>
        )}
      </div>
    </div>
  );
}
