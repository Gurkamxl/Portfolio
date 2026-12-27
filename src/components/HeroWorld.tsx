"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });
const PaperWorld = dynamic(() => import("./PaperWorld"), { ssr: false });
const RetroWorld = dynamic(() => import("./RetroWorld"), { ssr: false });
const GITHUB = "https://github.com/Gurkamxl";
const GYM = "https://gym-v2-five.vercel.app";
const INTRO = ["I build live products, end to end", "full-stack · cloud · interfaces with motion", "one flagship live, more on the way", "currently building in public"];
const CAT = ["Welcome to world two. Mind the name — it moves.", "Hover the letters. They like attention.", "The gym system is live. Open the demo link.", "I'll be back. — me, every section.", "Plus Ultra. Scroll when ready.", "First rule: tell everyone about this portfolio."];
const NAV = ["About", "Projects", "Retro", "Contact"] as const;
const STACK = ["TypeScript", "React", "Next.js", "Cloud", "Three.js", "Node"];
const WORK = [
  { n:"01", t:"Gym system", st:"live", ghost:"GYM", cmd:"open gym-system --live", desc:"a real product, running for real gyms — members, payments, bookings, the lot.", cat:"That's the flagship. It is live, go poke it." },
  { n:"02", t:"Concept builds", st:"in progress", ghost:"CONCEPT", cmd:"ls ~/concepts", desc:"honest concept builds, labelled as concepts — proof of range, not fake clients.", cat:"Concepts, labelled honestly. No fake clients here." },
  { n:"03", t:"Retro arcade", st:"playable", ghost:"RETRO", cmd:"cd ~/world-03", desc:"world three: four playable cabinets — maze, snake, bricks, memory. Insert coin.", cat:"World three. I am pixel there. It suits me." },
  { n:"04", t:"This portfolio", st:"you are here", ghost:"GS", cmd:"pwd", desc:"three worlds — a terminal you typed in, this hero, paper, projects and a retro arcade. The site is the proof.", cat:"You are standing in the portfolio. Meta, I know." },
] as const;
const SENTENCE = "I build products that work in the real world — database to interface, motion included, nothing decorative without a job.".split(" ");
const RUST = new Set(["real","database","interface,","motion"]);

function Rolling({ text }: { text: string }) {
  return <span className="roll"><span className="h-sr">{text}</span><span aria-hidden>{text.split("").map((c, i) => <span key={i} className="roll-c" style={{ transitionDelay: `${i * 22}ms` }}><i>{c === " " ? "\u00a0" : c}</i><i>{c === " " ? "\u00a0" : c}</i></span>)}</span></span>;
}

