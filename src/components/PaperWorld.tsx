"use client";
import { Fragment, useEffect, useRef, useState } from "react";

const GYM = "https://gym-v2-five.vercel.app";
const GITHUB = "https://github.com/Gurkamxl";

const STACK: { cat: string; note: string; items: [string, string][] }[] = [
  { cat: "Languages", note: "the words I think in", items: [
    ["TypeScript", "Typed JavaScript — catches mistakes before users do. Most of what I ship is written in it."],
    ["JavaScript", "The language of the browser. Motion, interaction, everything you can poke on this page."],
    ["Python", "For scripts, automation and quick tools that save hours."],
    ["SQL", "Asking databases precise questions — members, payments, bookings, reports."],
  ]},
  { cat: "Frontend", note: "what people actually touch", items: [
    ["React", "Interfaces built from small reusable pieces, each with one job."],
    ["Next.js", "React with routing, server rendering and deployment handled — this site runs on it."],
    ["Tailwind CSS", "Styling at the speed of thought, without a pile of one-off CSS files."],
    ["Three.js", "Real 3D in the browser — the GS sculpture behind my name, for one."],
    ["GSAP / Framer Motion", "Motion with intent: entrances, scroll stories, things that respond to your hand."],
  ]},
  { cat: "Backend & Cloud", note: "where products live", items: [
    ["Node.js", "JavaScript on the server — APIs, auth, the machinery behind the interface."],
    ["Supabase / Postgres", "Database, auth and storage in one place. The gym system runs on it."],
    ["Cloud Computing", "My degree specialisation — deploying, scaling and keeping things up."],
    ["Vercel", "Where my projects go live. Push code, get a URL, watch it deploy."],
  ]},
  { cat: "Tools & Workflow", note: "how the work gets done", items: [
    ["Git & GitHub", "Every change tracked, every project public where it should be."],
    ["REST APIs", "Clean contracts between frontend and backend — no mystery data."],
    ["Figma", "Sketching the interface before building it, so the build has a target."],
  ]},
];

const CREDS: [string, string, string][] = [
  ["Oracle", "Certification", "Cloud and database fundamentals, certified by Oracle."],
  ["Google", "Certification", "Google-issued certification — the habit of learning in public, on paper."],
  ["HackerRank", "Certification", "Problem-solving under test conditions, verified by HackerRank."],
];

const FACTS: [string, string][] = [
  ["Degree", "B.E. Computer Science — Cloud Computing, 2026"],
  ["Based", "India · working remote, worldwide"],
  ["Flagship", "Gym management system — live, in production"],
  ["Currently", "Building in public, shipping small and often"],
];

const CAT_LINES = [
  "Paper world. Mind the ink, it is still wet.",
  "Click a skill. He wrote the explanations himself.",
  "No photo here. The monogram has better posture.",
  "Credentials below. Real ones, no decoration.",
  "Scroll on — projects flip. I checked. Twice.",
];

