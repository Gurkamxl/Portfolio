"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls, useScroll, useSpring, useTransform } from "framer-motion";

type Zone = "hero" | "about" | "stack" | "credentials";

const TIPS: Record<Zone, string[]> = {
  hero: [
    "Hello. I'm the house cat — I keep an eye on this place.",
    "Welcome to the house. Scroll to walk in, or click a lit window.",
    "Move your pointer slowly. The night air ripples like water here.",
    "Try the terminal sometime. Type `help`. First rule of the Study: we do talk about the Study.",
    "The gym system is live. May the Force — and good uptime — be with it.",
  ],
  about: [
    "The Library. Slower here. I approve. Mind the key on the shelf.",
    "That's his monogram. Very official. I sat for it.",
    "One flagship platform, live in production. I checked.",
    "Available for work, apparently. The dot says so.",
    "Houston, we have a portfolio. No problems, though.",
    "To infinity — and the next room.",
  ],
  stack: [
    "Tap a stack category — he explains himself, briefly.",
    "Rust is for when he wants the machine to be honest.",
    "No percentages. I insisted. Cats hate fake numbers.",
    "With great stack comes great responsibility.",
  ],
  credentials: [
    "Three certifications, zero inflated claims. Rare, I know.",
    "Library ends here. Gym Room and Arcade are being built.",
    "You scrolled the whole way. Treats are in order.",
  ],
};

