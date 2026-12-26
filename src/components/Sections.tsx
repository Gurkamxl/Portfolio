"use client";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { PORTRAIT } from "./portrait";

const EASE = [0.22, 1, 0.36, 1] as const;

function SectionHead({ index, title, accent, note }: { index: string; title: string; accent: string; note: string }) {
  return (
    <div className="mb-12 sm:mb-16">
      <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.3em] text-rust">
        <span>{index}</span>
        <motion.span aria-hidden className="h-px flex-1 origin-left bg-ink/25"
          initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: EASE }} />
        <span className="text-ink/50">{note}</span>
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
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], [26, -26]);
  const frameY = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  return (
    <section id="about" data-world="paper" aria-label="About Gurkamalpreet Singh"
      className="relative px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHead index="01" title="About" accent="the engineer" note="world 02 — paper" />
        <div ref={ref} className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* portrait */}
          <motion.figure className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:mx-0"
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.9, ease: EASE }}>
            <motion.div aria-hidden style={{ y: frameY }}
              className="absolute -inset-0 translate-x-4 translate-y-4 border-2 border-rust/70" />
            <div className="relative overflow-hidden border-2 border-ink bg-paper2">
              <motion.img src={PORTRAIT} alt="Gurkamalpreet Singh in a suit, seated"
                style={{ y: photoY }} className="aspect-[4/5] w-full scale-[1.12] object-cover" />
            </div>
            <figcaption className="mt-5 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-ink/60">
              <span>Fig. 01 — the engineer</span>
              <span className="text-rust">est. 2026</span>
            </figcaption>
          </motion.figure>

          {/* story */}
          <div className="lg:col-span-7">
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

            <motion.dl className="mt-10 border-t-2 border-ink"
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7, delay: 0.15 }}>
              {FACTS.map(([k, v]) => (
                <div key={k} className="fact-row flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink/20 py-3.5">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.25em] text-rust">{k}</dt>
                  <dd className="text-right font-medium text-ink">{v}</dd>
                </div>
              ))}
            </motion.dl>
          </div>
        </div>

        {/* truthful stat cards, gently tilted until hovered */}
        <div className="mt-16 grid gap-5 sm:grid-cols-3">
          {STATS.map((s, i) => (
            <motion.div key={s.big}
              initial={{ opacity: 0, y: 36, rotate: 0 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.75, delay: i * 0.13, ease: EASE }}
              className={`${s.tilt} border-2 border-ink bg-paper px-6 py-6 shadow-[6px_6px_0_#23201b] transition-transform duration-300 hover:rotate-0 hover:-translate-y-1.5`}>
              <p className="text-5xl font-black tracking-tight text-ink">{s.big}</p>
              <p className="mt-2 font-mono text-[11px] uppercase leading-relaxed tracking-[0.18em] text-ink/60">{s.small}</p>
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
  return (
    <section id="stack" data-world="paper" aria-label="Skills and stack"
      className="relative px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHead index="02" title="The" accent="stack" note="tools of the trade" />
        <p className="-mt-6 mb-12 max-w-xl text-ink/70">
          No percentages, no star ratings. These are the tools I actually ship
          with — pick a category and I&apos;ll tell you why it&apos;s here.
        </p>
        <div className="grid border-2 border-ink sm:grid-cols-2 xl:grid-cols-4">
          {STACK.map((cat, ci) => (
            <div key={cat.name}
              className={`border-ink p-6 transition-colors duration-300 sm:p-7 ${ci > 0 ? "border-t-2 sm:border-t-0" : ""} ${ci % 2 === 1 ? "sm:border-l-2" : ""} ${ci > 1 ? "sm:border-t-2 xl:border-t-0" : ""} ${ci > 0 ? "xl:border-l-2" : ""} ${active === ci ? "bg-paper2" : "bg-paper"}`}>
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
                    <button onClick={() => setActive(ci)}
                      className={`stack-item ${cat.motion} flex w-full items-center gap-2.5 px-2 py-1.5 text-left font-medium text-ink/85`}>
                      <span aria-hidden className="stack-mark font-mono text-[10px] text-olive">
                        {String(ii + 1).padStart(2, "0")}
                      </span>
                      <span className="stack-label">{item}</span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <motion.p key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-l-4 border-rust bg-paper2 px-5 py-4 text-ink/85">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-rust">{STACK[active].name}</span>
          <span className="font-serif text-lg italic">{STACK[active].note}</span>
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
  return (
    <section id="credentials" data-world="paper" aria-label="Certifications"
      className="relative px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHead index="03" title="Creden" accent="tials" note="paper trail" />
        <div className="border-t-2 border-ink">
          {CREDS.map((c, i) => (
            <motion.div key={c.issuer}
              initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.12, ease: EASE }}
              className="cred-row group relative flex flex-wrap items-baseline gap-x-8 gap-y-2 overflow-hidden border-b-2 border-ink px-2 py-7 sm:px-4">
              <span aria-hidden className="cred-sweep absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-y-100" />
              <span className="relative font-mono text-[11px] uppercase tracking-[0.25em] text-rust">
                C-{String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="relative text-4xl font-black uppercase tracking-tight text-ink transition-colors duration-300 group-hover:text-paper sm:text-6xl">
                {c.issuer}
              </h3>
              <p className="relative font-serif text-lg italic text-ink/65 transition-colors duration-300 group-hover:text-paper/80">
                {c.detail}
              </p>
              <span aria-hidden className="relative ml-auto font-mono text-sm text-olive transition-all duration-300 group-hover:rotate-45 group-hover:text-amber">✦</span>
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
      <About />
      <Stack />
      <Credentials />
      <footer data-world="paper" className="relative px-4 pb-28 pt-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 border-t-2 border-ink pt-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/60">
            Next worlds — Projects · Retro · Contact, opening in the following stages
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
            className="cta-arrow inline-flex items-center gap-2.5 border-2 border-ink px-5 py-2.5 text-sm font-bold uppercase tracking-[0.08em] text-ink hover:bg-ink hover:text-paper">
            <span className="cta-arrow-icon inline-block -rotate-90" aria-hidden>→</span> Back to top
          </button>
        </div>
        <p className="mx-auto mt-10 max-w-6xl font-mono text-[11px] text-ink/45">
          © 2026 Gurkamalpreet Singh — built world by world.
        </p>
      </footer>
    </div>
  );
}