type Project = { name: string; status: string; line: string; back: string; feats: string[]; stack: string; href?: string; live?: boolean };
const PROJECTS: Project[] = [
  { name: "Gym Management System", status: "Live · flagship", line: "Members, payments, bookings — one console for independent gyms.",
    back: "The real one. A full product a gym owner runs their business on: member records, plans, payments, class bookings, a public gym website and an owner console. Built to be sold, priced and used — not a demo screenshot.",
    feats: ["Owner + receptionist roles", "Payments & plans", "Classes & bookings", "Public gym website"],
    stack: "Next.js · Supabase · Vercel", href: GYM, live: true },
  { name: "This Portfolio", status: "Live · you are here", line: "A terminal, a 3D hero, paper, retro — one site, several worlds.",
    back: "The site you are standing in. Typed commands in world one, kinetic type and a 3D monogram in world two, this paper section, flip-card projects. The portfolio is itself the proof of range.",
    feats: ["Working terminal", "Three.js hero", "Scroll sentence", "Easter eggs everywhere"],
    stack: "Next.js · Three.js · GSAP", href: GITHUB, live: true },
  { name: "Salon & Clinic Booking", status: "Concept · in progress", line: "Appointments, chairs, reminders — the gym engine, re-aimed.",
    back: "Concept build, labelled honestly. The booking core from the gym system pointed at salons and clinics: slots, staff, services, reminders, no double-booking.",
    feats: ["Slot booking", "Staff calendars", "Reminders", "Service menu"],
    stack: "Next.js · Supabase" },
  { name: "Freelancer Invoice Tool", status: "Concept · in progress", line: "Invoices that chase themselves, politely.",
    back: "Concept build. Create an invoice, send a link, get reminded before it is late, nudge the client after. Built for the way freelancers actually get paid — eventually, then suddenly.",
    feats: ["Invoice links", "Auto reminders", "Payment status", "Client list"],
    stack: "Next.js · Postgres" },
  { name: "Enquiry Responder", status: "Concept · in progress", line: "Local businesses answer enquiries in minutes, not days.",
    back: "Concept build. A small inbox for local businesses: website enquiries land in one place, templates answer the common ones, nothing sits unanswered overnight.",
    feats: ["One inbox", "Reply templates", "Follow-up queue", "Simple analytics"],
    stack: "Next.js · Supabase" },
  { name: "Restaurant Tables & Menu", status: "Concept", line: "Book a table, browse the menu, skip the phone call.",
    back: "Concept build. Table reservations with a live menu the owner edits themselves — prices, specials, sold-out items, no developer needed for a Tuesday change.",
    feats: ["Table booking", "Editable menu", "Specials", "Owner console"],
    stack: "React · Node" },
  { name: "Coaching Institute Manager", status: "Concept", line: "Batches, fees and attendance without the register book.",
    back: "Concept build. Batches, fee tracking, attendance and parent updates for coaching institutes still running on paper registers and memory.",
    feats: ["Batches", "Fee tracking", "Attendance", "Updates"],
    stack: "Next.js · Supabase" },
  { name: "Property Rental Manager", status: "Concept", line: "Tenants, rent due dates, maintenance — one calm list.",
    back: "Concept build. Small landlords, many small headaches: rent due, deposits, maintenance requests, documents. One list that tells you what needs attention today.",
    feats: ["Rent ledger", "Due reminders", "Maintenance log", "Documents"],
    stack: "React · Postgres" },
  { name: "Shop Inventory & Billing", status: "Concept", line: "Stock in, bill out, low-stock warnings before empty shelves.",
    back: "Concept build. Inventory and billing for small shops: barcode-friendly entry, GST-ready bills, and a warning before the shelf goes empty, not after.",
    feats: ["Stock tracking", "Billing", "Low-stock alerts", "Daily summary"],
    stack: "Next.js · SQLite" },
  { name: "Doctor Appointments", status: "Concept", line: "Clinic slots patients can actually book.",
    back: "Concept build. Appointment slots, patient queue, prescription notes — sized for a single-doctor clinic, not a hospital IT department.",
    feats: ["Slot booking", "Patient queue", "Visit notes", "Reminders"],
    stack: "Next.js · Supabase" },
  { name: "Event Ticket Booking", status: "Concept", line: "Small events, real tickets, no spreadsheet at the door.",
    back: "Concept build. Ticket tiers, capacity limits, QR check-in for community events and college fests — the door list that updates itself.",
    feats: ["Ticket tiers", "Capacity caps", "QR check-in", "Sales view"],
    stack: "React · Node" },
];