export default function HeroWorld({ onBack }: { onBack: () => void }) {
  const [welcome, setWelcome] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [intro, setIntro] = useState(0);
  const [catIdx, setCatIdx] = useState(0);
  const [catJump, setCatJump] = useState(0);
  const [music, setMusic] = useState(false);
  const [clock, setClock] = useState("");
  const [toast, setToast] = useState("");
  const [spin, setSpin] = useState(0);
  const [stackIdx, setStackIdx] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const [keysOpen, setKeysOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [sentenceP, setSentenceP] = useState(0);
  const [catSay, setCatSay] = useState("");
  const found = useRef(new Set<string>());
  const konamiAt = useRef(0);
  const catSayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentenceRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode; oscs: OscillatorNode[] } | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const reduced = useRef(false);
  const welcomeTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const catHover = useRef(false);

  useEffect(() => { document.body.style.overflow = "auto"; return () => { document.body.style.overflow = ""; }; }, []);
  useEffect(() => { let target = ""; try { target = sessionStorage.getItem("gs-target") || ""; sessionStorage.removeItem("gs-target"); } catch {}
    if (target) { const t = setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "auto" }), 350);
      const t2 = setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "auto" }), 1400);
      return () => { clearTimeout(t); clearTimeout(t2); }; } }, []);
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
    let raf = 0;
    const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const y = scrollY, el = heroRef.current; if (!el) return;
      el.style.setProperty("--sy", String(Math.min(y, innerHeight)));
      el.style.setProperty("--sp", String(Math.min(1, y / Math.max(1, innerHeight))));
      const max = document.documentElement.scrollHeight - innerHeight;
      setProgress(max > 0 ? Math.round(Math.min(1, y / max) * 100) : 0);
      const sec = sentenceRef.current;
      if (sec) { const r = sec.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
        setSentenceP(prev => Math.abs(prev - p) > .004 ? p : prev); }
    }); };
    f(); addEventListener("scroll", f, { passive: true }); addEventListener("resize", f);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", f); removeEventListener("resize", f); };
  }, []);

  /* keyboard driving (Bruno nod): the hero answers keys like the terminal did */
  useEffect(() => {
    const seq = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (scrollY > innerHeight * 1.6) return; /* hero keys only in hero — never hijack paper/retro */
      konamiAt.current = e.key === seq[konamiAt.current] ? konamiAt.current + 1 : (e.key === seq[0] ? 1 : 0); const at = konamiAt.current;
      if (at === seq.length) { konamiAt.current = 0; dispatchEvent(new Event("gs-pulse")); achieve("konami", "old-school code");
        say("Plus Ultra. You found the old code."); return; }
      if (welcome) return;
      if (e.key === "Escape") { setKeysOpen(false); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "?") { setKeysOpen(v => !v); achieve("keys", "keyboard driver"); }
      else if (["1","2","3","4"].includes(k)) navGo(NAV[Number(k) - 1]);
      else if (k === "g") window.open(GITHUB, "_blank", "noopener,noreferrer");
      else if (k === "w") go("projects");
      else if (k === "t") { stopMusic(); onBack(); }
      else if (k === "m") toggleMusic();
      else if (k === "c") { setCatIdx(v => (v + 1) % CAT.length); setCatJump(v => v + 1); achieve("cat", "cat person"); }
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  });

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
  useEffect(() => { const v = () => { if (document.hidden) stopMusic(); };
    document.addEventListener("visibilitychange", v);
    return () => document.removeEventListener("visibilitychange", v); }, [stopMusic]);
  useEffect(() => () => { const a = audioRef.current; audioRef.current = null;
    a?.oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} });
    if (a) { try { a.gain.disconnect(); } catch {} void a.ctx.close().catch(() => {}); }
    if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const magnet = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`; };
  const unmagnet = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.transform = ""; };
  const showToast = (t: string) => { setToast(t); if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3000); };
  const achieve = (id: string, label: string) => { if (found.current.has(id)) return; found.current.add(id);
    showToast(`achievement unlocked · ${label}  (${found.current.size}/5)`); };
  const say = (line: string) => { setCatSay(line); if (catSayTimer.current) clearTimeout(catSayTimer.current);
    catSayTimer.current = setTimeout(() => setCatSay(""), 4200); };
  const previewWork = (i: number | null) => { setPreview(i); if (i !== null) { say(WORK[i].cat); achieve("index", "read the index"); } };
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced.current ? "auto" : "smooth" });
  const navGo = (n: string) => { if (n === "About") go("about"); else if (n === "Projects") go("projects"); else if (n === "Retro") go("retro"); else if (n === "Contact") go("contact"); };
  const name = (s: string, off: number) => s.split("").map((c, i) => <span key={i} aria-hidden className="h-letter" onClick={() => {
    dispatchEvent(new Event("gs-pulse")); achieve("name", "poked the name");
    showToast("“Believe in the me that believes in you.”"); }}>{c}</span>);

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
            <p className="h-welcome-sub">the engineer, in person</p>
            <p className="h-welcome-skip">click / Enter to skip</p>
          </div>
        </div>
      )}

      <header className="h-top">
        <button className="h-logo" title="GS — click to spin" onClick={() => setSpin(s => s + 360)}>
          <span style={{ transform: `rotate(${spin}deg)` }}>GS<i>.</i></span>
        </button>
        <nav className="h-nav" aria-label="sections">
          {NAV.map((n, i) => <button key={n} onClick={() => navGo(n)}><sup>0{i + 1}</sup><Rolling text={n} /></button>)}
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
          <div className="h-ghost" key={preview ?? "eng"} aria-hidden>{preview !== null ? WORK[preview].ghost : "ENGINEER"}</div>
          <HeroCanvas />
          <p className="h-corner tl">guest@portfolio:~/world-02 $</p>
          <p className="h-corner br">india · remote worldwide · building in public</p>
          <aside className="h-leftrail" aria-label="work index">
            <span className="h-vertical">selected work — index</span>
            <div className="h-workrows">
              {WORK.map((w,i) => (
                <button key={w.n} className={`h-workrow ${preview===i?"on":""}`}
                  onPointerEnter={() => previewWork(i)} onPointerLeave={() => previewWork(null)}
                  onFocus={() => previewWork(i)} onBlur={() => previewWork(null)}
                  onClick={() => i===0 ? window.open(GYM,"_blank","noopener,noreferrer") : i===1 ? go("projects") : i===3 ? showToast("pwd → ~/world-02 — you are here") : go("retro")}>
                  <sup>{w.n}</sup><span className="h-workname">{w.t}</span><em>{w.st}</em><i aria-hidden>→</i>
                </button>))}
            </div>
          </aside>
          <aside className="h-rightrail" aria-label="stack and degree">
            <p className="h-rail-label">working with</p>
            <button className="h-stackword" key={stackIdx} title="next tool" onClick={() => setStackIdx(v => (v + 1) % STACK.length)}>{STACK[stackIdx]}</button>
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
            <p className="h-intro" key={intro} aria-hidden>{INTRO[intro]}</p>
            <span className="h-sr">I build live products, end to end — full-stack, cloud, interfaces with motion.</span>
            <div className="h-ctas">
              <button className="h-btn primary" onPointerMove={magnet} onPointerLeave={unmagnet} onClick={() => go("projects")}><Rolling text="View Work" /><span>→</span></button>
              <a className="h-btn" href={GITHUB} target="_blank" rel="noreferrer" onPointerMove={magnet} onPointerLeave={unmagnet}><Rolling text="GitHub" /><span>↗</span></a>
            </div>
          </div>
          <div className="h-preview" aria-live="polite">
            {preview !== null ? (
              <p key={preview}><span className="h-preview-cmd">$ {WORK[preview].cmd}</span>{WORK[preview].desc}</p>
            ) : <p className="h-preview-idle"><span className="h-preview-cmd">$</span>hover the index — or press <b>?</b> and drive with keys</p>}
          </div>
          <div className="h-bottomrow">
            <a href={GYM} target="_blank" rel="noreferrer" onPointerEnter={() => previewWork(0)} onPointerLeave={() => previewWork(null)} onFocus={() => previewWork(0)} onBlur={() => previewWork(null)}><sup>01</sup> Flagship — gym management system <em>live demo ↗</em></a>
            <button onClick={() => go("projects")} onPointerEnter={() => previewWork(1)} onPointerLeave={() => previewWork(null)} onFocus={() => previewWork(1)} onBlur={() => previewWork(null)}><sup>02</sup> Concept projects <em>labelled honestly →</em></button>
            <button onClick={() => { stopMusic(); onBack(); }} onPointerEnter={() => say("Back inside the terminal? I live there too.")} onPointerLeave={() => setCatSay("")}><sup>03</sup> Terminal world <em>back inside →</em></button>
          </div>
          <button className="h-scroll" onClick={() => document.getElementById("h-next")?.scrollIntoView({ behavior: reduced.current ? "auto" : "smooth" })}>
            <span>scroll</span><i aria-hidden />
          </button>

          <div className="h-catwrap" onPointerEnter={() => { catHover.current = true; }} onPointerLeave={() => { catHover.current = false; }}
            onFocus={() => { catHover.current = true; }} onBlur={() => { catHover.current = false; }}>
            <p className="h-catline" key={catSay || catIdx}>{catSay || CAT[catIdx]}</p>
            <button className="h-cat" aria-label="cat companion — click for a line"
              onClick={() => { setCatSay(""); setCatIdx(v => (v + 1) % CAT.length); setCatJump(v => v + 1); achieve("cat", "cat person"); }}>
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

        <section className="h-sentence" id="h-next" ref={sentenceRef} aria-label="I build products that work in the real world — database to interface, motion included, nothing decorative without a job.">
          <div className="h-sentence-pin">
            <p className="h-next-kicker">WORLD 02 · THE SENTENCE — KEEP SCROLLING</p>
            <p className="h-sentence-text" aria-hidden style={{ ["--p" as string]: sentenceP, ["--n" as string]: SENTENCE.length }}>
              {SENTENCE.map((w, i) => <span key={i} className={RUST.has(w) ? "rust" : ""} style={{ ["--i" as string]: i }}>{w} </span>)}
            </p>
            <p className="h-sentence-meta">
              <span>{String(Math.round(sentenceP * 100)).padStart(3, "0")}%</span>
              {sentenceP > .96
                ? <button onClick={() => scrollTo({ top: 0, behavior: reduced.current ? "auto" : "smooth" })}>↑ back to the name</button>
                : <button onClick={() => go("about")}>about ↓</button>}
            </p>
          </div>
        </section>
        <PaperWorld />
        <RetroWorld onBack={() => { stopMusic(); onBack(); }} />
      </main>

      <div className="h-progress" aria-hidden>
        <span>02</span><i><b style={{ transform: `scaleY(${progress / 100})` }} /></i>
        <span>{String(progress).padStart(3, "0")}%</span>
      </div>
      <button className="h-keyshint" onClick={() => { setKeysOpen(true); achieve("keys", "keyboard driver"); }}>press <b>?</b> — keys</button>
      {keysOpen && (
        <div className="h-overlay" role="dialog" aria-modal="true" aria-label="keyboard shortcuts" onClick={() => setKeysOpen(false)}>
          <div className="h-keys" onClick={e => e.stopPropagation()}>
            <p className="h-next-kicker">KEYBOARD — DRIVE IT</p>
            {[["1 – 4","about · projects · retro · contact"],["w","view work"],["g","github"],["t","back to terminal world"],["m","music on / off"],["c","poke the cat"],["? / esc","this list / close"]].map(([k,v]) => (
              <p key={k}><kbd>{k}</kbd><span>{v}</span></p>))}
            <p className="h-keys-foot">there is also an old code. ↑↑↓↓… you know the rest.</p>
            <button className="h-btn" autoFocus onClick={() => setKeysOpen(false)}><Rolling text="Close" /><span>✕</span></button>
          </div>
        </div>
      )}
    </div>
  );
}
