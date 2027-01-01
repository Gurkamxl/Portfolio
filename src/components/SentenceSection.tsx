"use client";
import { useEffect, useRef, useState } from "react";
import "./sentence-fix.css";

/* Section #02 — the scrolling sentence (Jose mechanics, own words/colours).
   Perf: rendered once, then driven imperatively from one rAF-throttled
   scroll listener writing transform/opacity/clip-path directly to cached
   nodes. No React state per scroll tick, no getBoundingClientRect in the
   loop (geometry cached on resize), listener gated by IntersectionObserver
   so it costs nothing off-screen. Beat formulas unchanged from the
   previous React-state version. */
const PHRASES = [
  { t: "PRODUCTS THAT WORK", key: "WORK", cover: "#c2542a", ink: "#221006", accent: "#f7ead2" },
  { t: "IN THE REAL WORLD \u2014", key: "REAL", cover: "#171310", ink: "#f2e8d5", accent: "#e8a33d" },
  { t: "DATABASE \u2192 INTERFACE,", key: "INTERFACE,", cover: "#f0e3c8", ink: "#241a10", accent: "#c2542a" },
  { t: "MOTION INCLUDED,", key: "MOTION", cover: "#171310", ink: "#f2e8d5", accent: "#e8a33d" },
  { t: "NOTHING DECORATIVE WITHOUT A JOB.", key: "JOB.", cover: "#e8a33d", ink: "#2a1602", accent: "#fff3da" },
] as const;

const PawObj = ({ c = "#f7ead2" }: { c?: string }) => (
  <svg viewBox="0 0 72 64"><g transform="translate(7 7)" fill="#0d0906" opacity=".55"><ellipse cx="30" cy="38" rx="13" ry="10"/><circle cx="10" cy="24" r="6"/><circle cx="22" cy="14" r="6"/><circle cx="38" cy="14" r="6"/><circle cx="50" cy="24" r="6"/></g><g fill={c}><ellipse cx="30" cy="38" rx="13" ry="10"/><circle cx="10" cy="24" r="6"/><circle cx="22" cy="14" r="6"/><circle cx="38" cy="14" r="6"/><circle cx="50" cy="24" r="6"/></g><ellipse cx="25" cy="34" rx="6" ry="4" fill="rgba(255,255,255,.55)"/><rect x="56" y="44" width="7" height="7" fill={c}/><rect x="63" y="51" width="5" height="5" fill={c} opacity=".7"/></svg>);
const SparkObj = ({ c = "#e8a33d" }: { c?: string }) => (
  <svg viewBox="0 0 112 112"><path d="M56 6 L66 46 L106 56 L66 66 L56 106 L46 66 L6 56 L46 46 Z" transform="translate(7 7)" fill="#0d0906" opacity=".55"/><path d="M50 0 L60 40 L100 50 L60 60 L50 100 L40 60 L0 50 L40 40 Z" fill={c}/><path d="M50 0 L60 40 L50 50 L40 40 Z" fill="rgba(255,255,255,.65)"/><path d="M100 50 L60 60 L50 50 L60 40 Z" fill="rgba(0,0,0,.18)"/><path d="M50 100 L40 60 L50 50 L60 60 Z" fill="rgba(0,0,0,.30)"/><path d="M0 50 L40 40 L50 50 L40 60 Z" fill="rgba(255,255,255,.28)"/><rect x="88" y="8" width="8" height="8" fill={c}/><rect x="98" y="18" width="5" height="5" fill={c} opacity=".7"/></svg>);
const CursorObj = ({ c = "#f2e8d5" }: { c?: string }) => (
  <svg viewBox="0 0 96 112"><path d="M8 4 L72 52 L44 58 L58 92 L40 100 L26 66 L8 84 Z" transform="translate(11 10)" fill="#0d0906" opacity=".6"/><path d="M8 4 L72 52 L44 58 L58 92 L40 100 L26 66 L8 84 Z" transform="translate(5 5)" fill="#9a743f"/><path d="M8 4 L72 52 L44 58 L58 92 L40 100 L26 66 L8 84 Z" fill={c} stroke="#171310" strokeWidth="4" strokeLinejoin="round"/><path d="M8 4 L40 28 L26 66 L8 84 Z" fill="rgba(255,255,255,.55)"/><path d="M44 58 L58 92 L40 100 L34 72 Z" fill="rgba(0,0,0,.16)"/><rect x="76" y="30" width="8" height="8" fill={c}/><rect x="86" y="42" width="5" height="5" fill={c} opacity=".7"/></svg>);