const CHAPTERS: { no: string; label: string; title: string; body: string; tag: string }[] = [
  { no: "01", label: "who", title: "Engineer first, *decorator never.*",
    body: "I am Gurkamalpreet Singh, a software engineer from India. B.E. in Computer Science, specialised in *Cloud Computing* — class of 2026. I build products end to end, database to interface, and I would rather ship one real thing than describe ten imaginary ones.",
    tag: "India · remote, worldwide" },
  { no: "02", label: "proof", title: "The proof is *already live.*",
    body: "A gym management system independent gyms can run members, payments, classes and bookings on — owner console, receptionist roles, public gym website, the whole machine. Not a screenshot. Not a mockup. A product built to be *sold and used.*",
    tag: "flagship · in production" },
  { no: "03", label: "how", title: "Motion that *earns its place.*",
    body: "Every animation here has a job: guide the eye, explain the system, reward curiosity. Terminal first, then kinetic type, then paper, then retro — you typed your way in. That was not a gimmick. That was the *introduction.*",
    tag: "database → interface" },
  { no: "04", label: "now", title: "Building in public, *shipping often.*",
    body: "Right now: sharpening this portfolio, turning concept builds into live ones, and looking for the first teams and clients who want products with this much care in them. Honest labels, real users, *nothing decorative without a job.*",
    tag: "available for work" },
];
const CHAPTER_STARTS = CHAPTERS.reduce<number[]>((starts, c, i) => {
  starts.push(i === 0 ? 0 : starts[i - 1] + CHAPTERS[i - 1].body.split(" ").length);
  return starts;
}, []);
const ABOUT_WORDS = CHAPTERS.reduce((n, c) => n + c.body.split(" ").length, 0);
const ABOUT_REVEAL_TOTAL = ABOUT_WORDS + 14;

