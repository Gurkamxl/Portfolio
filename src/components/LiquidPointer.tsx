"use client";
import { useEffect, useRef } from "react";

/* Liquid pointer: a fluid rust/amber ribbon + metaball blobs trail the
   cursor through the hero, click bursts droplets and a ripple ring.
   Canvas overlay, pointer-events none, capped particles/DPR, pauses
   off-screen, off for touch and reduced-motion. */
export default function LiquidPointer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    type Blob = { x: number; y: number; r: number; life: number; hue: number };
    type Drop = { x: number; y: number; vx: number; vy: number; r: number; life: number };
    type Ripple = { x: number; y: number; r: number; life: number };
    const blobs: Blob[] = [];
    const drops: Drop[] = [];
    const ripples: Ripple[] = [];
    let w = 0, h = 0, raf = 0, visible = true, running = false;
    let lastX = -999, lastY = -999, lastSpawn = 0;

    const resize = () => {
      const r = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 });
    io.observe(parent);

    const toLocal = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, inside: e.clientY >= r.top && e.clientY <= r.bottom };
    };

    const spawn = (x: number, y: number, big = false) => {
      blobs.push({ x, y, r: big ? 26 : 15 + Math.random() * 9, life: 1, hue: Math.random() });
      if (blobs.length > 90) blobs.splice(0, blobs.length - 90);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = toLocal(e);
      if (!p.inside) { lastX = -999; return; }
      const now = performance.now();
      const dist = Math.hypot(p.x - lastX, p.y - lastY);
      if (dist > 7 && now - lastSpawn > 16) {
        // interpolate so fast moves stay a continuous liquid ribbon
        const steps = Math.min(5, Math.floor(dist / 14));
        for (let i = 1; i <= steps; i++) {
          spawn(lastX + ((p.x - lastX) * i) / steps, lastY + ((p.y - lastY) * i) / steps);
        }
        spawn(p.x, p.y);
        lastSpawn = now;
      }
      lastX = p.x; lastY = p.y;
      start();
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = toLocal(e);
      if (!p.inside) return;
      ripples.push({ x: p.x, y: p.y, r: 6, life: 1 });
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + Math.random() * 0.4;
        const sp = 1.2 + Math.random() * 3.2;
        drops.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, r: 2 + Math.random() * 4, life: 1 });
      }
      spawn(p.x, p.y, true);
      start();
    };

    const frame = () => {
      raf = 0;
      if (!visible || document.hidden) { running = false; return; }
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      // connecting ribbon between neighbouring blobs = liquid body
      ctx.lineCap = "round";
      for (let i = 1; i < blobs.length; i++) {
        const a = blobs[i - 1], b = blobs[i];
        if (Math.hypot(b.x - a.x, b.y - a.y) > 90) continue;
        ctx.strokeStyle = `rgba(254,128,25,${0.10 * Math.min(a.life, b.life)})`;
        ctx.lineWidth = Math.min(a.r, b.r) * 1.25 * Math.min(a.life, b.life);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      for (const b of blobs) {
        b.life -= 0.022;
        const r = b.r * (0.55 + 0.45 * b.life);
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
        const core = b.hue > 0.5 ? "232,163,61" : "254,128,25";
        g.addColorStop(0, `rgba(${core},${0.34 * b.life})`);
        g.addColorStop(0.55, `rgba(194,94,46,${0.18 * b.life})`);
        g.addColorStop(1, "rgba(194,94,46,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = blobs.length - 1; i >= 0; i--) if (blobs[i].life <= 0) blobs.splice(i, 1);

      for (const d of drops) {
        d.x += d.vx; d.y += d.vy; d.vy += 0.14; d.vx *= 0.97; d.life -= 0.025;
        ctx.fillStyle = `rgba(254,128,25,${0.75 * Math.max(0, d.life)})`;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r * Math.max(0, d.life), 0, Math.PI * 2); ctx.fill();
      }
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].life <= 0) drops.splice(i, 1);

      for (const r of ripples) {
        r.r += 4.2; r.life -= 0.03;
        ctx.strokeStyle = `rgba(232,163,61,${0.55 * Math.max(0, r.life)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(254,128,25,${0.3 * Math.max(0, r.life)})`;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.68, 0, Math.PI * 2); ctx.stroke();
      }
      for (let i = ripples.length - 1; i >= 0; i--) if (ripples[i].life <= 0) ripples.splice(i, 1);

      ctx.globalCompositeOperation = "source-over";
      if (blobs.length || drops.length || ripples.length) raf = requestAnimationFrame(frame);
      else { running = false; ctx.clearRect(0, 0, w, h); }
    };
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", resize);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="liquid-pointer pointer-events-none absolute inset-0 z-[7]" />;
}
