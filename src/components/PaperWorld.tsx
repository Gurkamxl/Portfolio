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

const DESK: { note: string; lines: string[] }[] = [
  { note: "the short version, in code", lines: ["const me = {", "  degree: \"B.E. CSE, cloud — 2026\",", "  based: \"India (IST)\",", "  works: \"remote, worldwide\",", "  ships: true,", "};"] },
  { note: "not a mockup — a running product", lines: ["$ gym-console --status", "members    ok", "payments   ok", "bookings   ok", "owner + receptionist roles", "public gym website  live"] },
  { note: "my rules for motion, taped to the wall", lines: ["[x] guides the eye", "[x] explains the system", "[x] rewards curiosity", "[ ] decoration for its own sake", "", "if it does none of the above,", "delete it."] },
  { note: "what is on the desk right now", lines: ["now:", "  - this portfolio", "  - concepts -> live products", "  - first clients / first team", "", "status: open to work"] },
];

const FOCUS = [
  "Cloud graduate, product builder — database to interface, one pair of hands.",
  "Proof over promises: the flagship is live, and the demo link is right there.",
  "Motion with a job. Clean surfaces, honest labels, no decoration debt.",
  "Looking for a first team where shipping real product is the whole job.",
];
const FOCUS_CHIPS = ["TypeScript", "React", "Next.js", "Node.js", "Supabase / Postgres", "Cloud Computing"];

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
    body: "A gym management system that independent gyms can run members, payments, classes and bookings on — owner console, receptionist roles, public gym website, the whole machine. Not a screenshot. Not a mockup. A product built to be *sold and used.*",
    tag: "flagship · in production" },
  { no: "03", label: "how", title: "Motion that *earns its place.*",
    body: "Every animation here has a job: guide the eye, explain the system, reward curiosity. Terminal first, then kinetic type, then paper, then retro — you typed your way in. That was not a gimmick. That was the *introduction.*",
    tag: "database → interface" },
  { no: "04", label: "now", title: "Building in public, *shipping often.*",
    body: "Right now: sharpening this portfolio, turning concept builds into live ones, and looking for the first teams and clients who want products with this much care in them. Honest labels, real users, *nothing decorative without a job.*",
    tag: "available for work" },
];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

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
  const transRef = useRef<HTMLDivElement>(null);
  const termOutRef = useRef<HTMLDivElement>(null);
  const [transP, setTransP] = useState(0);
  const [aboutP, setAboutP] = useState(0);
  const [chapterP, setChapterP] = useState<number[]>([0,0,0,0]);

  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const els = root.querySelectorAll(".pw-reveal,.pw-cat-group,.pw-cred,.pw-card,.ab2-facts,.ab2-termwrap,.ab2-endzone");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .04, rootMargin: "0px 0px 18% 0px" });
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const sec = aboutRef.current; if (!sec) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setTransP(1); setAboutP(1); setChapterP([1,1,1,1]); return; }
    let raf = 0; let lastY = scrollY; let decay = 0;
    const update = () => {
      raf = 0;
      const v = Math.max(-1, Math.min(1, (scrollY - lastY) / 90)); lastY = scrollY;
      if (Math.abs(v) > .04) { setStretch(v); cancelAnimationFrame(decay);
        const fade = () => setStretch(cur => { const n = cur * .82; if (Math.abs(n) > .02) decay = requestAnimationFrame(fade); return Math.abs(n) > .02 ? n : 0; });
        decay = requestAnimationFrame(fade); }
      /* section 2 -> 3: pinned handoff, scrubbed end to end */
      const tr = transRef.current;
      if (tr) { const r = tr.getBoundingClientRect();
        setTransP(clamp01(-r.top / Math.max(1, r.height - innerHeight))); }
      /* each chapter is a tall track with a sticky card inside: the card
         scrolls in, stops (pins), and its own progress then reveals the
         words one by one before the card releases into the next one */
      const ps = CHAPTERS.map((_, i) => { const el = document.getElementById(`ab-ch-${i}`); if (!el) return 0;
        const cr = el.getBoundingClientRect();
        return clamp01(-cr.top / Math.max(1, cr.height - innerHeight)); });
      setChapterP(ps);
      setAboutP(ps.reduce((a, b) => a + b, 0) / CHAPTERS.length);
      let best = 0;
      CHAPTERS.forEach((_, i) => { const el = document.getElementById(`ab-ch-${i}`); if (!el) return;
        if (el.getBoundingClientRect().top <= innerHeight * .55) best = i; });
      setActiveChapter(best);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); cancelAnimationFrame(decay); };
  }, []);

  /* scroll-scrubbed progress for stack / credentials / projects */
  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const endzone = root.querySelector<HTMLElement>(".ab2-endzone");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { endzone?.style.setProperty("--ep", "1"); return; }
    let raf = 0;
    const update = () => { raf = 0;
      root.querySelectorAll<HTMLElement>(".pw-stack,.pw-creds,.pw-projects,.ab2-endzone").forEach(sec => {
        const r = sec.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height * .55)));
        sec.style.setProperty("--sp", p.toFixed(4));
      });
      /* About-end entrance: scrubbed only while the zone itself is
         arriving (top from just below the fold to the upper viewport),
         so the cascade is seen, reverses on scroll-up, and is fully
         settled once the desk is on screen. Position-derived, so a
         jump/anchor landing mid-zone shows the matching state. */
      if (endzone) {
        const r = endzone.getBoundingClientRect();
        const ep = clamp01((innerHeight * .98 - r.top) / Math.max(1, innerHeight * .84));
        endzone.style.setProperty("--ep", ep.toFixed(4));
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update(); addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => { const el = termOutRef.current; if (el) el.scrollTop = el.scrollHeight; }, [term]);
  const runTerm = (override?: string) => {
    const cmd = (override ?? termIn).trim().toLowerCase(); if (!cmd) return;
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
    const x = (e.clientX - r.left) / Math.max(1, r.width) - .5;
    const y = (e.clientY - r.top) / Math.max(1, r.height) - .5;
    e.currentTarget.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };
  const magnet = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--magx", `${((e.clientX - r.left - r.width / 2) * .18).toFixed(1)}px`);
    e.currentTarget.style.setProperty("--magy", `${((e.clientY - r.top - r.height / 2) * .28).toFixed(1)}px`);
  };
  const unmagnet = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--magx", "0px");
    e.currentTarget.style.setProperty("--magy", "0px");
    e.currentTarget.blur();
  };

  /* About handoff beats: ABOUT assembles, then the paper sheet rises and
     the "Hi, I'm Gurkamalpreet." intro reveals inside it — one screen,
     no plain duplicate title block below it */
  const sheetP = easeOut(seg(transP, .4, .74));
  const wordOut = easeOut(seg(transP, .44, .68));
  const hiP = seg(transP, .52, .9);
  const introP = easeOut(seg(transP, .62, .95));

  return (
    <div className="paperworld" ref={rootRef}>
      {/* section 2 -> 3 handoff: the sentence's dark stage holds while
          ABOUT assembles, paw prints cross, then a paper sheet rises and
          covers the screen — the About section continues on that sheet */}
      <div className="ab-trans" ref={transRef}>
        <div className="ab-trans-pin">
          <span className="ab-trans-ghost" aria-hidden style={{
            transform: `translate(${(-transP * 70).toFixed(0)}px, ${(-transP * 40).toFixed(0)}px) rotate(${(-4 + transP * 5).toFixed(1)}deg)`,
            opacity: .5 + seg(transP, 0, .4) * .5 }}>GS</span>
          <span className="ab-trans-ring" aria-hidden style={{
            transform: `translate(-50%,-50%) rotate(${(transP * 130).toFixed(0)}deg) scale(${(.82 + seg(transP, 0, .55) * .3).toFixed(2)})`,
            opacity: (.75 + seg(transP, 0, .25) * .25) * (1 - seg(transP, .5, .7)) }} />
          <p className="ab-trans-corner atl" aria-hidden style={{ opacity: .92 * (1 - seg(transP, .5, .7)) }}>
            section<br /><em>#03 / #08</em></p>
          <p className="ab-trans-corner atr" aria-hidden style={{ opacity: .92 * (1 - seg(transP, .5, .7)) }}>
            software engineer<br /><em>cloud · 2026</em></p>
          <p className="ab-trans-corner abl" aria-hidden style={{ opacity: .92 * (1 - seg(transP, .5, .7)) }}>
            who · proof<br /><em>how · now</em></p>
          <p className="ab-trans-corner abr" aria-hidden style={{ opacity: .92 * (1 - seg(transP, .5, .7)) }}>
            india → worldwide<br /><em>open to work</em></p>
          <div className="ab-trans-stage" style={{
            transform: `translateY(${(-wordOut * 90).toFixed(0)}px) scale(${(1 - wordOut * .08).toFixed(3)})`,
            opacity: 1 - wordOut * .92 }}>
            <p className="ab-trans-kicker" style={{ opacity: .35 + seg(transP, 0, .18) * .65 }}>
              <span>#02</span><i style={{ transform: `scaleX(${seg(transP, .04, .4)})` }} /><span>#03</span> section three — about</p>
            <div className="ab-trans-word" aria-hidden>
              {"ABOUT".split("").map((ch, i) => { const lp = easeOut(seg(transP, i * .04, .26 + i * .04));
                return <span key={i} className="ab-trans-mask"><span style={{
                  transform: `translateY(${((1 - lp) * 42).toFixed(1)}%) rotate(${((1 - lp) * -4).toFixed(1)}deg)`,
                  opacity: .3 + lp * .7 }}>{ch}</span></span>; })}
              <span className="ab-trans-mask"><em style={{
                transform: `translateY(${((1 - easeOut(seg(transP, .24, .44))) * 112).toFixed(1)}%) rotate(${((1 - easeOut(seg(transP, .24, .44))) * 6).toFixed(1)}deg)`,
                opacity: easeOut(seg(transP, .24, .44)) }}>me.</em></span>
            </div>
            <p className="ab-trans-sub" style={{ opacity: seg(transP, .28, .46),
              transform: `translateY(${((1 - easeOut(seg(transP, .28, .46))) * 22).toFixed(0)}px)` }}>
              four short notes, <em>read by scrolling.</em></p>
          </div>
          <span className="ab-trans-obj ato1" aria-hidden style={{ opacity: seg(transP, .22, .42) * (1 - seg(transP, .54, .72)),
            transform: `rotate(${(-14 + seg(transP, .22, .72) * 80).toFixed(0)}deg) scale(${(.4 + seg(transP, .22, .48) * .6).toFixed(2)})` }}>✳</span>
          <span className="ab-trans-obj ato2" aria-hidden style={{ opacity: seg(transP, .28, .48) * (1 - seg(transP, .54, .72)),
            transform: `translateY(${((1 - seg(transP, .28, .62)) * 46).toFixed(0)}px) rotate(${(-8 + seg(transP, .28, .72) * 22).toFixed(0)}deg)` }}>&lt;/&gt;</span>
          <span className="ab-trans-obj ato3" aria-hidden style={{ opacity: seg(transP, .34, .54) * (1 - seg(transP, .54, .72)),
            transform: `translate(${(seg(transP, .34, .72) * 54).toFixed(0)}px, ${(-seg(transP, .34, .72) * 54).toFixed(0)}px) scale(${(.5 + seg(transP, .34, .58) * .5).toFixed(2)})` }}>↗</span>
          <div className="ab-trans-paws" aria-hidden>
            {[0,1,2,3,4,5].map(i => <span key={i} className={`ab-trans-paw paw${i}`}
              style={{ opacity: seg(transP, .12 + i * .06, .24 + i * .06) * (1 - seg(transP, .56, .74)),
                transform: `rotate(${i % 2 ? 18 : -14}deg) scale(${(.6 + seg(transP, .12 + i * .06, .28 + i * .06) * .4).toFixed(2)})` }} />)}
          </div>
          {/* the paper sheet IS the intro screen: Hi, I'm Gurkamalpreet.
              assembles inside it as it covers the stage */}
          <div className="ab-trans-sheet" style={{
            transform: `translateY(${((1 - sheetP) * 104).toFixed(1)}%) rotate(${((1 - sheetP) * -1.6).toFixed(2)}deg)` }}>
            <span className="ab-sheet-ghost" aria-hidden style={{
              transform: `translateX(${((1 - hiP) * 90).toFixed(0)}px) rotate(${(-3 + hiP * 3).toFixed(1)}deg)` }}>03</span>
            <span className="ab-sheet-star" aria-hidden style={{
              transform: `rotate(${(hiP * 220).toFixed(0)}deg) scale(${(.5 + hiP * .5).toFixed(2)})`, opacity: seg(hiP, .1, .4) }}>✳</span>
            <div className="ab-sheet-top" style={{ opacity: seg(transP, .56, .78),
              transform: `translateY(${((1 - easeOut(seg(transP, .56, .78))) * -18).toFixed(0)}px)` }}>
              <p className="ab-trans-sheet-k"><span>#03</span> about — notes from the desk</p><p className="ab-sheet-top-mid" aria-hidden>four notes · who — proof — how — now</p>
              <p className="ab-sheet-avail"><i /> open to work · India → worldwide</p>
            </div>
            <div className="ab-sheet-main">
              <h2 className="ab-sheet-title">
                <span className="ab-sheet-line">
                  {["Hi,", "I’m"].map((w, i) => { const wp2 = easeOut(seg(hiP, i * .12, .34 + i * .12));
                    return <Fragment key={w}><span className="ab-sheet-mask"><span style={{
                      transform: `translateY(${((1 - wp2) * 112).toFixed(1)}%) rotate(${((1 - wp2) * -4).toFixed(1)}deg)`,
                      opacity: wp2 }}>{w}</span></span>{" "}</Fragment>; })}
                </span>
                <span className="ab-sheet-line ab-sheet-name" aria-label="Gurkamalpreet.">
                  {"Gurkamalpreet.".split("").map((ch, i) => { const lp = easeOut(seg(hiP, .22 + i * .028, .55 + i * .028));
                    return <span key={i} className="ab-sheet-mask" aria-hidden><em style={{
                      transform: `translateY(${((1 - lp) * 112).toFixed(1)}%) rotate(${((1 - lp) * (i % 2 ? 6 : -6)).toFixed(1)}deg)`,
                      opacity: lp }}>{ch}</em></span>; })}
                </span>
              </h2>
              <div className="ab-sheet-intro" style={{ opacity: introP,
                transform: `translateX(${((1 - introP) * 44).toFixed(0)}px)` }}>
                <span className="ab-sheet-rule" aria-hidden style={{ transform: `scaleY(${introP.toFixed(3)})` }} />
                <p>Software engineer, cloud computing graduate, and the person who built everything you have scrolled through so far. Four short notes below — who I am, what I have shipped, how I work, and what is next. The panel on the left keeps the receipts.</p>
                <p className="ab-sheet-sign" aria-hidden>— G.S. <span>✳</span> est. 2026</p>
              </div>
            </div>

            <div className="ab-sheet-contents" aria-label="The four notes">
              {CHAPTERS.map((c,i)=>{const rp=easeOut(seg(introP,.12+i*.14,.5+i*.14));return (
                <button key={c.no} type="button" className="ab-sheet-row" style={{opacity:rp,transform:`translateY(${((1-rp)*34).toFixed(0)}px)`}}
                  onClick={()=>{const el=document.getElementById(`ab-ch-${i}`);if(!el)return;const top=el.getBoundingClientRect().top+scrollY;scrollTo({top:top+Math.max(0,el.offsetHeight-innerHeight)*.9,behavior:"smooth"});}}>
                  <sup>{c.no}</sup><span className="ab-sheet-row-label">{c.label}</span>
                  <span className="ab-sheet-row-title">{c.title.replaceAll("*","")}</span><i aria-hidden>↓</i>
                </button>);})}
            </div>
            <div className="ab-sheet-bottom" style={{ opacity: seg(transP, .72, .92),
              transform: `translateY(${((1 - easeOut(seg(transP, .72, .92))) * 24).toFixed(0)}px)` }}>
              <div className="ab-trans-sheet-index">
                {CHAPTERS.map(c => <span key={c.no}><sup>{c.no}</sup>{" "}{c.label}</span>)}
              </div>
              <p className="ab-sheet-scroll">keep scrolling — the notes read themselves ↓</p>
            </div>
          </div>
          <p className="ab-trans-meta" aria-hidden style={{ opacity: (1 - seg(transP, .52, .7)) }}>
            <span>{String(Math.round(transP * 100)).padStart(3, "0")}%</span><span>keep scrolling ↓</span></p>
        </div>
      </div>
      <section className="ab2" id="about" ref={aboutRef} aria-label="About Gurkamalpreet Singh"
        data-chapter={activeChapter}
        style={{ ["--ap" as string]: aboutP, ["--stretch" as string]: stretch }}>
        <div className="ab2-grid">
          <aside className="ab2-cardwrap">
            <div className="ab2-card">
              <div className="ab2-card-top">
                <span className="ab2-card-badge">GS<i>.</i></span>
                <span className="ab2-card-status"><i /> open to work</span>
              </div>
              <p className="ab2-card-name">Gurkamalpreet<br /><em>Singh.</em></p>
              <p className="ab2-card-role">Software Engineer<br />B.E. CSE · Cloud Computing · 2026</p>
              <div className="ab2-desk" key={activeChapter}>
                <p className="ab2-desk-no" aria-hidden>{CHAPTERS[activeChapter].no}</p>
                <p className="ab2-desk-note">{DESK[activeChapter].note}</p>
                <pre className="ab2-desk-code">{DESK[activeChapter].lines.map((l, i) => <span key={i} style={{ ["--li" as string]: i }}>{l || " "}</span>)}</pre>
              </div>

              <div className="ab2-receipts">
                <p className="ab2-receipts-k">receipts</p>
                <a href={GYM} target="_blank" rel="noreferrer"><span>gym system</span><em>live ↗</em></a>
                <p><span>B.E. CSE · cloud</span><em>2026</em></p>
                <p><span>based in India</span><em>remote</em></p>
                <p><span>status</span><em>open to work</em></p>
              </div>
              <div className="ab2-focus">
                <p className="ab2-focus-k"><i aria-hidden /> currently — open to work <em>2026</em></p>
                <p className="ab2-focus-title">First team.<br /><em>Real product work.</em></p>
                <p className="ab2-focus-note" key={activeChapter}>
                  <span>reading {CHAPTERS[activeChapter].no} · {CHAPTERS[activeChapter].label}</span>
                  {FOCUS[activeChapter]}
                </p>
                <div className="ab2-focus-chips" aria-label="Core stack — tap a tool to see it in the stack section">
                  {FOCUS_CHIPS.map(name => (
                    <button key={name} type="button" onClick={() => {
                      const item = STACK.flatMap(g => g.items).find(([n]) => n === name);
                      if (item) setSkill(item);
                      document.getElementById("stack")?.scrollIntoView({ behavior: "smooth" });
                    }}>{name.replace(" / Postgres", "").replace(" Computing", "")}</button>
                  ))}
                </div>
                <p className="ab2-focus-foot">Software engineer roles — frontend, full-stack, cloud. Remote from India, worldwide hours. <em>Small ships, often.</em></p>
              </div>
              <nav className="ab2-nav" aria-label="About chapters">
                {CHAPTERS.map((c, i) => (
                  <button key={c.no} aria-label={`Chapter ${c.no} — ${c.label}`} aria-current={activeChapter === i || undefined} className={activeChapter === i ? "on" : ""}
                    onClick={() => { const el=document.getElementById(`ab-ch-${i}`); if(!el) return;
                      const top=el.getBoundingClientRect().top+scrollY;
                      scrollTo({top:top+Math.max(0,el.offsetHeight-innerHeight)*.9,behavior:"smooth"}); }}>
                    <sup aria-hidden>{c.no}</sup>{" "}<span>{c.label}</span><i aria-hidden>→</i>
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
              const cp = chapterP[ci];
              const hp = easeOut(seg(cp, 0, .16));            // heading lands first
              const wp = seg(cp, .1, .88);                    // then words, one by one
              const fp = easeOut(seg(cp, .86, .985));         // tag + meter finish it
              const exit = easeOut(seg(cp, .93, 1));          // card lifts away into the next
              const words = c.body.split(" ");
              const revealed = Math.min(words.length, Math.floor(wp * words.length + .0001));
              const active = activeChapter === ci;
              return (
                <article key={c.no} id={`ab-ch-${ci}`} onPointerMove={spot}
                  style={{ ["--cp" as string]: cp, ["--hp" as string]: hp, ["--fp" as string]: fp }}
                  className={`ab2-ch ab2-ch${ci} ${active ? "active" : ""}`}>
                  <div className="ab2-ch-pin">
                    <span className="ab2-spot" aria-hidden />
                    <span className="ab2-bigword" aria-hidden>{c.label}</span>
                    <div className="ab2-ch-main" style={{
                      transform: `translateY(${(-exit * 52).toFixed(1)}px) scale(${(1 - exit * .035).toFixed(3)}) rotate(${(exit * (ci % 2 ? 1.1 : -1.1)).toFixed(2)}deg)`,
                      opacity: 1 - exit * .3 }}>
                      <p className="ab2-ch-no"><span className="ab2-badge">{c.no}</span>{" "}<span className="ab2-ch-label">{c.label}</span><i aria-hidden>✳</i><span className="ab2-ch-rule" aria-hidden /></p>
                      <h3 aria-label={c.title.replaceAll("*","")}>{c.title.split("*").map((part, i) => i % 2
                        ? <Fragment key={i}><em>{part}</em>{" "}</Fragment>
                        : part.split(" ").filter(Boolean).map((w, wi) => <Fragment key={`${i}-${wi}`}><span className="ab2-hw" style={{ ["--wi" as string]: wi }}>{w}</span>{" "}</Fragment>))}</h3>
                      <p className="ab2-body" aria-label={c.body.replaceAll("*","")}>
                        {words.map((w, wi) => {
                          const local = clamp01(wp * words.length - wi);
                          const key = w.includes("*");
                          const now = local > 0 && local < 1;
                          return <Fragment key={wi}><span aria-hidden className={`ab2-word ${key ? "key" : ""} ${now ? "now" : ""}`}
                            style={{ opacity: .13 + local * .87,
                              transform: `translateY(${((1 - local) * 18).toFixed(1)}px) rotate(${((1 - local) * 3).toFixed(2)}deg) scale(${(1 + Math.sin(local * Math.PI) * .13).toFixed(3)})`,
                              filter: `blur(${((1 - local) * 2.6).toFixed(2)}px)` }}>{w.replaceAll("*", "")}</span>{" "}</Fragment>;
                        })}
                      </p>
                      <div className="ab2-ch-foot">
                        <p className="ab2-tag">{c.tag}</p>
                        <p className="ab2-egg">{EGGS[ci]}</p>
                      </div>
                      <div className="ab2-reveal-meter" aria-hidden>
                        <span className="ab2-rm-line"><i style={{ transform: `scaleX(${wp})` }} /></span>
                        <span className="ab2-rm-count">{revealed} / {words.length} words{wp >= 1 ? (ci < 3 ? " — next card ↓" : " — done ↓") : " — keep scrolling"}</span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
        <div className="ab2-endzone">
          <span className="ab2-end-ghost" aria-hidden>desk</span>
          <span className="ab2-end-ring" aria-hidden />
          <span className="ab2-end-doodle d1" aria-hidden>✳</span>
          <span className="ab2-end-doodle d2" aria-hidden>&lt;/&gt;</span>
          <span className="ab2-end-doodle d3" aria-hidden>↗</span>
          <span className="ab2-end-doodle d4" aria-hidden>{ }</span>
          <div className="ab2-facts" aria-label="Quick facts — click to flip">
            {FACTS.map(([k, v, back], i) => (
              <button key={k} style={{ ["--fi" as string]: i }} className={`ab2-fact ${factFlip.includes(i) ? "flipped" : ""}`}
                onPointerMove={tilt} onPointerLeave={untilt}
                aria-label={factFlip.includes(i) ? `${k}: ${back} Activate to flip back.` : `${k}: ${v}. Activate to flip for more.`}
                aria-expanded={factFlip.includes(i)} onClick={() => setFactFlip(f => f.includes(i) ? f.filter(x => x !== i) : [...f, i])}>
                <span className="ab2-fact-in" aria-hidden>
                  {factFlip.includes(i) ? (
                  <span key="back" className="ab2-fact-face ab2-fact-back">
                    <span className="ab2-fact-shine" aria-hidden />
                    <span className="ab2-fact-no" aria-hidden>0{i+1}</span>
                    <em>{k} — behind it</em><span className="ab2-fact-val">{back}</span>
                    <i aria-hidden><span>back</span><b>↩</b></i>
                  </span>) : (
                  <span key="front" className="ab2-fact-face">
                    <span className="ab2-fact-shine" aria-hidden />
                    <span className="ab2-fact-stamp" aria-hidden>{["✳","◎","↗","●"][i]}</span>
                    <span className="ab2-fact-no" aria-hidden>0{i+1}</span>
                    <em>{k}</em><span className="ab2-fact-val">{v}</span>
                    <i aria-hidden><span>flip</span><b>↻</b></i>
                  </span>)}
                </span>
              </button>
            ))}
          </div>
          <div className="ab2-termwrap pw-reveal">
            <span className="ab2-desk-arrow" aria-hidden>⤵</span>
            <button type="button" className="ab2-sticky s1" onClick={() => runTerm("cat")}>
              <span>desk note</span>ask the cat first.
            </button>
            <button type="button" className="ab2-sticky s2" onClick={() => runTerm("flagship")}>
              <span>proof</span>the flagship is live ↗
            </button>
            <div className="ab2-end">
              <p className="ab2-end-k"><span>#03</span><i aria-hidden /><span>#04</span> about, done</p>
              <p className="ab2-end-title" aria-label="Questions? Ask the desk.">
                <span aria-hidden>{"Questions?".split("").map((ch, i) => <span key={i} className="ab2-end-ch" style={{ ["--ci" as string]: i }}>{ch}</span>)}</span>{" "}
                <em aria-hidden>{"Ask the desk.".split(" ").map((w, i) => <span key={i} className="ab2-end-word" style={{ ["--wi" as string]: i }}>{w}{i < 2 ? "\u00a0" : ""}</span>)}</em>
              </p>
              <p className="ab2-end-note">A small terminal, because world one was a terminal. Type <button type="button" onClick={() => runTerm("help")}>help</button>, or tap a command — it answers with the short version of everything above.</p>
              <div className="ab2-end-meta" aria-hidden>
                <span>04 facts</span><span>06 commands</span><span>01 cat on duty</span>
              </div>
              <a className="ab2-end-link" href="#stack" onPointerMove={magnet} onPointerLeave={unmagnet}>
                <span>then see the tools</span><b aria-hidden>↓</b>
              </a>
            </div>
            <div className="ab2-term" aria-label="Mini terminal" onPointerMove={tilt} onPointerLeave={untilt}>
              <span className="ab2-term-scan" aria-hidden />
              <p className="ab2-term-head"><i /><i /><i /> about — mini terminal <span>try: whoami · flagship · cat</span></p>
              <div className="ab2-term-out" aria-live="polite" ref={termOutRef}>{term.map((l, i) => <p key={`${i}-${l}`} className={l.startsWith("guest@") ? "cmd" : "out"}>{l}</p>)}</div>
              <label className="ab2-term-row"><span>guest@about:~$</span>
                <input value={termIn} onChange={e => setTermIn(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") runTerm();
                    else if (e.key === "ArrowUp") { e.preventDefault(); const n = Math.min(histIdx + 1, termHist.length - 1); if (n >= 0) { setHistIdx(n); setTermIn(termHist[n]); } }
                    else if (e.key === "ArrowDown") { e.preventDefault(); const n = histIdx - 1; setHistIdx(n); setTermIn(n >= 0 ? termHist[n] : ""); } }}
                  placeholder="help" aria-label="Type a command, try help" />
                <b className="ab2-term-caret" aria-hidden />
              </label>
              <div className="ab2-term-chips">
                {["help","whoami","flagship","cat"].map(c=>(
                  <button key={c} type="button" onClick={()=>runTerm(c)}>$ {c}</button>))}
              </div>
            </div>
            <div className="ab2-term-paws" aria-hidden>{[0,1,2,3,4,5,6,7].map(i => <i key={i} style={{ ["--pi" as string]: i }} />)}</div>
          </div>
          <a className="ab2-next-strip" href="#stack" aria-label="Continue to section 04, the stack">
            <span className="ab2-next-viewport" aria-hidden>
              <span className="ab2-next-track">
                {[0,1].map(copy => <span key={copy} className="ab2-next-copy">
                  {["next — #04 stack","tools with a job each","click a tool","no percentages","cat approved"].map(t => <span key={t}>{t}<b>✳</b></span>)}
                </span>)}
              </span>
            </span>
            <span className="ab2-next-arrow" aria-hidden>↓</span>
          </a>
        </div>
      </section>

      <section className="pw-stack" id="stack" aria-label="Stack and skills">
        <span className="pw-ghost" aria-hidden>STACK</span>
        <span className="pw-float pf1" aria-hidden>✳</span><span className="pw-float pf2" aria-hidden>&lt;/&gt;</span><span className="pw-float pf3" aria-hidden>●</span>
        <p className="pw-kicker pw-reveal">SECTION #04 · STACK — CLICK A TOOL</p>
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
        <p className="pw-kicker pw-reveal">SECTION #05 · CREDENTIALS</p>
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
        <p className="pw-kicker pw-reveal">SECTION #06 · PROJECTS — CLICK A CARD TO FLIP IT</p>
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
