"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Manifesto, RollingText, ScrambleText, SplitFlap, Tilt } from "./effects";

const EASE = [0.22, 1, 0.36, 1] as const;

function SectionHead({ index, title, accent, note }: { index: string; title: string; accent: string; note: string }) {
  return (
    <div className="mb-12 sm:mb-16">
      <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.3em] text-rust">
        <ScrambleText text={index} />
        <motion.span aria-hidden className="h-px flex-1 origin-left bg-ink/25"
          initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: EASE }} />
        <ScrambleText text={note} className="text-ink/50" />
      </div>
      <motion.h2 className="mt-6 overflow-hidden text-5xl font-black uppercase leading-[0.95] tracking-tight text-ink sm:text-7xl"
        initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
        <motion.span className="block"
          variants={{ hidden: { y: "110%" }, show: { y: 0, transition: { duration: 0.85, ease: EASE } } }}>
          {title}{" "}
          <span className="font-serif font-normal normal-case italic tracking-normal text-rust">{accent}</span>
        </motion.span>
      </motion.h2>
    </div>
  );
}

const FACTS: [string, string][] = [
  ["Degree", "B.E. CSE — Cloud Computing, 2026"],
  ["Base", "India · working remotely, worldwide"],
  ["Flagship", "Gym management platform — live"],
  ["Status", "Available for work & freelance"],
];

const STATS = [
  { big: "2026", small: "B.E. CSE, cloud specialisation", tilt: "-rotate-2" },
  { big: "01", small: "flagship platform, live in production", tilt: "rotate-1" },
  { big: "03", small: "certifications — Oracle, Google, HackerRank", tilt: "-rotate-1" },
];

