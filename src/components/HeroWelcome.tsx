"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/* Hero-world welcome — deliberately unlike the terminal shutter.
   Terminal = Gruvbox slats lifting up. Hero = a dark stage where the
   name rises line by line behind masks, then a circular iris opens
   from the centre and the dark hero is revealed through it.
   First visit only (localStorage), auto, click/key/scroll skips,
   reduced motion gets nothing. ?welcome=1 forces it for review. */

const HOLD_MS = 1500; // name reveal + readable hold
const IRIS_MS = 950; // circular opening

export default function HeroWelcome({ onDone }: { onDone: () => void }) {
  const [opening, setOpening] = useState(false);
  const [gone, setGone] = useState(false);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    try { localStorage.setItem("gs-welcome-hero", "1"); } catch { /* private mode */ }
    setGone(true);
    onDoneRef.current();
  }, []);

  const open = useCallback((instant: boolean) => {
    if (doneRef.current) return;
    if (instant) { finish(); return; }
    setOpening((o) => {
      if (!o) window.setTimeout(finish, IRIS_MS);
      return true;
    });
  }, [finish]);

  useEffect(() => {
    const force = new URLSearchParams(window.location.search).has("welcome");
    const seen = (() => { try { return localStorage.getItem("gs-welcome-hero") === "1"; } catch { return false; } })();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!force && (seen || reduced)) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (gone) return;
    const t = window.setTimeout(() => open(false), HOLD_MS);
    return () => window.clearTimeout(t);
  }, [gone, open]);

  useEffect(() => {
    if (gone) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        open(true);
      }
    };
    const onWheel = () => open(true);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onWheel);
    };
  }, [gone, open]);

  if (gone) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to the hero world — Gurkamalpreet Singh, software engineer"
      onClick={() => open(true)}
      className="fixed inset-0 z-[82] overflow-hidden"
      style={{
        background: "#14110d",
        /* iris: a circle of transparency grows from the centre,
           revealing the hero underneath — no slats, no shutter */
        clipPath: opening ? "circle(0% at 50% 50%)" : "circle(150% at 50% 50%)",
        /* invert trick: we shrink the dark disc away instead */
        transition: `clip-path ${IRIS_MS}ms cubic-bezier(.76,0,.24,1)`,
        willChange: "clip-path",
      }}
    >
      {/* fine warm grid + centre ring motif */}
      <div aria-hidden className="gridlines absolute inset-0 opacity-70" />
      <div aria-hidden
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e8a33d]/25"
        style={{
          width: "min(72vmin, 560px)", height: "min(72vmin, 560px)",
          transform: `translate(-50%,-50%) scale(${opening ? 1.6 : 1})`,
          opacity: opening ? 0 : 1,
          transition: `transform ${IRIS_MS}ms cubic-bezier(.22,1,.36,1), opacity .6s ease`,
        }} />
      <div aria-hidden
        className="absolute left-1/2 top-1/2 rounded-full border border-dashed border-[#f2ead9]/15"
        style={{
          width: "min(88vmin, 700px)", height: "min(88vmin, 700px)",
          transform: `translate(-50%,-50%) rotate(${opening ? 24 : 0}deg) scale(${opening ? 1.35 : 1})`,
          opacity: opening ? 0 : 1,
          transition: `transform ${IRIS_MS}ms cubic-bezier(.22,1,.36,1), opacity .6s ease`,
        }} />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
        style={{
          opacity: opening ? 0 : 1,
          transform: opening ? "scale(.94)" : "none",
          transition: "opacity .45s ease, transform .8s cubic-bezier(.22,1,.36,1)",
        }}>
        <p className="hero-welcome-line font-mono text-[10px] uppercase tracking-[0.45em] text-[#e8a33d] sm:text-[11px]">
          <span>world 01 · the dark stage</span>
        </p>
        <p className="hero-welcome-line mt-5 text-[clamp(34px,7.5vw,84px)] font-black uppercase leading-[0.95] tracking-tight text-[#f2ead9]">
          <span>Gurkamalpreet</span>
        </p>
        <p className="hero-welcome-line text-[clamp(34px,7.5vw,84px)] font-black uppercase leading-[0.95] tracking-tight text-[#f2ead9]">
          <span>Singh<span className="text-[#fe8019]">.</span></span>
        </p>
        <p className="hero-welcome-line mt-5 font-serif text-[clamp(17px,2.6vw,24px)] italic text-[#f2ead9]/65">
          <span>software engineer — the background is water, mind the ripples</span>
        </p>
      </div>
    </div>
  );
}