export function CatSvg({ blink, dark = false }: { blink: boolean; dark?: boolean }) {
  const body = dark ? "#33291d" : "#f2ead9";
  const line = dark ? "#e8dcc0" : "#23201b";
  const accent = "#c25e2e";
  const whisker = dark ? "#e8a33d" : "#6b7245";
  return (
    <svg viewBox="0 0 72 64" className="h-full w-full" role="img" aria-label="Cat companion">
      <path className="cat-tail" d="M18 52 Q4 50 6 34" fill="none" stroke={accent} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M24 58 Q20 40 30 32 L46 32 Q56 40 52 58 Z" fill={body} stroke={line} strokeWidth="2" strokeLinejoin="round" />
      <g className="cat-bob">
        <path className="cat-ear" d="M27 24 L25 11 L36 18" fill={body} stroke={line} strokeWidth="2" strokeLinejoin="round" />
        <path d="M49 24 L51 11 L40 18" fill={body} stroke={line} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="38" cy="27" r="13.5" fill={body} stroke={line} strokeWidth="2" />
        {blink ? (
          <path d="M29 27 h5 M42 27 h5" stroke={line} strokeWidth="2" strokeLinecap="round" />
        ) : (
          <>
            <circle cx="31.5" cy="27" r="1.9" fill={accent} />
            <circle cx="44.5" cy="27" r="1.9" fill={accent} />
          </>
        )}
        <path d="M36 32 Q38 34 40 32" fill="none" stroke={line} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M22 30 h6 M48 30 h6" stroke={whisker} strokeWidth="1.1" strokeLinecap="round" />
      </g>
      <path d="M32 58 v-6 M44 58 v-6" stroke={line} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function CatCompanion() {
  const [zone, setZone] = useState<Zone>("hero");
  const [tip, setTip] = useState(0);
  const [open, setOpen] = useState(true);
  const [gone, setGone] = useState(false);
  const [blink, setBlink] = useState(false);
  const [small, setSmall] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [override, setOverride] = useState<string | null>(null);
  const [paws, setPaws] = useState<{ id: number; x: number; y: number; flip: boolean }[]>([]);
  const zoneRef = useRef<Zone>("hero");
  const controls = useAnimationControls();
  const lastActive = useRef(Date.now());
  const pawId = useRef(0);
  const lastPawY = useRef(0);

  /* the cat travels on scroll: slides left through the hero pin,
     walks back across the paper sections, tilts as it goes */
  const { scrollYProgress } = useScroll();
  const travel = useSpring(scrollYProgress, { stiffness: 60, damping: 20, mass: 0.5 });
  const amp = small ? 40 : 130;
  const catX = useTransform(travel, [0, 0.22, 0.45, 0.7, 1], [0, -amp, -amp * 0.35, -amp * 0.8, 0]);
  const catRotate = useTransform(travel, [0, 0.22, 0.45, 0.7, 1], [0, -7, 4, -5, 0]);
  const catY = useTransform(travel, [0, 0.11, 0.22, 0.34, 0.45, 0.58, 0.7, 0.85, 1],
    [0, -14, 0, -12, 0, -12, 0, -10, 0]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const apply = () => setSmall(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  /* zone detection: bubble text follows the section on screen */
  useEffect(() => {
    const detect = () => {
      const mid = window.innerHeight * 0.55;
      let z: Zone = "hero";
      for (const id of ["credentials", "stack", "about"] as const) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < mid) { z = id; break; }
      }
      if (z !== zoneRef.current) {
        zoneRef.current = z;
        setZone(z);
        setTip(0);
        if (window.innerWidth >= 640) setOpen(true);
        else if (z !== "hero") setOpen(false);
      }
    };
    detect();
    window.addEventListener("scroll", detect, { passive: true });
    return () => window.removeEventListener("scroll", detect);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 160);
    }, 3800);
    return () => clearInterval(id);
  }, []);

  /* idle sleep + paw-print trail while scrolling */
  useEffect(() => {
    const wake = () => { lastActive.current = Date.now(); setAsleep(false); };
    const onScroll = () => {
      wake();
      const y = window.scrollY;
      if (Math.abs(y - lastPawY.current) > 340 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        lastPawY.current = y;
        const id = ++pawId.current;
        const paw = {
          id,
          x: window.innerWidth - 90 - Math.random() * 130,
          y: window.innerHeight - 70 - Math.random() * 90,
          flip: id % 2 === 0,
        };
        setPaws((prev) => [...prev.slice(-7), paw]);
        setTimeout(() => setPaws((prev) => prev.filter((p) => p.id !== id)), 2600);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", wake, { passive: true });
    const id = setInterval(() => {
      if (Date.now() - lastActive.current > 26000) setAsleep(true);
    }, 3000);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", wake);
      clearInterval(id);
    };
  }, []);

  const tips = TIPS[zone];

  /* easter eggs elsewhere on the site can make the cat speak */
  useEffect(() => {
    const onCat = (e: Event) => {
      const msg = (e as CustomEvent<{ message?: string }>).detail?.message;
      if (!msg) return;
      setGone(false);
      setAsleep(false);
      setOverride(msg);
      setOpen(true);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        controls.start({ y: [0, -26, 0], rotate: [0, -8, 6, 0], transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } });
      }
    };
    window.addEventListener("gs-cat", onCat);
    return () => window.removeEventListener("gs-cat", onCat);
  }, [controls]);

  if (gone) {
    return (
      <button
        onClick={() => { setGone(false); setOpen(true); }}
        aria-label="Bring the cat back"
        className={`fixed bottom-16 right-5 z-40 flex h-10 w-10 items-center justify-center rounded-full border transition ${zone === "hero" ? "border-[#f2ead9]/35 bg-[#171410] text-[#e8a33d] hover:border-[#e8a33d]" : "border-ink/30 bg-paper text-rust hover:border-rust"}`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
          <circle cx="7" cy="8" r="2.2" /><circle cx="12" cy="6" r="2.2" /><circle cx="17" cy="8" r="2.2" />
          <path d="M12 11c3 0 5.5 2.4 5.5 5 0 1.8-1.4 3-3.2 3-1 0-1.4-.4-2.3-.4s-1.3.4-2.3.4C7.9 19 6.5 17.8 6.5 16c0-2.6 2.5-5 5.5-5Z" />
        </svg>
      </button>
    );
  }

  return (
    <>
      {paws.map((p) => (
        <span key={p.id} aria-hidden className="paw-print pointer-events-none fixed z-30 text-rust/50"
          style={{ left: p.x, top: p.y, transform: p.flip ? "scaleX(-1) rotate(18deg)" : "rotate(-18deg)" }}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
            <circle cx="7" cy="8" r="2.2" /><circle cx="12" cy="6" r="2.2" /><circle cx="17" cy="8" r="2.2" />
            <path d="M12 11c3 0 5.5 2.4 5.5 5 0 1.8-1.4 3-3.2 3-1 0-1.4-.4-2.3-.4s-1.3.4-2.3.4C7.9 19 6.5 17.8 6.5 16c0-2.6 2.5-5 5.5-5Z" />
          </svg>
        </span>
      ))}
    <motion.div style={{ x: catX, y: catY, rotate: catRotate }}
      className="fixed bottom-20 right-4 z-40 flex items-end gap-2 sm:bottom-16 sm:right-6">
      <AnimatePresence mode="wait">
        {open && (
          <motion.div
            key={`${zone}-${tip}-${override ?? ""}`}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative mb-10 hidden max-w-[170px] min-[640px]:block rounded-xl rounded-br-sm border border-ink/25 bg-paper px-3 py-2 text-xs leading-snug text-ink shadow-[0_12px_32px_rgba(35,32,27,.25)] sm:max-w-[195px]"
          >
            {asleep ? "z z z … wake me up before you go-go. Scroll." : override ?? tips[tip % tips.length]}
            <button
              onClick={() => setOpen(false)}
              aria-label="Hide the cat's message"
              className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border border-ink/30 bg-paper text-[10px] text-ink/60 hover:text-ink"
            >×</button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex flex-col items-center gap-1">
        <motion.button
          animate={controls}
          onClick={() => {
            setAsleep(false);
            lastActive.current = Date.now();
            const n = clicks + 1;
            setClicks(n);
            if (n === 5) setOverride("Five clicks. You really like cats, huh.");
            else if (n === 10) setOverride("Ten. At this point we are colleagues.");
            else if (n === 20) setOverride("Twenty clicks. Fine — you are hired as cat staff.");
            else { setOverride(null); setTip((t) => (t + 1) % tips.length); }
            setOpen(true);
            if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
              controls.start({
                y: [0, -26, 0],
                rotate: [0, -8, 6, 0],
                transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
              });
            }
          }}
          aria-label="Ask the cat for a tip"
          data-cursor-label="Meow"
          className="h-[48px] w-[54px] sm:h-[64px] sm:w-[72px]"
        >
          <CatSvg blink={blink || asleep} dark={zone === "hero"} />
        </motion.button>
        <button onClick={() => setGone(true)} className={`rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] transition ${zone === "hero" ? "border border-[#f2ead9]/25 bg-[#171410]/85 text-[#f2ead9]/70 hover:border-[#e8a33d] hover:text-[#e8a33d]" : "border border-ink/20 bg-paper/90 text-ink/55 hover:text-ink"}`}>
          dismiss
        </button>
      </div>
    </motion.div>
    </>
  );
}