function About() {
  const [spins, setSpins] = useState(0);
  const [fact, setFact] = useState(-1);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const artY = useTransform(scrollYProgress, [0, 1], [26, -26]);
  const frameY = useTransform(scrollYProgress, [0, 1], [-14, 14]);
  const figRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-2.5, 0, 2]);
  const storyX = useTransform(scrollYProgress, [0, 1], [36, -12]);

  return (
    <section id="about" data-room="library" aria-label="About Gurkamalpreet Singh"
      className="relative scroll-mt-20 px-4 pb-24 pt-8 sm:px-8 sm:pb-32 sm:pt-10">
      <div className="mx-auto max-w-6xl">
        <SectionHead index="02" title="Library" accent="about the engineer" note="room 02 — library" />
        <div className="mb-8 flex flex-wrap items-end gap-1.5" aria-label="Library book spines">
          {[["May the Force…", "#6b7245"], ["I'll be back", "#c25e2e"], ["Just keep swimming", "#83a598"], ["Believe in you", "#e8a33d"], ["No place like home", "#d3869b"], ["Stay on target", "#23201b"]].map(([t, col], i) => (
            <button key={t} type="button" title={t}
              onClick={() => window.dispatchEvent(new CustomEvent("gs-cat", { detail: { message: `“${t}” — good taste. The cat shelved that one.` } }))}
              className="flex w-9 items-center justify-center rounded-t-sm px-1 py-3 font-mono text-[9px] uppercase tracking-[0.14em] text-paper transition hover:-translate-y-2"
              style={{ background: col, height: `${104 + (i % 3) * 18}px`, writingMode: "vertical-rl" }}>{t}</button>
          ))}
          <span className="ml-3 pb-1 font-mono text-[10px] uppercase tracking-[0.24em] text-ink/50">the cat's shelf — click a spine</span>
        </div>
        <button type="button" aria-label="A small key piece on the library shelf — collect it"
          onClick={(e) => { window.dispatchEvent(new CustomEvent("gs-key", { detail: { room: "library" } })); (e.currentTarget as HTMLButtonElement).style.display = "none"; }}
          className="mb-10 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-rust transition hover:scale-105">
          <span className="inline-block rotate-45 text-lg" aria-hidden>⚿</span> something glints on the shelf
        </button>
        <div ref={ref} className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* monogram artwork */}
          <motion.figure style={{ rotate: figRotate }} className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:mx-0"
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.9, ease: EASE }}>
            <motion.div aria-hidden style={{ y: frameY }}
              className="absolute -inset-0 translate-x-4 translate-y-4 border-2 border-rust/70" />
            <motion.div animate={{ rotateY: spins * 360 }} transition={{ duration: 0.9, ease: EASE }}
              style={{ transformPerspective: 1000 }}>
            <Tilt max={6} shadow={false} onClick={() => setSpins((n) => n + 1)} label="GS monogram artwork — click to spin it"
              className="relative aspect-[4/5] overflow-hidden border-2 border-ink bg-paper2">
              {/* corner index marks */}
              <span aria-hidden className="absolute left-3 top-2.5 font-mono text-xs text-ink/50">+</span>
              <span aria-hidden className="absolute right-3 top-2.5 font-mono text-xs text-ink/50">+</span>
              <span aria-hidden className="absolute bottom-12 left-3 font-mono text-xs text-ink/50">+</span>
              <span aria-hidden className="absolute bottom-12 right-3 font-mono text-xs text-ink/50">+</span>
              {/* top strip */}
              <div aria-hidden className="absolute inset-x-0 top-0 flex items-baseline justify-between px-8 pt-6 font-mono text-[10px] uppercase tracking-[0.28em] text-ink/60">
                <span>GS—OS</span>
                <span className="text-rust">library</span>
              </div>
              {/* orbit rings */}
              <svg aria-hidden viewBox="0 0 400 400"
                className="absolute left-1/2 top-[46%] w-[118%] max-w-none -translate-x-1/2 -translate-y-1/2 motion-safe:animate-[spin_60s_linear_infinite]">
                <circle cx="200" cy="200" r="188" fill="none" stroke="#6b7245" strokeWidth="1.5" strokeDasharray="3 9" opacity="0.65" />
                <circle cx="200" cy="200" r="148" fill="none" stroke="#23201b" strokeWidth="1" opacity="0.3" />
                <ellipse cx="200" cy="200" rx="196" ry="72" fill="none" stroke="#c25e2e" strokeWidth="1.5" opacity="0.55" transform="rotate(-18 200 200)" />
                <circle cx="388" cy="200" r="5" fill="#c25e2e" />
                <circle cx="200" cy="52" r="3.5" fill="#e8a33d" />
              </svg>
              {/* monogram */}
              <motion.div aria-hidden style={{ y: artY }}
                className="absolute inset-0 flex items-center justify-center pb-10">
                <span className="text-[11rem] font-black leading-none tracking-tighter text-ink sm:text-[13rem]">G</span>
                <span className="-ml-10 mt-16 font-serif text-[9rem] italic leading-none text-rust sm:-ml-12 sm:text-[11rem]">S</span>
              </motion.div>
              {/* vertical label */}
              <span aria-hidden className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.34em] text-ink/55 [writing-mode:vertical-rl]">
                software engineer — india
              </span>
              {/* cat line-art */}
              <svg aria-hidden viewBox="0 0 120 96" className="absolute bottom-14 left-7 w-24 sm:w-28">
                <g fill="none" stroke="#23201b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M28 38 L24 14 L46 28" />
                  <path d="M92 38 L96 14 L74 28" />
                  <ellipse cx="60" cy="56" rx="38" ry="32" />
                  <path d="M96 78 Q116 74 112 54" />
                  <path d="M14 58 L34 60 M16 70 L34 66 M106 58 L86 60 M104 70 L86 66" strokeWidth="2" opacity="0.6" />
                </g>
                <circle cx="46" cy="54" r="3.4" fill="#23201b" />
                <circle cx="74" cy="54" r="3.4" fill="#23201b" />
                <path d="M56 66 Q60 69 64 66" fill="none" stroke="#c25e2e" strokeWidth="2.6" strokeLinecap="round" />
                <circle cx="60" cy="86" r="4" fill="#e8a33d" stroke="#23201b" strokeWidth="2" />
              </svg>
              {/* bottom strip */}
              <div aria-hidden className="absolute inset-x-0 bottom-0 flex items-baseline justify-between border-t border-ink/25 px-8 py-3.5 font-mono text-[10px] uppercase tracking-[0.28em] text-ink/65">
                <span>B.E. CSE · Cloud</span>
                <span className="text-olive">2026</span>
              </div>
            </Tilt>
            </motion.div>
            <figcaption className="mt-5 flex items-baseline justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.22em] text-ink/60">
              <span>Fig. 01 — Gurkamalpreet Singh, software engineer, India</span>
              <span className="shrink-0 text-rust">est. 2026 · tap to spin</span>
            </figcaption>
          </motion.figure>

          {/* story */}
          <motion.div style={{ x: storyX }} className="lg:col-span-7">
            <motion.p className="font-serif text-2xl italic leading-snug text-ink sm:text-[2rem]"
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.8, ease: EASE }}>
              “I like building the whole thing — database, backend, interface,
              and the small motions that make it feel alive.”
            </motion.p>
            <motion.div className="mt-8 space-y-5 text-base leading-relaxed text-ink/80 sm:text-lg"
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.8, delay: 0.12, ease: EASE }}>
              <p>
                I&apos;m <strong className="text-ink">Gurkamalpreet Singh</strong>, a software engineer
                from India with a B.E. in Computer Science, specialised in Cloud
                Computing (2026). My work sits where full-stack product building
                meets cloud systems — the unglamorous parts included: data models,
                permissions, deployments, and the last pixel of motion.
              </p>
              <p>
                My flagship is a <strong className="text-ink">gym management platform</strong> that&apos;s
                live today — member records, payments, a public website per gym,
                and an owner console, running as one system for many gyms. It&apos;s
                the proof I point to first: a real product, end to end, in production.
              </p>
              <p>
                Right now I&apos;m taking on freelance builds and engineering roles
                where shipping matters more than slideware. If it needs a backend,
                a database, and an interface people enjoy using — that&apos;s my corner.
              </p>
            </motion.div>

            <motion.div className="mt-10 border-t-2 border-ink"
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7, delay: 0.15 }}>
              {FACTS.map(([k, v], i) => (
                <button key={k} onClick={() => setFact(fact === i ? -1 : i)} aria-pressed={fact === i}
                  data-cursor-label="Open"
                  className={`fact-row flex w-full flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink/20 py-3.5 text-left transition-colors ${fact === i ? "bg-ink px-3" : ""}`}>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.25em] text-rust">{k}</dt>
                  <dd className={`text-right font-medium transition-colors ${fact === i ? "text-paper" : "text-ink"}`}>{v}</dd>
                </button>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* truthful stat cards, gently tilted until hovered */}
        <div className="mt-16 grid gap-5 sm:grid-cols-3">
          {STATS.map((s, i) => (
            <motion.div key={s.big}
              initial={{ opacity: 0, y: 70, rotate: i % 2 ? 7 : -7, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, rotate: [-2, 1, -1][i], scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, delay: i * 0.14, ease: EASE }}>
              <Tilt max={8} className="h-full border-2 border-ink bg-paper px-6 py-6">
                <p className="text-5xl font-black tracking-tight text-ink">
                  <SplitFlap value={s.big} />
                </p>
                <p className="mt-2 font-mono text-[11px] uppercase leading-relaxed tracking-[0.18em] text-ink/60">{s.small}</p>
                <p aria-hidden className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-rust/70">tap the number</p>
              </Tilt>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const STACK: { name: string; note: string; items: string[]; motion: string }[] = [
  {
    name: "Languages",
    note: "The ones I think in. TypeScript for products, Rust when I want the machine to be honest with me.",
    items: ["TypeScript", "JavaScript", "Rust", "Python", "SQL"],
    motion: "stack-slide",
  },
  {
    name: "Frontend",
    note: "Interfaces with intent — editorial type, real motion, and 3D only where it earns its place.",
    items: ["Next.js", "React", "Tailwind CSS", "Three.js", "GSAP", "Framer Motion"],
    motion: "stack-fill",
  },
  {
    name: "Backend & Cloud",
    note: "My degree specialisation, put to work: data, permissions, APIs, and deployments that stay up.",
    items: ["Node.js", "PostgreSQL", "Supabase", "REST APIs", "Cloud computing", "Vercel"],
    motion: "stack-dot",
  },
  {
    name: "Tools & Workflow",
    note: "A small, sharp kit. Version control, a terminal I live in, and deploys I can verify.",
    items: ["Git", "GitHub", "Linux shell", "npm", "Vercel deploys"],
    motion: "stack-spin",
  },
];

function Stack() {
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <section id="stack" data-room="library" aria-label="Skills and stack"
      className="relative scroll-mt-20 px-4 pb-24 pt-16 sm:px-8 sm:pb-32 sm:pt-20">
      <div className="mx-auto max-w-6xl">
        <SectionHead index="02" title="The" accent="stack" note="tools of the trade" />
        <p className="-mt-6 mb-12 max-w-xl text-ink/70">
          No percentages, no star ratings. These are the tools I actually ship
          with — pick a category and I&apos;ll tell you why it&apos;s here.
        </p>
        <div className="grid border-2 border-ink sm:grid-cols-2 xl:grid-cols-4">
          {STACK.map((cat, ci) => (
            <motion.div key={cat.name}
              initial={{ opacity: 0, y: 80, rotate: ci % 2 ? 2.5 : -2.5 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: "-70px" }}
              transition={{ duration: 0.85, delay: ci * 0.13, ease: EASE }}
              className={`border-ink ${ci > 0 ? "border-t-2 sm:border-t-0" : ""} ${ci % 2 === 1 ? "sm:border-l-2" : ""} ${ci > 1 ? "sm:border-t-2 xl:border-t-0" : ""} ${ci > 0 ? "xl:border-l-2" : ""}`}>
            <Tilt max={5} shadow={false} onClick={() => setActive(ci)} label={`${cat.name} — show why it is here`}
              className={`h-full p-6 transition-colors duration-300 sm:p-7 ${active === ci ? "bg-paper2" : "bg-paper"}`}>
              <button onClick={() => setActive(ci)} aria-pressed={active === ci}
                className="flex w-full items-baseline justify-between text-left">
                <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-rust">
                  {String(ci + 1).padStart(2, "0")}
                </span>
                <span aria-hidden className={`font-mono text-sm transition-transform duration-300 ${active === ci ? "rotate-45 text-rust" : "text-ink/40"}`}>+</span>
              </button>
              <h3 className="mt-3 text-xl font-black uppercase tracking-tight text-ink">{cat.name}</h3>
              <ul className="mt-5 space-y-1">
                {cat.items.map((item, ii) => (
                  <motion.li key={item}
                    initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5, delay: ii * 0.06, ease: EASE }}>
                    <button onClick={(e) => { e.stopPropagation(); setActive(ci); setPicked(item); }}
                      aria-pressed={picked === item}
                      className={`stack-item ${cat.motion} flex w-full items-center gap-2.5 px-2 py-1.5 text-left font-medium text-ink/85`}>
                      <span aria-hidden className="stack-mark font-mono text-[10px] text-olive">
                        {String(ii + 1).padStart(2, "0")}
                      </span>
                      <span className={`stack-label ${picked === item ? "font-bold text-rust" : ""}`}>{item}{picked === item ? " ●" : ""}</span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </Tilt>
            </motion.div>
          ))}
        </div>
        <motion.p key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-l-4 border-rust bg-paper2 px-5 py-4 text-ink/85">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-rust">{STACK[active].name}</span>
          <span className="font-serif text-lg italic">
            {picked && STACK[active].items.includes(picked) ? `${picked} — ` : ""}{STACK[active].note}
          </span>
        </motion.p>
      </div>
    </section>
  );
}

const CREDS = [
  { issuer: "Oracle", detail: "Cloud & database certification" },
  { issuer: "Google", detail: "Professional certification" },
  { issuer: "HackerRank", detail: "Skills certification" },
];

function Credentials() {
  const [open, setOpen] = useState(-1);
  return (
    <section id="credentials" data-room="library" aria-label="Certifications"
      className="relative scroll-mt-20 px-4 pb-24 pt-16 sm:px-8 sm:pb-32 sm:pt-20">
      <div className="mx-auto max-w-6xl">
        <SectionHead index="03" title="Creden" accent="tials" note="paper trail" />
        <div className="border-t-2 border-ink">
          {CREDS.map((c, i) => (
            <motion.div key={c.issuer}
              initial={{ opacity: 0, x: i % 2 ? 90 : -90 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.85, delay: i * 0.12, ease: EASE }}
              role="button" tabIndex={0} aria-expanded={open === i}
              aria-label={`${c.issuer} certification — click for details`}
              data-cursor-label="Flip"
              onClick={() => setOpen(open === i ? -1 : i)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(open === i ? -1 : i); } }}
              className="cred-row group relative flex cursor-pointer flex-wrap items-center gap-x-8 gap-y-2 overflow-hidden border-b-2 border-ink px-2 py-7 sm:px-4">
              <span aria-hidden className="cred-sweep absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-y-100" />
              <span className="relative font-mono text-[11px] uppercase tracking-[0.25em] text-rust">
                C-{String(i + 1).padStart(2, "0")}
              </span>
              <span aria-hidden className="medal relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-amber font-serif text-2xl italic text-ink sm:h-16 sm:w-16"
                style={{ transform: open === i ? "rotateY(360deg)" : undefined }}>
                {c.issuer[0]}
              </span>
              <h3 className="relative text-4xl font-black uppercase tracking-tight text-ink transition-colors duration-300 group-hover:text-paper sm:text-6xl">
                {c.issuer}
              </h3>
              <p className="relative font-serif text-lg italic text-ink/65 transition-colors duration-300 group-hover:text-paper/80">
                {c.detail}
              </p>
              <span aria-hidden className="relative ml-auto font-mono text-sm text-olive transition-all duration-300 group-hover:rotate-45 group-hover:text-amber">✦</span>
              <AnimatePresence>
                {open === i && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.45, ease: EASE }}
                    className="relative w-full overflow-hidden text-ink/75 transition-colors duration-300 group-hover:text-paper/85">
                    {c.detail}. Full certificate details are available on request —
                    and the live work on this page is the proof that matters most.
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-ink/50">
          Certification details available on request — the work above is the real credential.
        </p>
      </div>
    </section>
  );
}

export default function Sections() {
  return (
    <div className="paper-texture relative text-ink">
      <Manifesto text="I build products end to end — database, backend, interface, and the motion that makes it feel alive." />
      <About />
      <Stack />
      <Credentials />
      <footer data-room="library" className="relative px-4 pb-28 pt-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 border-t-2 border-ink pt-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/60">
            Next rooms — Gym Room · Arcade · Lab. “To infinity, and beyond.”
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
            className="cta-arrow inline-flex items-center gap-2.5 border-2 border-ink px-5 py-2.5 text-sm font-bold uppercase tracking-[0.08em] text-ink hover:bg-ink hover:text-paper">
            <span className="cta-arrow-icon inline-block -rotate-90" aria-hidden>→</span>
            <RollingText text="Back to top" />
          </button>
        </div>
        <p data-egg-wordmark title="psst — click me a few times" className="mx-auto mt-14 max-w-6xl cursor-pointer select-none overflow-hidden whitespace-nowrap text-[11.5vw] font-black uppercase leading-none tracking-tight text-ink/10">
          {"Gurkamalpreet".split("").map((ch, i) => (
            <span key={i} className="wordmark-letter inline-block">{ch}</span>
          ))}
        </p>
        <p className="mx-auto mt-6 max-w-6xl font-mono text-[11px] text-ink/45">
          © 2026 Gurkamalpreet Singh — built room by room. “I'll be back” with the next room.
        </p>
      </footer>
    </div>
  );
}
