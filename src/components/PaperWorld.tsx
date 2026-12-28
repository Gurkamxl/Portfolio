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

const FACTS: [string, string, string][] = [
  ["Degree", "B.E. Computer Science — Cloud Computing, 2026", "Cloud first: deploy it, scale it, keep it up."],
  ["Based", "India · working remote, worldwide", "IST clock, worldwide hours. Async by default."],
  ["Flagship", "Gym management system — live, in production", "Real members, real payments, real console."],
  ["Currently", "Building in public, shipping small and often", "Small ships, often. That is the whole strategy."],
];
const ORBIT = ["React", "Next.js", "TypeScript", "Supabase", "Three.js", "Cloud"];
const EGGS = [
  "psst — first rule of shipping: ship it.",
  "the demo is live. go poke it.",
  "motion with a job, or motion goes home.",
  "you found the hidden line. cat approves.",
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
  const [factFlip, setFactFlip] = useState<number[]>([]);
  const [stretch, setStretch] = useState(0);
  const [term, setTerm] = useState<string[]>(["guest@about:~$ type help"]);
  const [termIn, setTermIn] = useState("");
  const [termHist, setTermHist] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [activeChapter, setActiveChapter] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const [aboutP, setAboutP] = useState(0);
  const [chapterP, setChapterP] = useState<number[]>([0,0,0,0]);

  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const els = root.querySelectorAll(".pw-reveal,.pw-cat-group,.pw-cred,.pw-card");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .04, rootMargin: "0px 0px 18% 0px" });
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const sec = aboutRef.current; if (!sec) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setAboutP(1); setChapterP([1,1,1,1]); return; }
    let raf = 0; let lastY = scrollY; let decay = 0;
    const update = () => {
      raf = 0;
      const v = Math.max(-1, Math.min(1, (scrollY - lastY) / 90)); lastY = scrollY;
      if (Math.abs(v) > .04) { setStretch(v); cancelAnimationFrame(decay);
        const fade = () => setStretch(cur => { const n = cur * .82; if (Math.abs(n) > .02) decay = requestAnimationFrame(fade); return Math.abs(n) > .02 ? n : 0; });
        decay = requestAnimationFrame(fade); }
      let best = 0; let bestD = Infinity;
      CHAPTERS.forEach((_, i) => { const el = document.getElementById(`ab-ch-${i}`); if (!el) return;
        const cr = el.getBoundingClientRect(); const d = Math.abs(cr.top + cr.height / 2 - innerHeight / 2);
        if (d < bestD) { bestD = d; best = i; } });
      setActiveChapter(best);
      setChapterP(CHAPTERS.map((_, i) => { const el = document.getElementById(`ab-ch-${i}`); if (!el) return 0;
        const cr = el.getBoundingClientRect();
        return Math.min(1, Math.max(0, (innerHeight * .92 - cr.top) / (innerHeight * .95))); }));
      const r = sec.getBoundingClientRect();
      const total = Math.max(1, r.height - innerHeight * .72);
      setAboutP(Math.min(1, Math.max(0, (innerHeight * .72 - r.top) / total)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); cancelAnimationFrame(decay); };
  }, []);

  // Counter and active chapter follow the word reveal itself, not section
  // quarters: a chapter becomes current when its first word lights up.
  const revealedWords = aboutP * ABOUT_REVEAL_TOTAL;
  // activeChapter is set from the chapter nearest viewport centre (above),
  // so rail nav, colour theme and the chapter in view never desync.

  /* scroll-scrubbed progress for stack / credentials / projects */
  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => { raf = 0;
      root.querySelectorAll<HTMLElement>(".pw-stack,.pw-creds,.pw-projects").forEach(sec => {
        const r = sec.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height * .55)));
        sec.style.setProperty("--sp", p.toFixed(4));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update(); addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  const runTerm = () => {
    const cmd = termIn.trim().toLowerCase(); if (!cmd) return;
    const out: Record<string, string> = {
      help: "whoami · skills · flagship · contact · cat · clear",
      whoami: "Gurkamalpreet Singh — software engineer, cloud computing.",
      skills: ORBIT.join(" · "),
      flagship: "Gym management system — live at the demo link in the rail.",
      contact: "GitHub: github.com/Gurkamxl",
      cat: "meow. (translation: hire him.)",
    };
    setTermHist(h => [cmd, ...h].slice(0, 30)); setHistIdx(-1);
    setTerm(t => cmd === "clear" ? [] : [...t.slice(-14), `guest@about:~$ ${cmd}`, out[cmd] ?? `unknown command: ${cmd} — try help`]);
    setTermIn("");
  };
  const spot = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
    const gx = Math.max(-26, Math.min(26, (e.clientX - r.left - r.width * .82) * .12));
    const gy = Math.max(-20, Math.min(20, (e.clientY - r.top - r.height * .22) * .12));
    e.currentTarget.style.setProperty("--gx", `${gx}px`);
    e.currentTarget.style.setProperty("--gy", `${gy}px`);
  };

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - .5) * -7}deg`);
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 9}deg`);
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="paperworld" ref={rootRef}>
      <section className="ab2" id="about" ref={aboutRef} aria-label="About Gurkamalpreet Singh"
        data-chapter={activeChapter}
        style={{ ["--ap" as string]: aboutP, ["--stretch" as string]: stretch }}>
        <div className="ab2-bg" aria-hidden>
          <span className="ab2-bgword" style={{ transform: `translateX(${6 - aboutP * 22}%)` }}>ENGINEER — ENGINEER — ENGINEER</span>
          <span className="ab2-fl f1">✳</span><span className="ab2-fl f2">&lt;/&gt;</span>
          <span className="ab2-fl f3">●</span><span className="ab2-fl f4">↗</span>
          <span className="ab2-fl f5">{"{ }"}</span><span className="ab2-fl f6">✦</span>
        </div>
        <div className="ab2-head">
          <p className="ab2-kicker"><span>03</span> ABOUT ME — THE PERSON BEHIND THE PRODUCTS</p>
          <p className="ab2-avail"><i /> available for work · India → worldwide</p>
        </div>
        <h2 className="ab2-title">
          <span className="ab2-tline"><span>Not a bio.</span></span>
          <span className="ab2-tline"><span><em>A manifesto</em> in</span></span>
          <span className="ab2-tline"><span>four chapters.</span></span>
        </h2>
        <div className="ab2-strip" aria-hidden>
          <div className="ab2-strip-in">
            {[0,1].map(k => <span key={k}>who ✳ proof ✳ how ✳ now ✳ database → interface ✳ motion with a job ✳ ship it ✳&nbsp;</span>)}
          </div>
        </div>
        <div className="ab2-grid">
          <aside className="ab2-cardwrap">
            <div className="ab2-card" onPointerMove={tilt} onPointerLeave={untilt}>
              <span className="ab2-card-shine" aria-hidden />
              <div className="ab2-card-top">
                <span className="ab2-card-badge">GS<i>.</i></span>
                <span className="ab2-card-status"><i /> open to work</span>
              </div>
              <p className="ab2-card-name">Gurkamalpreet<br /><em>Singh.</em></p>
              <p className="ab2-card-role">Software Engineer<br />B.E. CSE · Cloud Computing · 2026</p>
              <div className="ab2-orbit" aria-label="Core skills orbiting the GS monogram">
                <span className="ab2-orbit-ring2" aria-hidden />
                <span className="ab2-orbit-core">GS</span>
                <span className="ab2-orbit-ring">
                  {ORBIT.map((sk, i) => <i key={sk} style={{ ["--a" as string]: `${i * 60}deg` }}>
                    <button type="button" style={{ ["--a" as string]: `${i * 60}deg` }} aria-label={`${sk} — see it in the stack`}
                      onClick={() => { const found = STACK.flatMap(g => g.items).find(([n]) => n.startsWith(sk) || sk.startsWith(n.split(" ")[0]));
                        if (found) setSkill(found); document.getElementById("stack")?.scrollIntoView({ behavior: "smooth" }); }}>{sk}</button></i>)}
                </span>
              </div>
              <nav className="ab2-nav" aria-label="About chapters">
                {CHAPTERS.map((c, i) => (
                  <button key={c.no} className={activeChapter === i ? "on" : ""}
                    onClick={() => document.getElementById(`ab-ch-${i}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}>
                    <sup>{c.no}</sup><span>{c.label}</span><i aria-hidden>→</i>
                  </button>
                ))}
              </nav>
              <div className="ab2-progress" aria-hidden>
                <span className="ab2-prog-track" />
                <span className="ab2-prog-fill" style={{ transform: `scaleX(${aboutP})` }} />
                <span className="ab2-prog-paws" style={{ width: `${aboutP * 100}%` }} />
                <span className="ab2-prog-cat" style={{ left: `clamp(18px, ${aboutP * 100}%, calc(100% - 18px))` }}>
                  <svg viewBox="0 0 120 104" fill="none"><path d="M28 38 L22 12 L46 26 M92 38 L98 12 L74 26" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" /><ellipse cx="60" cy="56" rx="38" ry="34" stroke="currentColor" strokeWidth="7" /><circle cx="46" cy="52" r="5.5" fill="currentColor" /><circle cx="74" cy="52" r="5.5" fill="currentColor" /><path d="M56 66 q4 4 8 0" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /></svg>
                </span>
                <span className="ab2-prog-pct">{String(Math.round(aboutP * 100)).padStart(2, "0")}%</span>
              </div>
              <div className="ab2-links">
                <a className="solid" href={GYM} target="_blank" rel="noreferrer">gym demo ↗</a>
                <a href={GITHUB} target="_blank" rel="noreferrer">github ↗</a>
              </div>
              <div className="ab2-cat">
                <button aria-label="cat companion — click for a line" onClick={() => setCatIdx(v => (v + 1) % CAT_LINES.length)}>
                  <svg viewBox="0 0 120 104" fill="none" aria-hidden>
                    <path d="M28 38 L22 12 L46 26 M92 38 L98 12 L74 26" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" />
                    <ellipse cx="60" cy="56" rx="38" ry="34" stroke="currentColor" strokeWidth="3.4" />
                    <circle cx="46" cy="52" r="3.6" fill="currentColor" /><circle cx="74" cy="52" r="3.6" fill="currentColor" />
                    <path d="M56 64 q4 4 8 0 M60 60 v4" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                    <path d="M14 58 h22 M16 68 l20-4 M106 58 H84 M104 68 l-20-4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                    <path className="pw-tail" d="M96 84 q20-4 14-24" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
                  </svg>
                </button>
                <p key={catIdx} className="ab2-cat-bubble">{CAT_LINES[catIdx]}</p>
              </div>
            </div>
          </aside>
          <div className="ab2-chapters">
            {CHAPTERS.map((c, ci) => {
              const before = CHAPTER_STARTS[ci];
              const active = activeChapter === ci;
              return (
                <article key={c.no} id={`ab-ch-${ci}`} onPointerMove={spot}
                  style={{ ["--cp" as string]: chapterP[ci] }}
                  className={`ab2-ch ab2-ch${ci} ${active ? "active" : ""}`}>
                  <span className="ab2-spot" aria-hidden />
                  <span className="ab2-bigword" aria-hidden>{c.label}</span>
                  <div className="ab2-ch-main">
                    <p className="ab2-ch-no"><span className="ab2-badge">{c.no}</span><span className="ab2-ch-label">{c.label}</span><i aria-hidden>✳</i><span className="ab2-ch-rule" aria-hidden /></p>
                    <h3>{c.title.split("*").map((part, i) => i % 2
                      ? <Fragment key={i}><em>{part}</em>{" "}</Fragment>
                      : part.split(" ").filter(Boolean).map((w, wi) => <Fragment key={`${i}-${wi}`}><span className="ab2-hw" style={{ ["--wi" as string]: wi }}>{w}</span>{" "}</Fragment>))}</h3>
                    <p className="ab2-body">
                      {c.body.split(" ").map((w, wi) => {
                        const gi = before + wi;
                        const local = Math.min(1, Math.max(0, revealedWords - gi));
                        const key = w.includes("*");
                        return <Fragment key={wi}><span className={`ab2-word ${key ? "key" : ""}`}
                          style={{ opacity: .18 + local * .82, transform: `translateY(${(1 - local) * 16}px) rotate(${(1 - local) * 2.6}deg)`, filter: `blur(${(1 - local) * 2.4}px)` }}>{w.replaceAll("*", "")}</span>{" "}</Fragment>;
                      })}
                    </p>
                    <div className="ab2-ch-foot">
                      <p className="ab2-tag">{c.tag}</p>
                      <p className="ab2-egg">{EGGS[ci]}</p>
                    </div>
                  </div>
                  <div className="ab2-stage" aria-hidden>
                    {ci === 0 && <><span className="ab2-ring r1" /><span className="ab2-ring r2" /><span className="ab2-ring-core">GS</span><span className="ab2-obj o1">✳</span><span className="ab2-obj o2">●</span><span className="ab2-obj o3">&lt;/&gt;</span></>}
                    {ci === 1 && <div className="ab2-console"><p><i /><i /><i /> gym console · live</p>
                      {[["members", .86], ["payments", .68], ["bookings", .92]].map(([n, v]) => (
                        <span key={n as string} className="ab2-bar"><em>{n}</em><b style={{ ["--v" as string]: v }} /></span>))}
                      <span className="ab2-console-live">● in production — open the demo</span></div>}
                    {ci === 2 && <><span className="ab2-path" /><span className="ab2-obj o1">&lt;/&gt;</span><span className="ab2-obj o2">✳</span><span className="ab2-obj o3">↗</span></>}
                    {ci === 3 && <><span className="ab2-sun" /><span className="ab2-horizon" /><span className="ab2-obj o1">↗</span><span className="ab2-obj o2">✦</span></>}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
        <div className="ab2-facts" aria-label="Quick facts — click to flip">
          {FACTS.map(([k, v, back], i) => (
            <button key={k} className={`ab2-fact ${factFlip.includes(i) ? "flipped" : ""}`}
              aria-expanded={factFlip.includes(i)} onClick={() => setFactFlip(f => f.includes(i) ? f.filter(x => x !== i) : [...f, i])}>
              <span className="ab2-fact-in">
                <span className="ab2-fact-face"><em>{k}</em>{v}<i aria-hidden>flip ↻</i></span>
                <span className="ab2-fact-face ab2-fact-back"><em>{k} — behind it</em>{back}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="ab2-termwrap">
          <div className="ab2-term" aria-label="Mini terminal">
            <p className="ab2-term-head"><i /><i /><i /> about — mini terminal <span>try: whoami · flagship · cat</span></p>
            <div className="ab2-term-out">{term.map((l, i) => <p key={i}>{l}</p>)}</div>
            <label className="ab2-term-row"><span>guest@about:~$</span>
              <input value={termIn} onChange={e => setTermIn(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") runTerm();
                  else if (e.key === "ArrowUp") { e.preventDefault(); const n = Math.min(histIdx + 1, termHist.length - 1); if (n >= 0) { setHistIdx(n); setTermIn(termHist[n]); } }
                  else if (e.key === "ArrowDown") { e.preventDefault(); const n = histIdx - 1; setHistIdx(n); setTermIn(n >= 0 ? termHist[n] : ""); } }}
                placeholder="help" aria-label="Type a command, try help" />
            </label>
          </div>
          <p className="ab2-end">That is the short version.<br /><em>The stack is next ↓</em></p>
        </div>
      </section>

      <section className="pw-stack" id="stack" aria-label="Stack and skills">
        <span className="pw-ghost" aria-hidden>STACK</span>
        <span className="pw-float pf1" aria-hidden>✳</span><span className="pw-float pf2" aria-hidden>&lt;/&gt;</span><span className="pw-float pf3" aria-hidden>●</span>
        <p className="pw-kicker pw-reveal">04 · STACK — CLICK A TOOL</p>
        <h2 className="pw-h pw-reveal">Tools with <em>a job each.</em></h2>
        <div className="pw-stack-grid">
          <div className="pw-cats pw-reveal">
            {STACK.map((g, gi) => (
              <div key={g.cat} className="pw-cat-group">
                <p className="pw-cat-name"><sup>04.{gi + 1}</sup> {g.cat} <em>— {g.note}</em></p>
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
        <span className="pw-ghost" aria-hidden>PAPER</span>
        <span className="pw-float pf1" aria-hidden>✦</span><span className="pw-float pf2" aria-hidden>↗</span>
        <p className="pw-kicker pw-reveal">05 · CREDENTIALS</p>
        <h2 className="pw-h pw-reveal">On paper, <em>as well.</em></h2>
        <div className="pw-cred-rows pw-reveal">
          {CREDS.map(([issuer, type, desc], i) => (
            <div key={issuer} className={`pw-cred ${cred === i ? "open" : ""}`}>
              <button aria-expanded={cred === i} onClick={() => setCred(cred === i ? null : i)}>
                <sup>0{i + 1}</sup><span className="pw-cred-issuer">{issuer}</span>
                <em>{type}</em><span className="pw-seal" aria-hidden>{issuer[0]}✳</span><i aria-hidden>{cred === i ? "−" : "+"}</i>
              </button>
              {cred === i && <p>{desc}</p>}
            </div>
          ))}
          <p className="pw-cred-foot">Plus the degree: B.E. CSE, Cloud Computing — 2026. The rest of the proof is below, and it flips.</p>
        </div>
      </section>

      <section className="pw-projects" id="projects" aria-label="Projects">
        <span className="pw-ghost" aria-hidden>WORK</span>
        <span className="pw-float pf1" aria-hidden>↗</span><span className="pw-float pf2" aria-hidden>✳</span><span className="pw-float pf3" aria-hidden>●</span>
        <p className="pw-kicker pw-reveal">06 · PROJECTS — CLICK A CARD TO FLIP IT</p>
        <h2 className="pw-h pw-reveal">One live flagship.<br /><em>Concepts, labelled honestly.</em></h2>
        <p className="pw-proj-intro pw-reveal">No fake clients, no invented metrics. The gym system is real and running; the rest are concept builds in progress, marked as such until they ship.</p>
        <div className="pw-cards">
          {PROJECTS.map((p, i) => (
            <div key={p.name} style={{ ["--i" as string]: i % 3 }} className={`pw-card ${flipped === i ? "flipped" : ""} ${p.live ? "live" : ""}`}>
              <div className="pw-card-in" onClick={() => setFlipped(flipped === i ? null : i)}>
                <span className="pw-face pw-front" aria-hidden={flipped === i}>
                  <span className="pw-card-top"><sup>{String(i + 1).padStart(2, "0")}</sup><em>{p.status}</em></span>
                  <span className="pw-card-ghost" aria-hidden>{p.name.split(" ")[0]}</span>
                  <span className="pw-card-name">{p.name}</span>
                  <span className="pw-card-line">{p.line}</span>
                  <button type="button" className="pw-card-flip" aria-expanded={flipped === i}
                    aria-label={`${p.name} — flip for details`}
                    onClick={e => { e.stopPropagation(); setFlipped(flipped === i ? null : i); }}>flip for details ↻</button>
                </span>
                <span className="pw-face pw-back" aria-hidden={flipped !== i}>
                  <span className="pw-card-desc">{p.back}</span>
                  <span className="pw-feats">{p.feats.map(f => <i key={f}>{f}</i>)}</span>
                  <span className="pw-card-stack">{p.stack}</span>
                  {p.href
                    ? <a href={p.href} target="_blank" rel="noreferrer" tabIndex={flipped === i ? 0 : -1} onClick={e => e.stopPropagation()}>{p.name === "This Portfolio" ? "GitHub ↗" : "Open live demo ↗"}</a>
                    : <span className="pw-card-status">Concept — not live yet, and it says so.</span>}
                  <button type="button" className="pw-card-flip pw-card-unflip" aria-expanded={flipped === i}
                    aria-label={`${p.name} — flip back`}
                    onClick={e => { e.stopPropagation(); setFlipped(null); }}>flip back ↩</button>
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
