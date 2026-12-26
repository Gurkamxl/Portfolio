"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const TIPS = [
  "Hello. I'm the house cat — I keep an eye on this place.",
  "Try the terminal sometime. Type `help` and see what happens.",
  "The gym system is the flagship project. It's live, go look.",
  "Press the music toggle up top if you like quiet rooms.",
  "New worlds are being built behind that nav. Patience.",
];

export function CatSvg({ blink }: { blink: boolean }) {
  return (
    <svg viewBox="0 0 72 64" className="h-full w-full" role="img" aria-label="Cat companion">
      {/* tail */}
      <path className="cat-tail" d="M18 52 Q4 50 6 34" fill="none" stroke="#e8a33d" strokeWidth="3.4" strokeLinecap="round" />
      {/* body, sitting */}
      <path d="M24 58 Q20 40 30 32 L46 32 Q56 40 52 58 Z" fill="#101a2e" stroke="#f3ead8" strokeWidth="2" strokeLinejoin="round" />
      {/* head */}
      <g className="cat-bob">
        <path className="cat-ear" d="M27 24 L25 11 L36 18" fill="#101a2e" stroke="#f3ead8" strokeWidth="2" strokeLinejoin="round" />
        <path d="M49 24 L51 11 L40 18" fill="#101a2e" stroke="#f3ead8" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="38" cy="27" r="13.5" fill="#101a2e" stroke="#f3ead8" strokeWidth="2" />
        {blink ? (
          <>
            <path d="M29 27 h5 M42 27 h5" stroke="#f3ead8" strokeWidth="2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="31.5" cy="27" r="1.9" fill="#e8a33d" />
            <circle cx="44.5" cy="27" r="1.9" fill="#e8a33d" />
          </>
        )}
        <path d="M36 32 Q38 34 40 32" fill="none" stroke="#f3ead8" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M22 30 h6 M48 30 h6" stroke="#9aa7b8" strokeWidth="1.1" strokeLinecap="round" />
      </g>
      {/* front paws */}
      <path d="M32 58 v-6 M44 58 v-6" stroke="#f3ead8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function CatCompanion() {
  const [tip, setTip] = useState(0);
  const [open, setOpen] = useState(true);
  const [gone, setGone] = useState(false);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 160);
    }, 3800);
    return () => clearInterval(id);
  }, []);

  if (gone) {
    return (
      <button
        onClick={() => { setGone(false); setOpen(true); }}
        aria-label="Bring the cat back"
        className="fixed bottom-5 right-5 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 bg-navy2 text-amber transition hover:border-amber"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
          <circle cx="7" cy="8" r="2.2" /><circle cx="12" cy="6" r="2.2" /><circle cx="17" cy="8" r="2.2" />
          <path d="M12 11c3 0 5.5 2.4 5.5 5 0 1.8-1.4 3-3.2 3-1 0-1.4-.4-2.3-.4s-1.3.4-2.3.4C7.9 19 6.5 17.8 6.5 16c0-2.6 2.5-5 5.5-5Z" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-end gap-2 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative mb-10 max-w-[185px] sm:max-w-[220px] rounded-xl rounded-br-sm border border-cream/20 bg-[#101a2e] px-3.5 py-2.5 text-[13px] leading-snug text-cream shadow-[0_12px_32px_rgba(0,0,0,.45)]"
          >
            {TIPS[tip]}
            <button
              onClick={() => setOpen(false)}
              aria-label="Hide the cat's message"
              className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border border-cream/25 bg-navy text-[10px] text-muted hover:text-cream"
            >×</button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex flex-col items-center gap-1">
        <button
          onClick={() => { setTip((t) => (t + 1) % TIPS.length); setOpen(true); }}
          aria-label="Ask the cat for a tip"
          className="h-[68px] w-[76px] transition-transform duration-300 hover:-translate-y-1 sm:h-[80px] sm:w-[90px]"
        >
          <CatSvg blink={blink} />
        </button>
        <button onClick={() => setGone(true)} className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted/70 hover:text-cream">
          dismiss
        </button>
      </div>
    </div>
  );
}
