"use client";
import { useEffect, useRef } from "react";

export default function DotCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.body.classList.add("dot-cursor-on");
    let x = -100, y = -100, rx = -100, ry = -100, hover = false, raf = 0;
    const move = (e: MouseEvent) => {
      x = e.clientX; y = e.clientY;
      const t = e.target as HTMLElement;
      hover = !!t.closest("a, button, input, [data-cursor]");
    };
    const loop = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      const paper = window.scrollY > window.innerHeight * 0.72;
      if (dot.current) {
        dot.current.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%) scale(${hover ? 0.5 : 1})`;
        dot.current.style.backgroundColor = paper ? "#c25e2e" : "#e8a33d";
      }
      if (ring.current) {
        ring.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%) scale(${hover ? 1.9 : 1})`;
        ring.current.style.borderColor = hover
          ? (paper ? "rgba(194,94,46,.95)" : "rgba(232,163,61,.9)")
          : (paper ? "rgba(35,32,27,.5)" : "rgba(243,234,216,.45)");
      }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", move);
      cancelAnimationFrame(raf);
      document.body.classList.remove("dot-cursor-on");
    };
  }, []);

  return (
    <>
      <div ref={ring} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[90] hidden h-8 w-8 rounded-full border transition-[border-color] duration-200 [@media(hover:hover)_and_(pointer:fine)]:block" />
      <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[91] hidden h-[7px] w-[7px] rounded-full bg-amber [@media(hover:hover)_and_(pointer:fine)]:block" />
    </>
  );
}
