"use client";
import { useEffect, useRef } from "react";

/* Adaptive cursor: white dot + ring in mix-blend-difference, so it reads
   dark over cream/light worlds and light over the Gruvbox terminal and ink
   sections automatically — no per-section colour guessing. */
export default function DotCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.body.classList.add("dot-cursor-on");
    let x = -100, y = -100, rx = -100, ry = -100, hover = false, down = false, raf = 0;
    const move = (e: MouseEvent) => {
      x = e.clientX; y = e.clientY;
      const t = e.target as HTMLElement;
      hover = !!t.closest("a, button, input, [data-cursor]");
    };
    const onDown = () => { down = true; };
    const onUp = () => { down = false; };
    const loop = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      if (dot.current) {
        dot.current.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%) scale(${down ? 0.6 : hover ? 0.45 : 1})`;
      }
      if (ring.current) {
        ring.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%) scale(${down ? 0.8 : hover ? 1.9 : 1})`;
        ring.current.style.opacity = hover ? "1" : "0.85";
      }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      cancelAnimationFrame(raf);
      document.body.classList.remove("dot-cursor-on");
    };
  }, []);

  return (
    <>
      <div ref={ring} aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[90] hidden h-8 w-8 rounded-full border-[1.5px] border-white mix-blend-difference [@media(hover:hover)_and_(pointer:fine)]:block" />
      <div ref={dot} aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[91] hidden h-[7px] w-[7px] rounded-full bg-white mix-blend-difference [@media(hover:hover)_and_(pointer:fine)]:block" />
    </>
  );
}
