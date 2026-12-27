"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });
const GITHUB = "https://github.com/Gurkamxl";
const GYM = "https://gym-v2-five.vercel.app";
const INTRO = ["builds live products, end to end", "full-stack · cloud · interfaces with motion", "one flagship live, more on the way", "India, remote worldwide"];
const CAT = ["Welcome to world two. Mind the name — it moves.", "Hover the letters. They like attention.", "The gym system is live. Click the strip.", "I'll be back. — me, every section.", "Plus Ultra. Scroll when ready.", "First rule: tell everyone about this portfolio."];
const NAV = ["About", "Projects", "Retro", "Contact"] as const;

function Rolling({ text }: { text: string }) {
  return <span className="roll" aria-label={text}>{text.split("").map((c, i) => <span key={i} className="roll-c" style={{ transitionDelay: `${i * 22}ms` }}><i>{c === " " ? "\u00a0" : c}</i><i>{c === " " ? "\u00a0" : c}</i></span>)}</span>;
}

export default function HeroWorld({ onBack }: { onBack: () => void }) {
  const [welcome, setWelcome] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [overlay, setOverlay] = useState<string | null>(null);
  const [intro, setIntro] = useState(0);
  const [catIdx, setCatIdx] = useState(0);
  const [catJump, setCatJump] = useState(0);
  const [music, setMusic] = useState(false);
  const [clock, setClock] = useState("");
  const [toast, setToast] = useState("");
  const [spin, setSpin] = useState(0);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode; oscs: OscillatorNode[] } | null>(null);
  const reduced = useRef(false);

  useEffect(() => { document.body.style.overflow = "auto"; return () => { document.body.style.overflow = ""; }; }, []);
  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const force = new URLSearchParams(location.search).has("welcome");
    if (!reduced.current && (force || localStorage.getItem("gs-welcome-hero") !== "1")) {
      setWelcome(true);
      const t1 = setTimeout(() => setLifting(true), 1500);
      const t2 = setTimeout(() => { setWelcome(false); localStorage.setItem("gs-welcome-hero", "1"); }, 2650);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
  }, []);
  const skipWelcome = () => { setWelcome(false); try { localStorage.setItem("gs-welcome-hero", "1"); } catch {} };

  useEffect(() => { const f = () => setClock(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date())); f(); const i = setInterval(f, 1000); return () => clearInterval(i); }, []);
  useEffect(() => { if (reduced.current) return; const i = setInterval(() => setIntro(v => (v + 1) % INTRO.length), 3400); return () => clearInterval(i); }, []);

  /* kinetic variable-font name: proximity swell, rAF lerp, mount-safe */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, px = -9999, py = -9999, lastMove = Date.now();
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; lastMove = Date.now(); };
    addEventListener("pointermove", move, { passive: true });
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = nameRef.current; if (!el) return;
      const letters = el.querySelectorAll<HTMLElement>(".h-letter");
      const idle = Date.now() - lastMove > 1200, t = Date.now() / 1000;
      letters.forEach((L, i) => {
        const r = L.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        let k = Math.max(0, 1 - d / 300); k = k * k * (3 - 2 * k);
        if (idle) k = Math.max(k, Math.max(0, Math.sin(t * 2.6 - i * .5)) ** 3 * .62);
        const cur = Number(L.dataset.k || 0), next = cur + (k - cur) * .16;
        L.dataset.k = String(next);
        L.style.fontVariationSettings = `"wght" ${Math.round(760 + next * 140)}, "wdth" ${Math.round(92 + next * 28)}`;
        L.style.transform = `translateY(${(-16 * next).toFixed(1)}px) skewX(${(-6 * next).toFixed(1)}deg) scale(${(1 + next * .07).toFixed(3)})`;
        L.style.color = next > .04 ? `color-mix(in srgb, #f2e8d5 ${100 - next * 100}%, #e8a33d ${next * 100}%)` : "";
        L.style.textShadow = next > .04 ? `${(4 * next).toFixed(1)}px ${(4 * next).toFixed(1)}px 0 rgba(194,84,42,${(.55 * next).toFixed(2)})` : "";
      });
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);

  /* scroll parallax on hero copy */
  useEffect(() => {
    const f = () => { const y = scrollY, el = heroRef.current; if (!el) return;
      el.style.setProperty("--sy", String(Math.min(y, innerHeight)));
      el.style.setProperty("--sp", String(Math.min(1, y / Math.max(1, innerHeight)))); };
    f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);

  /* small transparent liquid ripple pointer ~70px */
  const rippleRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return;
    const cv = rippleRef.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let raf = 0, last = 0;
    const rings: { x: number; y: number; r: number; a: number }[] = [];
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
    size(); addEventListener("resize", size);
    const move = (e: PointerEvent) => { document.documentElement.style.setProperty("--ex", String((e.clientX/innerWidth-.5)*5));
      document.documentElement.style.setProperty("--ey", String((e.clientY/innerHeight-.5)*4));
      const n = performance.now(); if (n - last < 90) return; last = n;
      if (scrollY < innerHeight) rings.push({ x: e.clientX, y: e.clientY, r: 4, a: .32 }); if (rings.length > 14) rings.shift(); };
    addEventListener("pointermove", move, { passive: true });
    const draw = () => { raf = requestAnimationFrame(draw); ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = rings.length - 1; i >= 0; i--) { const g = rings[i]; g.r += 1.15; g.a *= .94;
        if (g.r > 38 || g.a < .01) { rings.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(242,232,213,${g.a})`; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r * .62, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(242,232,213,${g.a * .55})`; ctx.stroke(); } };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move); };
  }, []);

  const dotRef = useRef<HTMLDivElement>(null); const ringRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) return;
    let x = innerWidth/2, y = innerHeight/2, rx = x, ry = y, raf = 0, hov = false, down = false;
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY;
      hov = !!(e.target as HTMLElement).closest?.("a,button,.h-tile,.h-letter");
      if (dotRef.current) { dotRef.current.style.opacity = "1"; dotRef.current.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${down?.7:1})`; } };
    const dn = () => { down = true; }; const up = () => { down = false; };
    const loop = () => { raf = requestAnimationFrame(loop); rx += (x-rx)*.16; ry += (y-ry)*.16;
      if (ringRef.current) { ringRef.current.style.opacity = "1";
        ringRef.current.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%) scale(${down?.75:hov?1.9:1})`; } };
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", dn); addEventListener("pointerup", up);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("pointerdown", dn); removeEventListener("pointerup", up); };
  }, []);

  const toggleMusic = () => {
    if (music) { audioRef.current?.oscs.forEach(o => { try { o.stop(); } catch {} }); audioRef.current = null; setMusic(false); return; }
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const gain = ctx.createGain(); gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(.04, ctx.currentTime + 1.4); gain.connect(ctx.destination);
      const oscs = [130.81, 196, 261.63, 329.63].map((f, i) => { const o = ctx.createOscillator(); o.type = i < 2 ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = i * 3 - 4; o.connect(gain); o.start(); return o; });
      audioRef.current = { ctx, gain, oscs }; setMusic(true);
    } catch {}
  };
  useEffect(() => () => { audioRef.current?.oscs.forEach(o => { try { o.stop(); } catch {} }); }, []);

  const magnet = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`; };
  const unmagnet = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.transform = ""; };
  const showToast = (t: string) => { setToast(t); setTimeout(() => setToast(""), 3000); };
  const name = (s: string, off: number) => s.split("").map((c, i) => <span key={i} className="h-letter" onClick={() => showToast("“Believe in the me that believes in you.”")}>{c}</span>);

  return (
    <div className="heroworld">
      <canvas ref={rippleRef} className="ripplecv" aria-hidden />
      <div ref={ringRef} className="h-cursor-ring" aria-hidden />
      <div ref={dotRef} className="h-cursor-dot" aria-hidden />
      {toast && <div className="h-toast" role="status">{toast}</div>}
      {welcome && (
        <div className={`h-welcome ${lifting ? "lifting" : ""}`} onClick={skipWelcome} role="button" aria-label="skip welcome">
          {[0,1,2,3,4,5,6,7].map(i => <div key={i} className={`h-slat ${i % 2 ? "alt" : ""}`} style={{ top: `${i * 12.5}%` }} />)}
          <div className="h-welcome-text">
            <p className="h-welcome-kicker">WORLD 02 — THE ENGINEER</p>
            <h2>Welcome<span>.</span></h2>
            <p className="h-welcome-sub">centre stage, as requested</p>
          </div>
        </div>
      )}

      <header className="h-top">
        <button className="h-logo" title="GS — click to spin" onClick={() => setSpin(s => s + 360)}>
          <span style={{ transform: `rotate(${spin}deg)` }}>GS<i>.</i></span>
        </button>
        <nav className="h-nav" aria-label="sections">
          {NAV.map((n, i) => <button key={n} onClick={() => setOverlay(n)}><sup>0{i + 1}</sup><Rolling text={n} /></button>)}
        </nav>
        <div className="h-topright">
          <span className="h-clock" title="India time">{clock} IST</span>
          <button className="h-music" aria-pressed={music} onClick={toggleMusic}>{music ? "♪ music on" : "♪ music off"}</button>
        </div>
      </header>

      <main>
        <section className="h-hero" ref={heroRef}>
          <div className="h-stars" aria-hidden /><HeroCanvas />
          <span className="h-corner tl" aria-hidden /><span className="h-corner tr" aria-hidden /><span className="h-corner bl" aria-hidden /><span className="h-corner br" aria-hidden />
          <aside className="h-rail left" aria-label="index">
            <p className="h-rail-label">INDEX — WORLD 02</p>
            {NAV.map((n,i)=><button key={n} className="h-rail-link" onClick={()=>setOverlay(n)}><i>0{i+1}</i><span>{n}</span><em>→</em></button>)}
            <p className="h-coords">28.61° N · 77.20° E<br/>INDIA — REMOTE</p>
          </aside>
          <aside className="h-rail right" aria-label="details">
            <div className="h-tile" tabIndex={0}><p>STACK</p><div className="h-chips">{["TypeScript","React","Next.js","Cloud"].map(c=><span key={c}>{c}</span>)}</div></div>
            <div className="h-tile" tabIndex={0}><p>DEGREE</p><b>B.E. CSE</b><span>Cloud Computing · 2026</span></div>
            <div className="h-tile" tabIndex={0}><p>FOCUS</p><b>Live products</b><span>full-stack, end to end</span></div>
          </aside>
          <div className="h-copy">
            <button className="h-status" onClick={() => showToast("Available for work — India, remote worldwide.")}>
              <i className="h-dot" /> AVAILABLE FOR WORK · INDIA · REMOTE
            </button>
            <h1 className="h-name" ref={nameRef} aria-label="Gurkamalpreet Singh">
              <span className="h-line">{name("GURKAMALPREET", 0)}</span>
              <span className="h-line serif">{name("SINGH", 13)}<em>.</em></span>
            </h1>
            <p className="h-role">SOFTWARE ENGINEER</p>
            <p className="h-intro" key={intro}>{INTRO[intro]}</p>
            <div className="h-ctas">
              <button className="h-btn primary" onPointerMove={magnet} onPointerLeave={unmagnet} onClick={() => setOverlay("Projects")}><Rolling text="View Work" /><span>→</span></button>
              <a className="h-btn" href={GITHUB} target="_blank" rel="noreferrer" onPointerMove={magnet} onPointerLeave={unmagnet}><Rolling text="GitHub" /><span>↗</span></a>
              <button className="h-btn ghost" onPointerMove={magnet} onPointerLeave={unmagnet} onClick={onBack}><Rolling text="Terminal" /><span>⌁</span></button>
            </div>
            <a className="h-flagship" href={GYM} target="_blank" rel="noreferrer">
              <i className="h-dot" /><span><b>Flagship live</b> — gym management system</span><span className="h-flag-arrow">open demo →</span>
            </a>
            <div className="h-meta">
              {["B.E. CSE — CLOUD 2026","FULL-STACK","INTERFACES WITH MOTION","EST. INDIA"].map(m=><span key={m}>{m}</span>)}
            </div>
          </div>
          <div className="h-marquee" aria-hidden><div className="h-marquee-track">
            {[0,1].map(k=><span key={k}>{["SOFTWARE ENGINEER","FULL-STACK","CLOUD","LIVE PRODUCTS","MOTION & 3D","INDIA → WORLDWIDE"].map(w=><b key={w}>{w}<i>✳</i></b>)}</span>)}
          </div></div>
          <button className="h-scroll" onClick={() => document.getElementById("h-next")?.scrollIntoView({ behavior: reduced.current ? "auto" : "smooth" })}>
            <span>scroll</span><i>↓</i>
          </button>

          <div className="h-catwrap">
            <div className="h-bubble" key={catIdx}><small>CAT · GUIDE</small>{CAT[catIdx]}</div>
            <button className="h-cat" aria-label="cat companion — click for a line"
              onClick={() => { setCatIdx(v => (v + 1) % CAT.length); setCatJump(v => v + 1); }}>
              <svg key={catJump} className="h-catsvg" viewBox="0 0 120 104" fill="none" aria-hidden>
                <path d="M28 38 L22 12 L46 26 M92 38 L98 12 L74 26" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
                <ellipse cx="60" cy="56" rx="38" ry="34" stroke="currentColor" strokeWidth="3" />
                <circle className="h-pupil" cx="46" cy="52" r="3.4" fill="currentColor" />
                <circle className="h-pupil" cx="74" cy="52" r="3.4" fill="currentColor" />
                <path d="M56 64 q4 4 8 0 M60 60 v4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M14 58 h22 M16 68 l20-4 M106 58 H84 M104 68 l-20-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                <path className="h-tail" d="M96 84 q20-4 14-24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </section>

        <section className="h-next" id="h-next">
          <p className="h-next-kicker">WORLD 02 · NEXT PORTION</p>
          <h2>The sentence<br />builds here<span>.</span></h2>
          <p>Pinned scroll portion, then About, Stack, Projects and Contact — next batch, on your word.</p>
          <button className="h-btn" onClick={() => scrollTo({ top: 0, behavior: reduced.current ? "auto" : "smooth" })}><Rolling text="Back to hero" /><span>↑</span></button>
        </section>
      </main>

      {overlay && (
        <div className="h-overlay" role="dialog" aria-modal="true" aria-label={`${overlay} coming soon`} onClick={() => setOverlay(null)}>
          <div className="h-card" onClick={e => e.stopPropagation()}>
            <p className="h-next-kicker">{overlay.toUpperCase()}</p>
            <h2>Coming in the<br />next batch<span>.</span></h2>
            <p>{overlay === "Projects" ? "Flagship gym system is live now; concept cards arrive with this section, labelled honestly." : "Hero first, 100%. This section is built next, in visitor order."}</p>
            {overlay === "Projects" && <a className="h-btn primary" href={GYM} target="_blank" rel="noreferrer"><Rolling text="Open gym demo" /><span>→</span></a>}
            <button className="h-btn" onClick={() => setOverlay(null)}><Rolling text="Close" /><span>✕</span></button>
          </div>
        </div>
      )}
    </div>
  );
}