export default function PaperWorld() {
  const [skill, setSkill] = useState<[string, string]>(STACK[0].items[0]);
  const [cred, setCred] = useState<number | null>(null);
  const [flipped, setFlipped] = useState<number | null>(null);
  const [catIdx, setCatIdx] = useState(0);
  const [spin, setSpin] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const [aboutP, setAboutP] = useState(0);
  const [tilt, setTilt] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const els = root.querySelectorAll(".pw-reveal");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const sec = aboutRef.current; if (!sec) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setAboutP(1); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const total = Math.max(1, r.height - innerHeight * .72);
      setAboutP(Math.min(1, Math.max(0, (innerHeight * .72 - r.top) / total)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  // Counter and active chapter follow the word reveal itself, not section
  // quarters: a chapter becomes current when its first word lights up.
  const revealedWords = aboutP * ABOUT_REVEAL_TOTAL;
  const activeChapter = CHAPTER_STARTS.reduce(
    (active, start, i) => (i === 0 || revealedWords > start ? i : active), 0);

  return (
    <div className="paperworld" ref={rootRef}>
      <div className="pw-handoff" aria-hidden>
        <span className="pw-handoff-word" style={{ transform: `translateX(${18 - aboutP * 46}%)` }}>ABOUT — ABOUT — ABOUT</span>
        <span className="pw-handoff-paws">🐾&nbsp;&nbsp;🐾&nbsp;&nbsp;🐾</span>
        <span className="pw-handoff-note">world 02 → 03 · follow the cat</span>
      </div>
      <section className="pw-about" id="about" ref={aboutRef} aria-label="About Gurkamalpreet Singh"
        style={{ ["--ap" as string]: aboutP }}>
        <span className="pw-about-ghost" aria-hidden style={{ transform: `translateY(${(0.5 - aboutP) * 180}px)` }}>GS</span>
        <span className="pw-float pf1" aria-hidden>✳</span>
        <span className="pw-float pf2" aria-hidden>{"</>"}</span>
        <span className="pw-float pf3" aria-hidden>●</span>
        <span className="pw-float pf4" aria-hidden>↗</span>
        <div className="pw-about-layout">
          <aside className="pw-idcard-wrap">
            <div className="pw-idcard"
              onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect();
                setTilt([((e.clientX - r.left) / r.width - .5) * 10, ((e.clientY - r.top) / r.height - .5) * -8]); }}
              onPointerLeave={() => setTilt([0, 0])}
              style={{ transform: `perspective(1100px) rotateY(${tilt[0]}deg) rotateX(${tilt[1]}deg)` }}>
              <div className="pw-id-top"><span><i className="pw-dot" /> available for work</span><span>EST. 2026</span></div>
              <button className="pw-id-mono" aria-label="GS monogram — click to spin" onClick={() => setSpin(v => v + 360)}>
                <span className="pw-id-ring" aria-hidden />
                <span className="pw-id-gs" style={{ transform: `rotate(${spin}deg)` }}><b>G</b><i>S</i></span>
                <span className="pw-id-spark" aria-hidden>✳</span>
              </button>
              <h2 className="pw-id-name">Gurkamalpreet<br /><em>Singh.</em></h2>
              <p className="pw-id-role">Software Engineer · Cloud Computing<br />B.E. CSE, 2026 · India</p>
              <div className="pw-id-facts">
                {FACTS.map(([k, v]) => <p key={k}><span>{k}</span>{v}</p>)}
              </div>
              <div className="pw-id-links">
                <a href={GYM} target="_blank" rel="noreferrer">gym demo ↗</a>
                <a href={GITHUB} target="_blank" rel="noreferrer">github ↗</a>
              </div>
              <div className="pw-id-progress" aria-hidden>
                <span style={{ transform: `scaleX(${aboutP})` }} />
              </div>
              <p className="pw-id-chapter" aria-hidden>
                chapter {CHAPTERS[activeChapter].no} / 04 — {CHAPTERS[activeChapter].label}
              </p>
            </div>
            <div className="pw-cat pw-cat-card">
              <button aria-label="cat companion — click for a line" onClick={() => setCatIdx(v => (v + 1) % CAT_LINES.length)}>
                <svg viewBox="0 0 120 104" fill="none" aria-hidden>
                  <path d="M28 38 L22 12 L46 26 M92 38 L98 12 L74 26" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
                  <ellipse cx="60" cy="56" rx="38" ry="34" stroke="currentColor" strokeWidth="3" />
                  <circle cx="46" cy="52" r="3.4" fill="currentColor" />
                  <circle cx="74" cy="52" r="3.4" fill="currentColor" />
                  <path d="M56 64 q4 4 8 0 M60 60 v4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                  <path d="M14 58 h22 M16 68 l20-4 M106 58 H84 M104 68 l-20-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  <path className="pw-tail" d="M96 84 q20-4 14-24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </button>
              <p key={catIdx}>{CAT_LINES[catIdx]}</p>
            </div>
          </aside>
          <div className="pw-chapters">
            <p className="pw-kicker">03 · ABOUT — KEEP SCROLLING, IT REVEALS</p>
            {CHAPTERS.map((c, ci) => {
              const before = CHAPTER_STARTS[ci];
              const active = activeChapter === ci;
              return (
                <article key={c.no} className={`pw-chapter ${active ? "active" : ""}`}>
                  <p className="pw-chapter-no"><sup>{c.no}</sup> {c.label} <i aria-hidden>✳</i></p>
                  <h3>{c.title.split("*").map((part, i) => i % 2 ? <em key={i}>{part}</em> : part)}</h3>
                  <p className="pw-chapter-body">
                    {c.body.split(" ").map((w, wi) => {
                      const gi = before + wi;
                      const on = revealedWords > gi;
                      const key = w.startsWith("*") || w.endsWith("*") || w.includes("*");
                      // Space sits outside the inline-block span: a trailing
                      // space inside it collapses and words run together.
                      return <Fragment key={wi}><span className={`pw-word ${on ? "on" : ""} ${key ? "key" : ""}`}
                        style={{ transitionDelay: `${(wi % 9) * 18}ms` }}>{w.replaceAll("*", "")}</span>{" "}</Fragment>;
                    })}
                  </p>
                  <p className="pw-chapter-tag">{c.tag}</p>
                </article>
              );
            })}
            <p className="pw-about-end">That is the short version. <em>The stack is next ↓</em></p>
          </div>
        </div>
      </section>

      <section className="pw-stack" id="stack" aria-label="Stack and skills">
        <p className="pw-kicker pw-reveal">04 · STACK — CLICK A TOOL</p>
        <h2 className="pw-h pw-reveal">Tools with <em>a job each.</em></h2>
        <div className="pw-stack-grid">
          <div className="pw-cats pw-reveal">
            {STACK.map(g => (
              <div key={g.cat} className="pw-cat-group">
                <p className="pw-cat-name">{g.cat} <em>— {g.note}</em></p>
                <div className="pw-skills">
                  {g.items.map(([name, desc]) => (
                    <button key={name} className={skill[0] === name ? "on" : ""}
                      onClick={() => setSkill([name, desc])}
                      onPointerEnter={() => setSkill([name, desc])}
                      onFocus={() => setSkill([name, desc])}>{name}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <aside className="pw-skill-note pw-reveal">
            <p className="pw-skill-cmd">$ man {skill[0].toLowerCase().replace(/[^a-z]+/g, "-")}</p>
            <h3 key={skill[0]}>{skill[0]}</h3>
            <p key={skill[0] + "d"} className="pw-skill-desc">{skill[1]}</p>
            <p className="pw-skill-foot">No percentages. Either I can build with it, or it is not on this page.</p>
          </aside>
        </div>
      </section>

      <section className="pw-creds" id="credentials" aria-label="Credentials">
        <p className="pw-kicker pw-reveal">05 · CREDENTIALS</p>
        <h2 className="pw-h pw-reveal">On paper, <em>as well.</em></h2>
        <div className="pw-cred-rows pw-reveal">
          {CREDS.map(([issuer, type, desc], i) => (
            <div key={issuer} className={`pw-cred ${cred === i ? "open" : ""}`}>
              <button aria-expanded={cred === i} onClick={() => setCred(cred === i ? null : i)}>
                <sup>0{i + 1}</sup><span className="pw-cred-issuer">{issuer}</span>
                <em>{type}</em><i aria-hidden>{cred === i ? "−" : "+"}</i>
              </button>
              {cred === i && <p>{desc}</p>}
            </div>
          ))}
          <p className="pw-cred-foot">Plus the degree: B.E. CSE, Cloud Computing — 2026. The rest of the proof is below, and it flips.</p>
        </div>
      </section>

      <section className="pw-projects" id="projects" aria-label="Projects">
        <p className="pw-kicker pw-reveal">06 · PROJECTS — CLICK A CARD TO FLIP IT</p>
        <h2 className="pw-h pw-reveal">One live flagship.<br /><em>Concepts, labelled honestly.</em></h2>
        <p className="pw-proj-intro pw-reveal">No fake clients, no invented metrics. The gym system is real and running; the rest are concept builds in progress, marked as such until they ship.</p>
        <div className="pw-cards">
          {PROJECTS.map((p, i) => (
            <div key={p.name} className={`pw-card ${flipped === i ? "flipped" : ""} ${p.live ? "live" : ""}`}>
              <div className="pw-card-in" role="button" tabIndex={0} aria-expanded={flipped === i}
                aria-label={`${p.name} — ${p.status}. Activate to flip for details.`}
                onClick={() => setFlipped(flipped === i ? null : i)}
                onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlipped(flipped === i ? null : i); } }}>
                <span className="pw-face pw-front" aria-hidden={flipped === i}>
                  <span className="pw-card-top"><sup>{String(i + 1).padStart(2, "0")}</sup><em>{p.status}</em></span>
                  <span className="pw-card-ghost" aria-hidden>{p.name.split(" ")[0]}</span>
                  <span className="pw-card-name">{p.name}</span>
                  <span className="pw-card-line">{p.line}</span>
                  <span className="pw-card-flip">flip for details ↻</span>
                </span>
                <span className="pw-face pw-back" aria-hidden={flipped !== i}>
                  <span className="pw-card-desc">{p.back}</span>
                  <span className="pw-feats">{p.feats.map(f => <i key={f}>{f}</i>)}</span>
                  <span className="pw-card-stack">{p.stack}</span>
                  {p.href
                    ? <a href={p.href} target="_blank" rel="noreferrer" tabIndex={flipped === i ? 0 : -1} onClick={e => e.stopPropagation()}>{p.name === "This Portfolio" ? "GitHub ↗" : "Open live demo ↗"}</a>
                    : <span className="pw-card-status">Concept — not live yet, and it says so.</span>}
                </span>
              </div>
            </div>
          ))}
        </div>
        <p className="pw-proj-foot pw-reveal">
          Retro arcade and contact are below. Meanwhile — <a href={GITHUB} target="_blank" rel="noreferrer">GitHub ↗</a> · <a href={GYM} target="_blank" rel="noreferrer">gym demo ↗</a>
        </p>
      </section>
    </div>
  );
}
