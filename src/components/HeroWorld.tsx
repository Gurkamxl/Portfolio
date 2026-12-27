"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });
const GITHUB = "https://github.com/Gurkamxl";
const GYM = "https://gym-v2-five.vercel.app";
const INTRO = ["builds live products, end to end", "full-stack · cloud · interfaces with motion", "one flagship live, more on the way", "India, remote worldwide"];
const CAT = ["Welcome to world two. Mind the name — it moves.", "Hover the letters. They like attention.", "The gym system is live. Open the demo link.", "I'll be back. — me, every section.", "Plus Ultra. Scroll when ready.", "First rule: tell everyone about this portfolio."];
const NAV = ["About", "Projects", "Retro", "Contact"] as const;
const STACK = ["TypeScript", "React", "Next.js", "Cloud", "Three.js", "Node"];
const WORK = [["01","Gym system","live"], ["02","Concept builds","in progress"], ["03","Retro arcade","next"], ["04","This portfolio","you are here"]] as const;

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
  const [stackIdx, setStackIdx] = useState(0);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode; oscs: OscillatorNode[] } | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const reduced = useRef(false);
  const welcomeTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const catHover = useRef(false);

  useEffect(() => { document.body.style.overflow = "auto"; return () => { document.body.style.overflow = ""; }; }, []);
  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(reduced.current);
    const force = new URLSearchParams(location.search).has("welcome");
    let seen = false; try { seen = localStorage.getItem("gs-welcome-hero") === "1"; } catch {}
    if (!reduced.current && (force || !seen)) {
      setWelcome(true);
      welcomeTimers.current = [
        setTimeout(() => setLifting(true), 1500),
        setTimeout(() => { setWelcome(false); try { localStorage.setItem("gs-welcome-hero", "1"); } catch {} }, 2650),
      ];
      return () => welcomeTimers.current.forEach(clearTimeout);
    }
  }, []);
  const skipWelcome = useCallback(() => { welcomeTimers.current.forEach(clearTimeout); setWelcome(false); setLifting(false);
    try { localStorage.setItem("gs-welcome-hero", "1"); } catch {} }, []);
  useEffect(() => { if (!welcome) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter") skipWelcome(); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key); }, [welcome, skipWelcome]);
  /* overlay: Escape closes, focus lands on Close and returns to the opener, page scroll locks */
  const openOverlay = (name: string) => { openerRef.current = document.activeElement as HTMLElement; setOverlay(name); };
  const closeOverlay = useCallback(() => { setOverlay(null); openerRef.current?.focus?.(); }, []);
  useEffect(() => { if (!overlay) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") closeOverlay();
      if (e.key === "Tab") { const els = document.querySelectorAll<HTMLElement>(".h-card a, .h-card button");
        if (!els.length) return; const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } } };
    addEventListener("keydown", key);
    return () => { document.body.style.overflow = "auto"; removeEventListener("keydown", key); }; }, [overlay, closeOverlay]);

  useEffect(() => { const f = () => setClock(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date())); f(); const i = setInterval(f, 1000); return () => clearInterval(i); }, []);
  useEffect(() => { if (reducedMotion) return; const i = setInterval(() => setIntro(v => (v + 1) % INTRO.length), 3600); return () => clearInterval(i); }, [reducedMotion]);
  useEffect(() => { if (reducedMotion) return; const i = setInterval(() => setStackIdx(v => (v + 1) % STACK.length), 2200); return () => clearInterval(i); }, [reducedMotion]);
  /* cat speaks on its own too, pausing while hovered/focused so a line can be read */
  useEffect(() => { if (reducedMotion) return;
    const i = setInterval(() => { if (!catHover.current && !document.hidden) setCatIdx(v => (v + 1) % CAT.length); }, 7000);
    return () => clearInterval(i); }, [reducedMotion]);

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
        L.style.color = next > .04 ? `color-mix(in srgb, #f2e8d5 ${100 - next * 100}%, #d9b87c ${next * 70}%)` : "";
        L.style.textShadow = next > .04 ? `${(4 * next).toFixed(1)}px ${(4 * next).toFixed(1)}px 0 rgba(194,84,42,${(.32 * next).toFixed(2)})` : "";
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
    const move = (e: PointerEvent) => { document.documentElement.style.setProperty("--ex", String((e.clientX/innerWidth-.5)*11));
      document.documentElement.style.setProperty("--ey", String((e.clientY/innerHeight-.5)*8));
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
      hov = !!(e.target as HTMLElement).closest?.("a,button,.h-letter");
      if (dotRef.current) { dotRef.current.style.opacity = "1"; dotRef.current.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${down?.7:1})`; } };
    const dn = () => { down = true; }; const up = () => { down = false; };
    const loop = () => { raf = requestAnimationFrame(loop); rx += (x-rx)*.16; ry += (y-ry)*.16;
      if (ringRef.current) { ringRef.current.style.opacity = "1";
        ringRef.current.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%) scale(${down?.75:hov?1.9:1})`; } };
    const hide = () => { if (dotRef.current) dotRef.current.style.opacity = "0"; if (ringRef.current) ringRef.current.style.opacity = "0"; };
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", dn); addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", hide); addEventListener("blur", hide);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("pointerdown", dn); removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", hide); removeEventListener("blur", hide); };
  }, []);

  const stopMusic = useCallback(() => { const a = audioRef.current; audioRef.current = null; setMusic(false);
    if (!a) return;
    try { a.gain.gain.cancelScheduledValues(a.ctx.currentTime);
      a.gain.gain.setValueAtTime(a.gain.gain.value, a.ctx.currentTime);
      a.gain.gain.linearRampToValueAtTime(0, a.ctx.currentTime + .35); } catch {}
    setTimeout(() => { a.oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} });
      try { a.gain.disconnect(); } catch {} void a.ctx.close().catch(() => {}); }, 400); }, []);
  const toggleMusic = () => {
    if (music) { stopMusic(); return; }
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const gain = ctx.createGain(); gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(.04, ctx.currentTime + 1.4); gain.connect(ctx.destination);
      const oscs = [130.81, 196, 261.63, 329.63].map((f, i) => { const o = ctx.createOscillator(); o.type = i < 2 ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = i * 3 - 4; o.connect(gain); o.start(); return o; });
      audioRef.current = { ctx, gain, oscs }; setMusic(true);
    } catch {}
  };
  useEffect(() => () => { const a = audioRef.current; audioRef.current = null;
    a?.oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} });
    if (a) { try { a.gain.disconnect(); } catch {} void a.ctx.close().catch(() => {}); }
    if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const magnet = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`; };
  const unmagnet = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.transform = ""; };
  const showToast = (t: string) => { setToast(t); if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3000); };
  const name = (s: string, off: number) => s.split("").map((c, i) => <span key={i} className="h-letter" onClick={() => showToast("“Believe in the me that believes in you.”")}>{c}</span>);

  return (
    <div className="heroworld">
      <canvas ref={rippleRef} className="ripplecv" aria-hidden />
      <div ref={ringRef} className="h-cursor-ring" aria-hidden />
      <div ref={dotRef} className="h-cursor-dot" aria-hidden />
      {toast && <div className="h-toast" role="status">{toast}</div>}
      {welcome && (
        <div className={`h-welcome ${lifting ? "lifting" : ""}`} onClick={skipWelcome} role="button" tabIndex={0} aria-label="skip welcome"
          onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); skipWelcome(); } }}>
          {[0,1,2,3,4,5,6,7].map(i => <div key={i} className={`h-slat ${i % 2 ? "alt" : ""}`} style={{ top: `${i * 12.5}%` }} />)}
          <div className="h-welcome-text">
            <p className="h-welcome-kicker">WORLD 02 — THE ENGINEER</p>
            <h2>Welcome<span>.</span></h2>
            <p className="h-welcome-sub">centre stage, as requested</p>
            <p className="h-welcome-skip">click / Enter to skip</p>
          </div>
        </div>
      )}

      <header className="h-top">
        <button className="h-logo" title="GS — click to spin" onClick={() => setSpin(s => s + 360)}>
          <span style={{ transform: `rotate(${spin}deg)` }}>GS<i>.</i></span>
        </button>
        <nav className="h-nav" aria-label="sections">
          {NAV.map((n, i) => <button key={n} onClick={() => openOverlay(n)}><sup>0{i + 1}</sup><Rolling text={n} /></button>)}
        </nav>
        <div className="h-topright">
          <span className="h-clock" title="India time">{clock} IST</span>
          <button className="h-music" aria-pressed={music} onClick={toggleMusic}>{music ? "♪ music on" : "♪ music off"}</button>
        </div>
      </header>

      <main>
        <section className="h-hero" ref={heroRef}>
          <svg className="h-contours" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
            {[0,1,2,3,4,5].map(i => <path key={i} d={`M-80 ${640-i*86} C 260 ${520-i*70}, 430 ${760-i*92}, 760 ${610-i*78} S 1220 ${430-i*66}, 1540 ${560-i*80}`} />)}
          </svg>
          <div className="h-ghost" aria-hidden>ENGINEER</div>
          <HeroCanvas />
          <p className="h-corner tl">28.61° N — 77.20° E</p>
          <p className="h-corner br">status: building in public</p>
          <aside className="h-leftrail" aria-label="work index">
            <span className="h-vertical">selected work — index</span>
            <div className="h-workrows">
              {WORK.map(([n,t,st],i) => (
                <button key={n} className="h-workrow" onClick={() => i===0 ? window.open(GYM,"_blank") : openOverlay(i===2?"Retro":"Projects")}>
                  <sup>{n}</sup><span className="h-workname">{t}</span><em>{st}</em><i aria-hidden>→</i>
                </button>))}
            </div>
          </aside>
          <aside className="h-rightrail" aria-label="stack and degree">
            <p className="h-rail-label">working with</p>
            <p className="h-stackword" key={stackIdx}>{STACK[stackIdx]}</p>
            <p className="h-stacklist">{STACK.join(" · ")}</p>
            <p className="h-degree">B.E. CSE<br /><span>Cloud Computing · 2026</span></p>
          </aside>
          <div className="h-copy">
            <p className="h-avail">Available for work — India, remote worldwide</p>
            <h1 className="h-name" ref={nameRef} aria-label="Gurkamalpreet Singh">
              <span className="h-mask"><span className="h-line">{name("GURKAMALPREET", 0)}</span></span>
              <span className="h-mask"><span className="h-line serif">{name("SINGH", 13)}<em>.</em></span></span>
            </h1>
            <p className="h-role">SOFTWARE ENGINEER</p>
            <p className="h-intro" key={intro} aria-hidden={intro !== 0}>{INTRO[intro]}</p>
            <span className="h-sr">I build live products, end to end — full-stack, cloud, interfaces with motion.</span>
            <div className="h-ctas">
              <button className="h-btn primary" onPointerMove={magnet} onPointerLeave={unmagnet} onClick={() => openOverlay("Projects")}><Rolling text="View Work" /><span>→</span></button>
              <a className="h-btn" href={GITHUB} target="_blank" rel="noreferrer" onPointerMove={magnet} onPointerLeave={unmagnet}><Rolling text="GitHub" /><span>↗</span></a>
            </div>
          </div>
          <div className="h-bottomrow">
            <a href={GYM} target="_blank" rel="noreferrer"><sup>01</sup> Flagship — gym management system <em>live demo ↗</em></a>
            <button onClick={() => openOverlay("Projects")}><sup>02</sup> Concept projects <em>labelled honestly →</em></button>
            <button onClick={() => { stopMusic(); onBack(); }}><sup>03</sup> Terminal world <em>back inside →</em></button>
          </div>
          <button className="h-scroll" onClick={() => document.getElementById("h-next")?.scrollIntoView({ behavior: reduced.current ? "auto" : "smooth" })}>
            <span>scroll</span><i aria-hidden />
          </button>

          <div className="h-catwrap" onPointerEnter={() => { catHover.current = true; }} onPointerLeave={() => { catHover.current = false; }}
            onFocus={() => { catHover.current = true; }} onBlur={() => { catHover.current = false; }}>
            <p className="h-catline" key={catIdx}>{CAT[catIdx]}</p>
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
        <div className="h-overlay" role="dialog" aria-modal="true" aria-label={`${overlay} coming soon`} onClick={closeOverlay}>
          <div className="h-card" onClick={e => e.stopPropagation()}>
            <p className="h-next-kicker">{overlay.toUpperCase()}</p>
            <h2>Coming in the<br />next batch<span>.</span></h2>
            <p>{overlay === "Projects" ? "Flagship gym system is live now; concept cards arrive with this section, labelled honestly." : "Hero first, 100%. This section is built next, in visitor order."}</p>
            {overlay === "Projects" && <a className="h-btn primary" href={GYM} target="_blank" rel="noreferrer"><Rolling text="Open gym demo" /><span>→</span></a>}
            <button ref={closeRef} className="h-btn" onClick={closeOverlay}><Rolling text="Close" /><span>✕</span></button>
          </div>
        </div>
      )}
    </div>
  );
}