const TermObj = () => (
  <svg viewBox="0 0 156 118"><path d="M16 16 L140 16 L152 28 L152 104 L28 104 L16 92 Z" fill="#0d0906" opacity=".55"/><path d="M128 4 L140 16 L140 92 L128 104 Z" fill="#8a5a1e"/><path d="M4 104 L128 104 L140 92 L16 92 Z" fill="#6e4517"/><rect x="4" y="4" width="124" height="100" rx="12" fill="#241a12" stroke="#e8a33d" strokeWidth="4"/><rect x="12" y="30" width="108" height="62" rx="6" fill="#120d09"/><path d="M12 30 H120 L84 92 H12 Z" fill="rgba(247,234,210,.10)"/><path d="M12 42 H120 M12 54 H120 M12 66 H120 M12 78 H120" stroke="rgba(232,163,61,.16)" strokeWidth="2"/><circle cx="22" cy="18" r="5" fill="#c2542a"/><circle cx="40" cy="18" r="5" fill="#e8a33d"/><circle cx="58" cy="18" r="5" fill="#8ec07c"/><path d="M24 48 L44 60 L24 72" fill="none" stroke="#f2e8d5" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/><rect x="54" y="66" width="36" height="8" rx="2" fill="#e8a33d"/><rect x="98" y="40" width="7" height="7" fill="#e8a33d"/><rect x="107" y="49" width="5" height="5" fill="#e8a33d" opacity=".65"/></svg>);
const DbObj = ({ c = "#c2542a" }: { c?: string }) => (
  <svg viewBox="0 0 122 132"><g transform="translate(8 8)" opacity=".5"><ellipse cx="55" cy="18" rx="46" ry="15" fill="#0d0906"/><path d="M9 18 V98 a46 15 0 0 0 92 0 V18" fill="#0d0906"/></g><ellipse cx="55" cy="18" rx="46" ry="15" fill={c}/><path d="M9 18 V58 a46 15 0 0 0 92 0 V18" fill={c} opacity=".85"/><path d="M9 58 V98 a46 15 0 0 0 92 0 V58" fill={c} opacity=".65"/><path d="M9 18 V98 a46 15 0 0 0 30 12 V26 a46 15 0 0 1 -30 -8Z" fill="rgba(255,255,255,.28)"/><path d="M72 30 V104 a46 15 0 0 0 29 -6 V18 a46 15 0 0 1 -29 12Z" fill="rgba(0,0,0,.22)"/><ellipse cx="55" cy="18" rx="30" ry="9" fill="rgba(255,255,255,.4)"/></svg>);
