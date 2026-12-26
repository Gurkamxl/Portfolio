"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/* Reusable world-welcome shutter.
   First time a visitor enters a world, a centred welcome covers the
   screen and lifts UP like a slatted shutter on its own — no button,
   no press needed, slow enough to read and enjoy. Shown once per visitor
   (localStorage); a click, key or scroll lifts it sooner. Reduced
   motion gets no shutter at all. Future worlds (Projects / Retro /
   Contact) plug into this same component. */

export type WelcomeAction = "auto" | "manual" | "skip";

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
/* readable hold, then a slow shutter lift: 1600 + 1100 + 7*20 = 2840ms */
const HOLD_MS = 1600;
const LIFT_MS = 1100;
const STAGGER_MS = 20;

export default function WorldWelcome({
  storageKey,
  eyebrow,
  title = "Welcome",
  subtitle,
  theme,
  onDone,
}: {
  storageKey: string;
  eyebrow: string;
  title?: string;
  subtitle: string;
  theme: WelcomeTheme;
  onDone: (action: WelcomeAction) => void;
}) {
  const [lifting, setLifting] = useState(false);
  const [gone, setGone] = useState(false);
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
    if (doneRef.current) return;
    /* a deliberate click / key / scroll skips instantly, even mid-lift */
    if (action === "manual") { finish(action); return; }
    if (lifting) return;
    setLifting(true);
    window.setTimeout(() => finish(action), LIFT_MS + (SLATS - 1) * STAGGER_MS);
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

  /* lifts itself — no press needed */
  useEffect(() => {
    if (gone || lifting) return;
    const t = window.setTimeout(() => lift("auto"), HOLD_MS);
    return () => window.clearTimeout(t);
  }, [gone, lifting, lift]);

  /* a click, key or scroll just lifts it sooner */
  useEffect(() => {
    if (gone) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        lift("manual");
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
            transition: `transform ${LIFT_MS}ms ${ease} ${(SLATS - 1 - i) * STAGGER_MS}ms`,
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
          transition: `opacity .7s ease, transform ${LIFT_MS}ms ${ease}`,
        }}
      />

      {/* centred welcome — words only, no buttons */}
      <div
        className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
        style={{
          color: theme.fg,
          opacity: lifting ? 0 : 1,
          transform: lifting ? "translateY(-46vh)" : "none",
          transition: `opacity .65s ease, transform ${LIFT_MS}ms ${ease}`,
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
      </div>
    </div>
  );
}
