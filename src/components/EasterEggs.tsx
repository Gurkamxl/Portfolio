"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/* Site-wide easter eggs: konami paw rain, typed words (meow / hire),
   GS logo x5 spin, machine-core burst toast, footer wordmark secret.
   The backtick terminal toggle is wired from Experience. */

const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];

function Paw({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <circle cx="7" cy="8" r="2.2" /><circle cx="12" cy="6" r="2.2" /><circle cx="17" cy="8" r="2.2" />
      <path d="M12 11c3 0 5.5 2.4 5.5 5 0 1.8-1.4 3-3.2 3-1 0-1.4-.4-2.3-.4s-1.3.4-2.3.4C7.9 19 6.5 17.8 6.5 16c0-2.6 2.5-5 5.5-5Z" />
    </svg>
  );
}

export default function EasterEggs({ terminalOpen }: { terminalOpen: boolean }) {
  const [toast, setToast] = useState<string | null>(null);
  const [rain, setRain] = useState<{ id: number; left: number; delay: number; size: number; drift: number }[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const konamiIdx = useRef(0);
  const wordBuf = useRef("");
  const logoClicks = useRef<{ n: number; at: number }>({ n: 0, at: 0 });
  const wordmarkClicks = useRef(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4200);
  }, []);

  const pawRain = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showToast("Konami code accepted. The cat bows to you.");
      return;
    }
    const drops = Array.from({ length: 42 }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 100,
      delay: Math.random() * 1.4,
      size: 16 + Math.random() * 26,
      drift: (Math.random() - 0.5) * 90,
    }));
    setRain(drops);
    setTimeout(() => setRain([]), 4600);
  }, [showToast]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        terminalOpen ||
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (typing) return;

      /* konami */
      const key = e.key.toLowerCase();
      if (key === KONAMI[konamiIdx.current]) {
        konamiIdx.current += 1;
        if (konamiIdx.current === KONAMI.length) {
          konamiIdx.current = 0;
          pawRain();
          showToast("↑↑↓↓←→←→BA — paw rain unlocked. The cat approves.");
          window.dispatchEvent(new CustomEvent("gs-cat", { detail: { message: "Konami! You know the old ways." } }));
        }
      } else {
        konamiIdx.current = key === KONAMI[0] ? 1 : 0;
      }

      /* typed words */
      if (/^[a-z]$/i.test(e.key)) {
        wordBuf.current = (wordBuf.current + key).slice(-8);
        if (wordBuf.current.endsWith("meow")) {
          wordBuf.current = "";
          showToast("meow received. The house cat has been notified.");
          window.dispatchEvent(new CustomEvent("gs-cat", { detail: { message: "You typed meow. I heard that." } }));
        } else if (wordBuf.current.endsWith("hire")) {
          wordBuf.current = "";
          showToast("hire — excellent instinct. GitHub: github.com/Gurkamxl");
          window.dispatchEvent(new CustomEvent("gs-cat", { detail: { message: "Hire him. I need treats and he needs clients." } }));
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [terminalOpen, pawRain, showToast]);

  /* logo x5 + footer wordmark secret (delegated clicks) */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      const logo = el.closest("[data-egg-logo]") as HTMLElement | null;
      if (logo) {
        const now = Date.now();
        logoClicks.current = now - logoClicks.current.at > 2600
          ? { n: 1, at: now }
          : { n: logoClicks.current.n + 1, at: now };
        if (logoClicks.current.n >= 5) {
          logoClicks.current = { n: 0, at: 0 };
          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            logo.classList.remove("egg-spin");
            void logo.offsetWidth;
            logo.classList.add("egg-spin");
          }
          showToast("GS logo spun. Five clicks — you found a secret.");
        }
      }
      if (el.closest("[data-egg-wordmark]")) {
        wordmarkClicks.current += 1;
        if (wordmarkClicks.current >= 3) {
          wordmarkClicks.current = 0;
          pawRain();
          showToast("footer secret found — paw rain for the thorough.");
        }
      }
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [pawRain, showToast]);

  /* machine core triple-click burst */
  useEffect(() => {
    const onBurst = () => {
      showToast("core burst! The orbit machine likes being poked.");
      window.dispatchEvent(new CustomEvent("gs-cat", { detail: { message: "Careful. That machine is older than both of us." } }));
    };
    window.addEventListener("gs-core-burst", onBurst);
    return () => window.removeEventListener("gs-core-burst", onBurst);
  }, [showToast]);

  return (
    <>
      {rain.length > 0 && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
          {rain.map((d) => (
            <span key={d.id} className="paw-rain absolute top-0 text-rust/70"
              style={{
                left: `${d.left}%`,
                animationDelay: `${d.delay}s`,
                width: d.size, height: d.size,
                ["--drift" as string]: `${d.drift}px`,
              }}>
              <Paw className="h-full w-full" />
            </span>
          ))}
        </div>
      )}
      {toast && (
        <div role="status"
          className="fixed bottom-24 left-1/2 z-[95] -translate-x-1/2 border-2 border-ink bg-ink px-5 py-3 font-mono text-[13px] text-paper shadow-[0_16px_40px_rgba(35,32,27,.35)]">
          <span className="mr-2 text-amber" aria-hidden>✦</span>{toast}
        </div>
      )}
    </>
  );
}