const CatObj = ({ c = "#f2e8d5" }: { c?: string }) => (
  <svg viewBox="0 0 134 118"><g transform="translate(8 8)" opacity=".55"><path d="M22 40 L14 8 L46 26 L74 26 L106 8 L98 40 a44 38 0 1 1 -76 0Z" fill="#0d0906"/></g><path d="M22 40 L14 8 L46 26 L74 26 L106 8 L98 40 a44 38 0 1 1 -76 0Z" fill="#1b140e" stroke={c} strokeWidth="6" strokeLinejoin="round"/><path d="M24 34 L20 18 L38 28 Z M96 34 L100 18 L82 28 Z" fill="#c2542a"/><path d="M26 44 a40 34 0 0 1 26 -18 a44 38 0 0 0 -18 66 a40 34 0 0 1 -8 -48Z" fill="rgba(255,255,255,.13)"/><circle cx="44" cy="56" r="5.5" fill={c}/><circle cx="76" cy="56" r="5.5" fill={c}/><path d="M57 68 h6 l-3 4 Z" fill="#e8a33d"/><path d="M52 76 q8 7 16 0 M14 64 h18 M16 76 l16 -4 M106 64 H88 M104 76 l-16 -4" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round"/><rect x="112" y="88" width="7" height="7" fill={c}/><rect x="121" y="97" width="5" height="5" fill={c} opacity=".65"/></svg>);
const GsObj = ({ c = "#e8a33d" }: { c?: string }) => (
  <svg viewBox="0 0 132 132"><circle cx="68" cy="68" r="54" fill="#0d0906" opacity=".5"/><circle cx="60" cy="60" r="54" fill="rgba(23,19,16,.88)" stroke={c} strokeWidth="5" strokeDasharray="8 7"/><path d="M18 38 a54 54 0 0 1 42 -32 a54 54 0 0 0 -24 88 a54 54 0 0 1 -18 -56Z" fill="rgba(255,255,255,.14)"/><text x="60" y="77" textAnchor="middle" fontFamily="Georgia,serif" fontStyle="italic" fontWeight="700" fontSize="44" fill={c}>GS</text></svg>);
const CodeObj = ({ c = "#e8a33d" }: { c?: string }) => (
  <svg viewBox="0 0 154 102"><g transform="translate(8 8)" opacity=".5"><path d="M42 14 L10 45 L42 76 M98 14 L130 45 L98 76" fill="none" stroke="#0d0906" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/><path d="M80 8 L60 82" stroke="#0d0906" strokeWidth="11" strokeLinecap="round"/></g><path d="M42 14 L10 45 L42 76 M98 14 L130 45 L98 76" fill="none" stroke={c} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/><path d="M80 8 L60 82" stroke={c} strokeWidth="11" strokeLinecap="round"/><path d="M42 14 L10 45 L24 45 L48 22 Z M80 8 L68 46 L76 46 L86 14 Z" fill="rgba(255,255,255,.4)"/></svg>);
const CLAUSE_OBJECTS = [
  [<SparkObj key="a" c="#f7ead2" />, <TermObj key="b" />],
  [<CursorObj key="a" />, <CatObj key="b" />],
  [<DbObj key="a" />, <CodeObj key="b" c="#241a10" />],
  [<PawObj key="a" c="#e8a33d" />, <SparkObj key="b" c="#f2e8d5" />],
  [<CatObj key="a" c="#2a1602" />, <GsObj key="b" c="#2a1602" />],
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const CLAUSE_START = .215, CLAUSE_LEN = .142;
const wedge = (t: number, cx: number, cy: number) => {
  if (t <= 0) return "polygon(50% 50%,50% 50%,50% 50%)";
  if (t >= 1) return "polygon(0 0,100% 0,100% 100%,0 100%)";
  const pts: string[] = [], spikes = 14;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 + t * .9;
    const r = (i % 2 ? .52 : 1) * t * 165;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)}% ${(cy + Math.sin(a) * r * 1.35).toFixed(1)}%`);
  }
  return `polygon(${pts.join(",")})`;
};

export default function SentenceSection() {
  const secRef = useRef<HTMLElement>(null);
  const [atEnd, setAtEnd] = useState(false);
  const atEndRef = useRef(false);

  useEffect(() => {
    const sec = secRef.current; if (!sec) return;
    const q = <T extends HTMLElement = HTMLElement>(s: string) => sec.querySelector<T>(s)!;
    const qa = <T extends HTMLElement = HTMLElement>(s: string) => [...sec.querySelectorAll<T>(s)];
    const burst = q(".hs-burst"), kicker = q(".hs-kicker"), accum = q(".hs-accum");
    const accumSpans = qa(".hs-accum > span"), ghost = q(".hs-ghostprev");
    const ibuild = q(".hs-ibuild"), objCode = q(".hs-obj-code"), objCrt = q(".hs-obj-crt");
    const covers = qa(".hs-cover"), phrases = qa(".hs-phrase"), bigobjs = qa(".hs-bigobjs");
    const lockup = q(".hs-lockup"), floor = q(".hs-floor"), floorBar = q(".hs-floor b");
    const accumKeys = qa(".hs-accum b[data-kw]");
    const floorCount = q("[data-floor-count]"), meta = q(".h-sentence-meta"), metaPct = q("[data-meta-pct]");
    const phraseLetters = phrases.map(el => [...el.querySelectorAll<HTMLElement>(".hs-letter")]);
    const phraseKeys = phrases.map(el => el.querySelector<HTMLElement>("[data-key]"));
    const bigPairs = bigobjs.map(el => [...el.querySelectorAll<HTMLElement>(".hs-bigobj")]);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* cached geometry — measured on resize only, never in the scroll loop */
    let top = 0, range = 1, vh = innerHeight;
    const measure = () => { const r = sec.getBoundingClientRect();
      top = r.top + scrollY; vh = innerHeight; range = Math.max(1, r.height - vh); };
    measure();

    const coverState = new Array(covers.length).fill(-1);
    /* write cache: ~50 style writes/frame against a 7k-line stylesheet is
       the style-recalc cost; settled values must not be rewritten */
    const written = new WeakMap<HTMLElement, Record<string, string>>();
    const setS = (el: HTMLElement, prop: string, value: string) => {
      let rec = written.get(el); if (!rec) { rec = {}; written.set(el, rec); }
      if (rec[prop] === value) return; rec[prop] = value;
      (el.style as unknown as Record<string, string>)[prop] = value;
    };
    const op = (v: number) => v.toFixed(3);
    let lastP = -1, lastActive = -1, raf = 0, near = false;

    const setCover = (i: number, t: number, cx: number, cy: number) => {
      /* only the cover actually wedging repaints its clip-path; settled
         covers (full / hidden) are written once and then left alone */
      const key = t <= 0 ? 0 : t >= 1 ? 2 : 1 + Math.round(t * 240) / 1000;
      if (coverState[i] === key) return; coverState[i] = key;
      covers[i].style.visibility = t <= 0 ? "hidden" : "visible";
      covers[i].style.clipPath = wedge(t, cx, cy);
    };

    const update = () => {
      raf = 0;
      const p = clamp01((scrollY - top) / range);
      const e = ease(clamp01((vh - (top - scrollY)) / Math.max(1, vh)));
      if (Math.abs(p - lastP) < .00035 && Math.abs(e - (update as { e?: number }).e!) < .002) return;
      (update as { e?: number }).e = e; lastP = p;
      const shrink = ease(seg(p, .04, .11));
      const burstT = ease(seg(p, .11, .20));
      const noText = seg(p, .198, .206) * (1 - seg(p, .21, .22)) * .12; /* shortened, shallow dim — copy stays readable through the burst */
      const finalT = ease(seg(p, .925, .965));
      const active = Math.min(PHRASES.length - 1, Math.max(0, Math.floor((p - CLAUSE_START) / CLAUSE_LEN)));
      const onLight = p >= CLAUSE_START && finalT < .5 && (active === 0 || active === 2 || active === 4);
      const chrome = onLight ? "rgba(36,20,8,.72)" : "rgba(242,232,213,.55)";
      const clauseT = (i: number) => (p - (CLAUSE_START + CLAUSE_LEN * i)) / CLAUSE_LEN;
      const settled = (i: number) => ease(seg(clauseT(i), .7, .9));

      const burstOn = burstT > 0 && p < CLAUSE_START + CLAUSE_LEN * .3;
      setS(burst, "visibility", burstOn ? "visible" : "hidden");
      if (burstOn) setS(burst, "transform",
        `translate(-50%,-50%) rotate(${(shrink * 40 + burstT * 130).toFixed(1)}deg) scale(${(.035 + shrink * .05 + burstT * 1.25).toFixed(3)})`);

      PHRASES.forEach((_, i) => setCover(i,
        i === 0 ? ease(seg(p, .13, .215)) : ease(seg(clauseT(i), 0, .3)),
        i === 0 ? 30 : i % 2 ? 82 : 18, i === 0 ? 20 : i % 2 ? 78 : 22));
      setCover(PHRASES.length, ease(seg(p, .915, .95)), 50, 50);

      setS(kicker, "color", chrome); setS(kicker, "opacity", op(1 - noText));
      setS(accum, "opacity", op(1 - finalT));
      setS(accum, "color", onLight ? "#241a10" : "#f2e8d5");
      accumKeys.forEach(b => { setS(b, "color", onLight ? "#b3401e" : "#e8a33d"); });
      setS(accumSpans[0], "opacity", op(settled(0) * .9));
      PHRASES.forEach((_, i) => setS(accumSpans[i + 1], "opacity",
        op(settled(i) * (i === active ? .95 : .5))));

      const ghostOn = active > 0 && p >= CLAUSE_START && finalT < .5;
      setS(ghost, "visibility", ghostOn ? "visible" : "hidden");
      if (ghostOn) {
        if (active !== lastActive) {
          ghost.textContent = PHRASES[active - 1].t;
          setS(ghost, "fontSize", PHRASES[active - 1].t.length > 18
            ? "clamp(2.4rem,9vw,9.5rem)" : "clamp(2.8rem,11vw,11.5rem)");
          setS(ghost, "color", PHRASES[active].ink);
        }
        setS(ghost, "opacity", op(.09 * (1 - ease(seg(clauseT(active), .55, .85)))));
      }

      setS(ibuild, "opacity", op(Math.max(.88 * (1 - seg(p, .205, .235)), (1 - seg(burstT, .55, .95))) * (1 - noText)));
      setS(ibuild, "transform",
        `translate(calc(-50% + ${(-shrink * 33).toFixed(1)}vw), calc(-50% + ${((1 - e) * 74 - shrink * 33).toFixed(1)}vh)) scale(${(1 - shrink * .58).toFixed(3)})`);
      setS(objCode, "opacity", op((1 - seg(burstT, .4, .9)) * (1 - noText)));
      setS(objCode, "transform",
        `translate(${(shrink * 16).toFixed(1)}vw, ${((1 - e) * 48 - shrink * 12).toFixed(1)}vh) rotate(${(-8 + shrink * 26).toFixed(1)}deg)`);
      setS(objCrt, "opacity", op((1 - seg(burstT, .35, .85)) * (1 - noText)));
      setS(objCrt, "transform",
        `translate(${(-shrink * 3).toFixed(1)}vw, ${((1 - e) * 54 + shrink * 6).toFixed(1)}vh) rotate(${(-3 - shrink * 6).toFixed(1)}deg)`);

      PHRASES.forEach((ph, i) => {
        const t = clauseT(i), el = phrases[i];
        const show = t >= 0 && t <= 1.02;
        setS(el, "visibility", show ? "visible" : "hidden");
        const objs = bigobjs[i], ot = t;
        const oShow = ot >= -.02 && ot <= 1;
        setS(objs, "visibility", oShow ? "visible" : "hidden");
        if (oShow) {
          const pop = ease(seg(ot, i === 0 ? .05 : .25, i === 0 ? .4 : .58));
          const out = ease(seg(ot, .72, .9));
          const k = pop * (1 - out) * (1 - finalT);
          bigPairs[i].forEach((o, j) => { setS(o, "opacity", op(k));
            setS(o, "transform", `translate(${((1 - pop) * (j === 0 ? -34 : 34)).toFixed(1)}vw, ${((1 - pop) * 26 + out * -10).toFixed(1)}vh) rotate(${((1 - pop) * (j ? 34 : -34) + out * 18).toFixed(0)}deg) scale(${(.3 + k * .85).toFixed(2)})`); });
        }
        if (!show) return;
        const enter = ease(seg(t, i === 0 ? 0 : .22, i === 0 ? .42 : .58));
        const holdK = ease(seg(t, .58, .7));
        const settle = ease(seg(t, .7, .9));
        setS(el, "opacity", op((1 - settle) * (1 - finalT)));
        setS(el, "transform",
          `translate(-50%, calc(-46% + ${(-settle * 36).toFixed(1)}vh)) scale(${(1 - settle * .8).toFixed(3)})`);
        const keyEl = phraseKeys[i];
        if (keyEl) setS(keyEl, "transform", `scale(${(1 + holdK * .22).toFixed(3)})`);
        const total = ph.t.replace(/ /g, "").length;
        phraseLetters[i].forEach((L, idx) => {
          const lt = clamp01(enter * 1.6 - idx * .04);
          const diag = i === 0 ? (1 - lt) : 0;
          setS(L, "transform", i === 0
            ? `translateY(${((idx - total / 2) * diag * 4.2).toFixed(1)}vh) rotate(${(diag * -16).toFixed(1)}deg)`
            : `translateY(${((1 - lt) * 112).toFixed(1)}%) rotate(${((1 - lt) * -8).toFixed(1)}deg)`);
          setS(L, "opacity", op(lt));
        });
      });

      setS(lockup, "opacity", op(finalT));
      setS(lockup, "visibility", finalT > 0 ? "visible" : "hidden");
      setS(lockup, "transform", `translate(-50%,-50%) scale(${lerp(.92, 1, finalT)})`);
      setS(floor, "color", chrome);
      setS(floor, "opacity", op((p >= CLAUSE_START ? 1 : 0) * (1 - finalT)));
      setS(floorBar, "transform", `scaleX(${clamp01((p - CLAUSE_START) / (CLAUSE_LEN * PHRASES.length))})`);
      if (active !== lastActive) floorCount.textContent =
        `${String(Math.min(active + 1, PHRASES.length)).padStart(2, "0")} / 05 ✳`;
      setS(meta, "color", chrome); setS(meta, "opacity", op(1 - noText));
      const pct = `${String(Math.round(p * 100)).padStart(3, "0")}%`;
      if (metaPct.textContent !== pct) metaPct.textContent = pct;
      const end = p > .96;
      if (end !== atEndRef.current) { atEndRef.current = end; setAtEnd(end); }
      lastActive = active;
    };
    const onScroll = () => { if (near && !raf) raf = requestAnimationFrame(update); };
    const onResize = () => { measure(); lastP = -1; onScroll(); };
    update();
    if (reduced) return;
    const io = new IntersectionObserver(es => es.forEach(en => {
      near = en.isIntersecting; if (near) { measure(); lastP = -1; onScroll(); }
    }), { rootMargin: "120% 0px" });
    io.observe(sec);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    const ro = new ResizeObserver(() => { measure(); });
    ro.observe(sec);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll); removeEventListener("resize", onResize); };
  }, []);

  return (
    <section className="h-sentence" id="h-next" ref={secRef}
      aria-label="I build products that work in the real world — database to interface, motion included, nothing decorative without a job.">
      <div className="h-sentence-pin">
        <div className="hs-burst" aria-hidden />
        {PHRASES.map((ph, i) => (
          <div key={i} className="hs-cover" aria-hidden style={{ background: ph.cover, visibility: "hidden" }} />
        ))}
        <div className="hs-cover" aria-hidden style={{ background: "#14100c", visibility: "hidden" }} />
        <p className="hs-kicker">WORLD 02 · THE SENTENCE</p>
        <div className="hs-accum" aria-hidden>
          <span>I build{" "}</span>
          {PHRASES.map((ph, i) => (
            <span key={i}>
              {ph.t.toLowerCase().split(" ").map((w, wi, arr) => (
                <span key={wi}><b {...(w === ph.key.toLowerCase() ? { "data-kw": "" } : {})}>{w}</b>{wi < arr.length - 1 ? " " : ""}</span>
              ))}{" "}
            </span>
          ))}
        </div>
        <div className="hs-ghostprev" aria-hidden />
        <div className="hs-ibuild" aria-hidden>I BUILD</div>
        <span className="hs-obj hs-obj-code" aria-hidden>&lt;/&gt;</span>
        <span className="hs-obj hs-obj-crt" aria-hidden><b>&gt;_</b><i /><i /><i /></span>
        {PHRASES.map((ph, i) => (
          <div key={i} className="hs-phrase" aria-hidden style={{
            color: ph.ink,
            fontSize: ph.t.length > 24 ? "clamp(2rem,7.6vw,8rem)" : ph.t.length > 15 ? "clamp(2.4rem,9.6vw,10rem)" : "clamp(2.8rem,12.4vw,13rem)" }}>
            {ph.t.split(" ").map((word, wi) => {
              const isKey = word === ph.key;
              return <span key={wi} className="hs-word" {...(isKey ? { "data-key": "" } : {})}
                style={isKey ? { color: ph.accent, display: "inline-block" } : undefined}>
                {word.split("").map((c, ci) => (
                  <span key={ci} className={i === 0 ? "hs-diag" : "hs-mask"}>
                    <span className="hs-letter">{c}</span>
                  </span>
                ))}
              </span>;
            })}
          </div>
        ))}
        {PHRASES.map((_, i) => (
          <div key={i} className="hs-bigobjs" aria-hidden>
            {CLAUSE_OBJECTS[i].map((o, j) => (
              <span key={j} className={`hs-bigobj ${j === 0 ? "pair-l" : "pair-r"} ${i % 2 ? "flip" : ""}`}>{o}</span>
            ))}
          </div>
        ))}
        <div className="hs-lockup" aria-hidden>
          <span>I build <b>products</b> that <b>work</b> <i>✳</i></span>
          <span>in the <b>real</b> world — <i>↗</i></span>
          <span><b>database</b> → <b>interface</b>, <i>●</i></span>
          <span><b>motion</b> included, <i>✳</i></span>
          <span>nothing decorative without a <b>job</b>.</span>
        </div>
        <div className="hs-floor" aria-hidden>
          <span>02</span><i><b /></i><span data-floor-count>01 / 05 ✳</span>
        </div>
        <p className="h-sentence-meta">
          <span data-meta-pct>000%</span>
          {atEnd
            ? <button style={{ color: "inherit" }} onClick={() => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>↑ back to the name</button>
            : <button style={{ color: "inherit" }} onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>about ↓</button>}
        </p>
      </div>
    </section>
  );
}
