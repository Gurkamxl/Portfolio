"use client";
import { useEffect, useRef } from "react";

/* Adaptive cursor: white dot + ring in mix-blend-difference, so it reads
   dark over cream/light worlds and light over the Gruvbox terminal and ink
   sections automatically. Over special surfaces (3D machine, tiles) the
   ring grows into a labelled pill: Drag / Open / Flip. */
export default function DotCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.body.classList.add("dot-cursor-on");
    let x = -100, y = -100, rx = -100, ry = -100;
    let hover = false, down = false, raf = 0;
    let labelText = "";

    const move = (e: MouseEvent) => {
      x = e.clientX; y = e.clientY;
      const t = e.target as HTMLElement;
      const labelled = t.closest<HTMLElement>("[data-cursor-label]");
      labelText = labelled?.dataset.cursorLabel ?? "";
      hover = !!t.closest("a, button, input, [data-cursor], [data-cursor-label]");
      if (label.current && label.current.textContent !== labelText) {
        label.current.textContent = labelText;
      }
    };
    const onDown = () => { down = true; };
    const onUp = () => { down = false; };
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      if (dot.current) {
        dot.current.style.transform =
          `translate(${x}px, ${y}px) translate(-50%,-50%) scale(${down ? 0.6 : hover ? 0.4 : 1})`;
        dot.current.style.opacity = "1";
      }
      if (ring.current) {
        const r = ring.current;
        if (labelText) {
          r.style.width = "auto";
          r.style.height = "34px";
          r.style.padding = "0 16px";
          r.style.background = "#ffffff";
          r.style.borderColor = "#ffffff";
          /* label anchored at the pointer point: dot marks the exact
             spot, pill sits just above-right of it, no lag */
          r.style.transform = `translate(${x + 14}px, ${y - 30}px) scale(${down ? 0.92 : 1})`;
          r.style.opacity = "1";
        } else {
          r.style.width = "32px";
          r.style.height = "32px";
          r.style.padding = "0";
          r.style.background = "transparent";
          r.style.borderColor = "#ffffff";
          r.style.transform =
            `translate(${rx}px, ${ry}px) translate(-50%,-50%) scale(${down ? 0.8 : hover ? 1.9 : 1})`;
          r.style.opacity = hover ? "1" : "0.85";
        }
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
        className="pointer-events-none fixed left-0 top-0 z-[90] hidden h-8 w-8 items-center justify-center rounded-full border-[1.5px] border-white mix-blend-difference transition-[width,height,padding,background-color] duration-200 [@media(hover:hover)_and_(pointer:fine)]:flex">
        <span ref={label} className="whitespace-nowrap font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-black" />
      </div>
      <div ref={dot} aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[91] hidden h-[7px] w-[7px] rounded-full bg-white mix-blend-difference transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:block" />
    </>
  );
}
