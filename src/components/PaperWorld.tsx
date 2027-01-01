"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import "./paper-fix.css";

const GYM = "https://gym-v2-five.vercel.app";
const GITHUB = "https://github.com/Gurkamxl";

type Tool = { name: string; logo: string; color: string; job: string; detail: string; used: string };
type ToolGroup = { cat: string; note: string; accent: string; tools: Tool[] };
const STACK: ToolGroup[] = [
  { cat: "Frontend", note: "what people actually touch", accent: "#b3401e", tools: [
    { name: "HTML5", logo: "html5", color: "#e34f26", job: "Structure", detail: "Semantic pages screen readers and search engines can actually read.", used: "every page here" },
    { name: "CSS3", logo: "css3", color: "#1572b6", job: "Layout", detail: "Grid, custom properties and scroll-scrubbed motion — most of this site.", used: "this portfolio" },
    { name: "JavaScript", logo: "js", color: "#d9a400", job: "Interaction", detail: "The language of the browser. Everything you can poke on this page.", used: "terminal + games" },
    { name: "TypeScript", logo: "ts", color: "#3178c6", job: "Typed code", detail: "Catches mistakes before users do. Most of what I ship is written in it.", used: "gym system" },
    { name: "React", logo: "react", color: "#0e7c9c", job: "UI pieces", detail: "Interfaces built from small reusable pieces, each with one job.", used: "gym console" },
    { name: "Next.js", logo: "next", color: "#211a13", job: "Framework", detail: "Routing, server rendering and deployment handled — this site runs on it.", used: "portfolio + gym" },
    { name: "Tailwind CSS", logo: "tailwind", color: "#0e7490", job: "Styling", detail: "Styling at the speed of thought, without a pile of one-off CSS files.", used: "product UI" },
  ]},
  { cat: "Backend", note: "the machinery behind the screen", accent: "#5b4a8a", tools: [
    { name: "Node.js", logo: "node", color: "#3c873a", job: "Server & APIs", detail: "JavaScript on the server — APIs, auth, the machinery behind the interface.", used: "gym APIs" },
    { name: "Express", logo: "express", color: "#57452f", job: "API routes", detail: "Small, honest server routes: request in, answer out, no ceremony.", used: "API work" },
    { name: "REST APIs", logo: "rest", color: "#5b4a8a", job: "Contracts", detail: "Clean endpoints with predictable shapes — the contract between screen and server.", used: "gym + portfolio" },
    { name: "Python", logo: "python", color: "#b8860b", job: "Familiar", detail: "Scripting and problem-solving basics. Familiar, growing — not dressed up as expertise.", used: "learning" },
  ]},
  { cat: "Data", note: "where the truth lives", accent: "#1d6f5f", tools: [
    { name: "PostgreSQL", logo: "postgres", color: "#336791", job: "Database", detail: "Members, payments, bookings — precise questions, exact answers.", used: "gym records" },
    { name: "Supabase", logo: "supabase", color: "#1a9e6b", job: "Database + auth", detail: "Database, auth and storage in one place. The gym system runs on it.", used: "gym system" },
    { name: "SQL", logo: "sql", color: "#8a5a12", job: "Queries", detail: "Asking the database exact questions and getting exact answers back.", used: "gym records" },
    { name: "MySQL", logo: "mysql", color: "#00758f", job: "Familiar", detail: "The other relational workhorse — schemas, joins and indexes, familiar ground.", used: "coursework + practice" },
    { name: "MongoDB", logo: "mongo", color: "#3f9142", job: "Learning", detail: "Document data when tables are the wrong shape. Learning it properly, labelled as such.", used: "learning" },
  ]},
  { cat: "Cloud", note: "where products live", accent: "#a03d1c", tools: [
    { name: "Cloud Computing", logo: "cloud", color: "#4a7fa5", job: "Specialisation", detail: "My degree specialisation — deploying, scaling and keeping things up.", used: "B.E. specialisation" },
    { name: "Vercel", logo: "vercel", color: "#211a13", job: "Hosting", detail: "Where my projects go live. Push code, get a URL, watch it deploy.", used: "live sites" },
    { name: "AWS", logo: "aws", color: "#e47911", job: "Cloud basics", detail: "Cloud fundamentals from the degree specialisation — compute, storage, deploying with intent.", used: "B.E. specialisation" },
    { name: "Linux", logo: "linux", color: "#57452f", job: "Shell & servers", detail: "The terminal is home turf: files, processes, permissions, servers that stay up.", used: "daily shell" },
    { name: "Docker", logo: "docker", color: "#1d63ed", job: "Learning", detail: "Containers and CI/CD basics — familiar, learning in the open, not pretending expertise.", used: "learning now" },
    { name: "GitHub Actions", logo: "actions", color: "#2088ff", job: "CI/CD · learning", detail: "Automated checks on every push, so broken code never reaches a visitor.", used: "learning" },
  ]},
  { cat: "Motion & Tools", note: "how it moves, how it ships", accent: "#8a5a12", tools: [
    { name: "Three.js", logo: "three", color: "#211a13", job: "3D in browser", detail: "Real 3D in the browser — the studio cat in the hero, for one.", used: "hero cat" },
    { name: "GSAP", logo: "gsap", color: "#5a9e06", job: "Animation", detail: "Motion with intent: entrances, scroll stories, things that answer your hand.", used: "motion work" },
    { name: "Git", logo: "git", color: "#f05033", job: "Version control", detail: "Every change tracked, every mistake reversible.", used: "daily" },
    { name: "GitHub", logo: "github", color: "#211a13", job: "Code home", detail: "Public where it should be — proof, not promises. Sellable code stays private.", used: "github.com/Gurkamxl" },
    { name: "VS Code", logo: "vscode", color: "#007acc", job: "Editor", detail: "Where the code actually gets written, debugged and shipped from.", used: "daily" },
    { name: "Postman", logo: "postman", color: "#ff6c37", job: "API testing", detail: "Poking APIs before users do — requests, responses, edge cases.", used: "API checks" },
  ]},
];
const ALL_TOOLS = STACK.flatMap(g => g.tools);
type ToolFilter = "all" | "live" | "learning";
const isLearning = (t: Tool) => /learning|familiar/i.test(`${t.job} ${t.used}`);
const toolMatches = (t: Tool, f: ToolFilter) => f === "all" || (f === "learning" ? isLearning(t) : !isLearning(t));

/* Recognisable logo marks, drawn locally as inline SVG (no hotlinks). */
function ToolLogo({ logo, color }: { logo: string; color: string }) {
  const t = { fontFamily: "var(--font-archivo),sans-serif", fontWeight: 900 } as const;
  switch (logo) {
    case "html5": return <svg viewBox="0 0 48 48" aria-hidden><path d="M8 4h32l-3 36-13 4-13-4z" fill={color}/><path d="M24 8v32l10.5-3L37 8z" fill="#000" opacity=".14"/><text x="24" y="33" textAnchor="middle" fontSize="21" fill="#fff" style={t}>5</text></svg>;
    case "css3": return <svg viewBox="0 0 48 48" aria-hidden><path d="M8 4h32l-3 36-13 4-13-4z" fill={color}/><path d="M24 8v32l10.5-3L37 8z" fill="#000" opacity=".14"/><text x="24" y="33" textAnchor="middle" fontSize="21" fill="#fff" style={t}>3</text></svg>;
    case "js": return <svg viewBox="0 0 48 48" aria-hidden><rect x="5" y="5" width="38" height="38" rx="4" fill="#f7df1e"/><text x="35" y="38" textAnchor="end" fontSize="17" fill="#211a13" style={t}>JS</text></svg>;
    case "ts": return <svg viewBox="0 0 48 48" aria-hidden><rect x="5" y="5" width="38" height="38" rx="4" fill={color}/><text x="35" y="38" textAnchor="end" fontSize="17" fill="#fff" style={t}>TS</text></svg>;
    case "react": return <svg viewBox="0 0 48 48" aria-hidden fill="none" stroke="#149eca" strokeWidth="2.4"><circle cx="24" cy="24" r="3.4" fill="#149eca" stroke="none"/><ellipse cx="24" cy="24" rx="19" ry="7.6"/><ellipse cx="24" cy="24" rx="19" ry="7.6" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="19" ry="7.6" transform="rotate(120 24 24)"/></svg>;
    case "next": return <svg viewBox="0 0 48 48" aria-hidden><circle cx="24" cy="24" r="20" fill="#211a13"/><path d="M17 33V15l15 18V15" stroke="#f7efdb" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>;
    case "tailwind": return <svg viewBox="0 0 48 48" aria-hidden fill="#38bdf8"><path d="M14.5 14.5c1.9-3.9 5-5.9 9.5-5.9 7 0 8 5.3 11.5 6.1 2.3.6 4.5-.1 6.5-2-1.9 3.9-5 5.9-9.5 5.9-7 0-8-5.3-11.5-6.1-2.3-.6-4.5.1-6.5 2z"/><path d="M5.5 27.5c1.9-3.9 5-5.9 9.5-5.9 7 0 8 5.3 11.5 6.1 2.3.6 4.5-.1 6.5-2-1.9 3.9-5 5.9-9.5 5.9-7 0-8-5.3-11.5-6.1-2.3-.6-4.5.1-6.5 2z"/></svg>;
    case "node": return <svg viewBox="0 0 48 48" aria-hidden><path d="M24 3l18 10.5v21L24 45 6 34.5v-21z" fill={color}/><path d="M24 3l18 10.5v21L24 45z" fill="#000" opacity=".16"/><path d="M24 9.5l12.5 7.3v14.4L24 38.5 11.5 31.2V16.8z" fill="none" stroke="#fff" strokeWidth="1.6" opacity=".55"/><text x="24" y="29.5" textAnchor="middle" fontSize="11" letterSpacing="-.4" fill="#fff" style={t}>node</text></svg>;
    case "postgres": return <svg viewBox="0 0 48 48" aria-hidden><circle cx="24" cy="24" r="20" fill={color}/><path d="M31 12c5 1 8 5 8 10 0 3-1 5-2 7l3 6h-5l-2-4c-1 2-3 3-6 3-6 0-11-5-11-11 0-7 6-12 15-11z" fill="#f7efdb"/><circle cx="29" cy="21" r="2" fill={color}/><path d="M20 30c-3 1-5 4-5 7" stroke="#f7efdb" strokeWidth="3" fill="none" strokeLinecap="round"/></svg>;
    case "supabase": return <svg viewBox="0 0 48 48" aria-hidden><path d="M27 4L10 27h11l-3 17L38 19H26z" fill="#3ecf8e"/><path d="M27 4L10 27h11l6-23z" fill="#1a9e6b"/></svg>;
    case "cloud": return <svg viewBox="0 0 48 48" aria-hidden><path d="M15 38a9 9 0 1 1 1.6-17.8A12 12 0 0 1 39 25a7.5 7.5 0 0 1-2 13z" fill="none" stroke={color} strokeWidth="3.4" strokeLinejoin="round"/><path d="M24 33V22m0 0l-4 4m4-4l4 4" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>;
    case "vercel": return <svg viewBox="0 0 48 48" aria-hidden><path d="M24 9l19 30H5z" fill="#211a13"/></svg>;
    case "three": return <svg viewBox="0 0 48 48" aria-hidden stroke="#211a13" strokeWidth="2.2" strokeLinejoin="round"><path d="M24 4l17 10-17 10L7 14z" fill="#f7efdb"/><path d="M7 14l17 10v20L7 34z" fill="#d8c9a3"/><path d="M41 14L24 24v20l17-10z" fill="#211a13"/><path d="M24 14l8.5 5L24 24l-8.5-5z" fill="#b3401e"/><path d="M15.5 29l8.5 5v10l-8.5-5z" fill="#efe5cf"/><path d="M32.5 29L24 34v10l8.5-5z" fill="#57452f"/></svg>;
    case "gsap": return <svg viewBox="0 0 48 48" aria-hidden><g fill="#88ce02"><ellipse cx="24" cy="11" rx="5.2" ry="10" transform="rotate(0 24 24)"/><ellipse cx="24" cy="11" rx="5.2" ry="10" transform="rotate(45 24 24)"/><ellipse cx="24" cy="11" rx="5.2" ry="10" transform="rotate(90 24 24)"/><ellipse cx="24" cy="11" rx="5.2" ry="10" transform="rotate(135 24 24)"/><ellipse cx="24" cy="11" rx="5.2" ry="10" transform="rotate(180 24 24)"/><ellipse cx="24" cy="11" rx="5.2" ry="10" transform="rotate(225 24 24)"/><ellipse cx="24" cy="11" rx="5.2" ry="10" transform="rotate(270 24 24)"/><ellipse cx="24" cy="11" rx="5.2" ry="10" transform="rotate(315 24 24)"/></g><circle cx="24" cy="24" r="5" fill="#211a13"/><circle cx="24" cy="24" r="2" fill="#f7efdb"/></svg>;
    case "git": return <svg viewBox="0 0 48 48" aria-hidden><rect x="11" y="11" width="26" height="26" rx="5" transform="rotate(45 24 24)" fill={color}/><circle cx="18" cy="30" r="3.2" fill="#fff"/><circle cx="18" cy="18" r="3.2" fill="#fff"/><circle cx="31" cy="24" r="3.2" fill="#fff"/><path d="M18 27v-6m0 3c5 0 6-1 10 0" stroke="#fff" strokeWidth="2.6" fill="none"/></svg>;
    case "docker": return <svg viewBox="0 0 48 48" aria-hidden><path d="M6 30h36l-4 8H14z" fill={color}/><rect x="12" y="20" width="7" height="7" fill={color}/><rect x="21" y="20" width="7" height="7" fill={color}/><rect x="21" y="11" width="7" height="7" fill={color}/><rect x="30" y="20" width="7" height="7" fill={color}/></svg>;
    case "github": return <svg viewBox="0 0 48 48" aria-hidden><path d="M24 4a20 20 0 0 0-6.3 39c1 .2 1.4-.4 1.4-1v-5.2c-5.6 1.2-6.8-2.7-6.8-2.7-.9-2.3-2.2-3-2.2-3-1.8-1.2.1-1.2.1-1.2 2 .1 3.1 2.1 3.1 2.1 1.8 3.1 4.7 2.2 5.9 1.7.2-1.3.7-2.2 1.3-2.7-4.4-.5-9-2.2-9-9.8 0-2.2.8-3.9 2-5.3-.2-.5-.9-2.5.2-5.2 0 0 1.6-.5 5.4 2a18.6 18.6 0 0 1 9.8 0c3.8-2.5 5.4-2 5.4-2 1.1 2.7.4 4.7.2 5.2 1.3 1.4 2 3.1 2 5.3 0 7.6-4.6 9.3-9 9.8.7.6 1.3 1.8 1.3 3.6v5.3c0 .6.4 1.2 1.4 1A20 20 0 0 0 24 4z" fill="#211a13"/></svg>;
    case "express": return <svg viewBox="0 0 48 48" aria-hidden><rect x="5" y="9" width="38" height="30" rx="5" fill="#211a13"/><text x="24" y="31" textAnchor="middle" fontSize="15" fill="#f7efdb" style={t}>ex</text></svg>;
    case "rest": return <svg viewBox="0 0 48 48" aria-hidden fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 15h24M25 8l7 7-7 7"/><path d="M41 33H17M23 26l-7 7 7 7"/></svg>;
    case "python": return <svg viewBox="0 0 48 48" aria-hidden><path d="M24 4c6 0 10 3 10 8v8H14v-8c0-5 4-8 10-8z" fill="#3776ab"/><path d="M24 44c-6 0-10-3-10-8v-8h20v8c0 5-4 8-10 8z" fill="#ffd343"/><circle cx="19" cy="11" r="2.4" fill="#fff"/><circle cx="29" cy="37" r="2.4" fill="#211a13"/></svg>;
    case "sql": return <svg viewBox="0 0 48 48" aria-hidden><ellipse cx="24" cy="11" rx="16" ry="6" fill={color}/><path d="M8 11v26c0 3.3 7.2 6 16 6s16-2.7 16-6V11c0 3.3-7.2 6-16 6S8 14.3 8 11z" fill={color} opacity=".72"/><path d="M8 24c0 3.3 7.2 6 16 6s16-2.7 16-6" fill="none" stroke="#f7efdb" strokeWidth="2.4"/></svg>;
    case "mysql": return <svg viewBox="0 0 48 48" aria-hidden><circle cx="24" cy="24" r="20" fill="#e8f2f7"/><path d="M10 30c6-11 16-16 27-13-3 2-4 4-4 7 3-1 5 0 6 1-5 8-14 12-23 10l3 5H13l2-5c-2-1-4-3-5-5z" fill={color}/><circle cx="31" cy="22" r="2" fill="#fff"/></svg>;
    case "mongo": return <svg viewBox="0 0 48 48" aria-hidden><path d="M24 3c7 8 11 15 11 23a11 11 0 1 1-22 0c0-8 4-15 11-23z" fill="#47a248"/><path d="M24 12v30" stroke="#1d4d1f" strokeWidth="3" strokeLinecap="round"/></svg>;
    case "aws": return <svg viewBox="0 0 48 48" aria-hidden><text x="24" y="26" textAnchor="middle" fontSize="16" fill="#211a13" style={t}>aws</text><path d="M9 31c9 6 21 6 30-1" fill="none" stroke="#ff9900" strokeWidth="3.6" strokeLinecap="round"/><path d="M34 26l6 3-5 4" fill="none" stroke="#ff9900" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
    case "linux": return <svg viewBox="0 0 48 48" aria-hidden><ellipse cx="24" cy="25" rx="14" ry="19" fill="#211a13"/><ellipse cx="24" cy="31" rx="9" ry="12" fill="#f7efdb"/><circle cx="19" cy="16" r="2.6" fill="#fff"/><circle cx="29" cy="16" r="2.6" fill="#fff"/><path d="M20 21h8l-4 4z" fill="#f5b301"/><path d="M13 43h9M26 43h9" stroke="#f5b301" strokeWidth="4" strokeLinecap="round"/></svg>;
    case "actions": return <svg viewBox="0 0 48 48" aria-hidden><circle cx="24" cy="24" r="19" fill={color}/><path d="M19 15l15 9-15 9z" fill="#fff"/></svg>;
    case "vscode": return <svg viewBox="0 0 48 48" aria-hidden><path d="M34 5L15 19l-6-5-5 3v14l5 3 6-5 19 14 7-3V8z" fill={color}/><path d="M15 19l10 5-10 5M34 5v38l-9-7V12z" fill="#fff" opacity=".28"/></svg>;
    case "postman": return <svg viewBox="0 0 48 48" aria-hidden><circle cx="24" cy="24" r="20" fill={color}/><path d="M15 33c7-1 16-8 18-18-10 2-17 11-18 18z" fill="#fff"/><circle cx="29" cy="19" r="3" fill={color}/><path d="M15 33l-3 6 7-3" fill="#fff"/></svg>;
    default: return <svg viewBox="0 0 48 48" aria-hidden><circle cx="24" cy="24" r="18" fill={color}/></svg>;
  }
}

const FACTS: [string, string, string][] = [
  ["Degree", "B.E. CSE, Cloud Computing — Chandigarh University, 2026", "Cloud first: deploy it, scale it, keep it up."],
  ["Based", "Punjab, India · working remote, worldwide", "IST clock, worldwide hours. Async by default."],
  ["Flagship", "Gym management system — live", "Members, payments, bookings — one working console."],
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
  { note: "the short version, in code", lines: ["const me = {", "  degree: \"B.E. CSE, cloud — CU 2026\",", "  based: \"Punjab, India (IST)\",", "  works: \"remote, worldwide\",", "  ships: true,", "};"] },
  { note: "not a mockup — a running product", lines: ["$ gym-console --status", "members    ok", "payments   ok", "bookings   ok", "owner + receptionist roles", "public gym website  live"] },
  { note: "my rules for motion, taped to the wall", lines: ["[x] guides the eye", "[x] explains the system", "[x] rewards curiosity", "[ ] decoration for its own sake", "", "if it does none of the above,", "delete it."] },
  { note: "what is on the desk right now", lines: ["now:", "  - this portfolio", "  - concepts -> live products", "  - first tech role / first team", "", "status: open to work"] },
];

const FOCUS = [
  "Cloud graduate, product builder — database to interface, one pair of hands.",
  "Proof over promises: the flagship is live, and the demo link is right there.",
  "Motion with a job. Clean surfaces, honest labels, no decoration debt.",
  "Open to any tech seat — frontend, full-stack, cloud, DevOps — where shipping is the job.",
];
const FOCUS_CHIPS = ["TypeScript", "React", "Next.js", "Node.js", "Supabase", "Cloud"];

const CAT_LINES = [
  "Paper world. Mind the ink, it is still wet.",
  "Click a skill. He wrote the explanations himself.",
  "No photo here. The monogram has better posture.",
  "Projects below. One live flagship, concepts labelled.",
  "Scroll on — projects flip. I checked. Twice.",
];

type Project = { name: string; status: string; line: string; back: string; feats: string[]; stack: string; href?: string; live?: boolean; evidence?: string[] };
const PROJECTS: Project[] = [
  { name: "Gym Management System", status: "Live · flagship", line: "Members, payments, bookings — one console for independent gyms.",
    back: "The real one. A full product a gym owner runs their business on: member records, plans, payments, class bookings, a public gym website and an owner console. Built to be sold, priced and used — not a demo screenshot.",
    feats: ["Owner + receptionist roles", "Payments & plans", "Classes & bookings", "Public gym website"],
    stack: "Next.js · Supabase · Vercel", href: GYM, live: true,
    evidence: ["Architecture: public gym site + owner console, one shared app with per-gym data separation", "Workflow: enquiry → member → plan → payment → class booking", "Evidence: live demo, role-based access, owner-editable prices and sections", "Deployed on Vercel with Supabase data — open it and run the flow"] },
  { name: "This Portfolio", status: "Live · you are here", line: "A terminal, a 3D hero, paper, retro — one site, several worlds.",
    back: "The site you are standing in. Typed commands in world one, kinetic type and a 3D studio cat in world two, this paper section, flip-card projects, a retro arcade. The portfolio is itself the proof of range.",
    feats: ["Working terminal", "Three.js hero", "Scroll sentence", "Easter eggs everywhere"],
    stack: "Next.js · Three.js · GSAP", href: GITHUB, live: true,
    evidence: ["Second live build: the site itself — terminal, 3D machine, paper sections, retro arcade", "Source on GitHub; motion, accessibility and mobile passes shipped iteratively"] },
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


/* Projects stage meta: accent, glyph, and the direction each project
   flies in from — [x vw, y vh, rotateZ, rotateY, startScale, rotateX].
   Every project enters differently; none simply scrolls up or sideways. */
const PROJ_META: { a: string; g: string; short: string; v: [number, number, number, number, number, number] }[] = [
  { a: "#e8a33d", g: "GYM", short: "Gym System", v: [0, 4, 0, 0, .2, 18] },        // deep-centre zoom
  { a: "#8ec07c", g: "GS.", short: "Portfolio", v: [-13, -15, -16, 42, .5, -8] },  // top-left spiral
  { a: "#d3869b", g: "✂", short: "Salon Booking", v: [13, 15, 9, -52, .55, 6] },   // bottom-right flip
  { a: "#83a598", g: "₹", short: "Invoices", v: [-14, 2, -6, 62, .58, -10] },      // left barrel roll
  { a: "#fabd2f", g: "✉", short: "Enquiries", v: [14, -12, 8, -34, .55, 34] },     // right drop
  { a: "#fe8019", g: "🍽", short: "Restaurant", v: [0, -16, -3, 0, .66, -62] },     // top unfold
  { a: "#b8bb26", g: "✎", short: "Coaching", v: [4, 16, 11, -30, .58, 8] },        // bottom rise + rotate
  { a: "#83a598", g: "⌂", short: "Rentals", v: [-12, 14, -13, 48, .55, 5] },       // bottom-left diagonal
  { a: "#d3869b", g: "▦", short: "Inventory", v: [13, 13, 13, -48, .55, -5] },     // bottom-right diagonal
  { a: "#8ec07c", g: "+", short: "Doctor", v: [12, -15, 17, -44, .5, 9] },         // top-right spiral
  { a: "#fabd2f", g: "🎟", short: "Tickets", v: [-5, -11, -8, 104, .52, -12] },          // spin-in flip
];
const PROJ_INTRO = 1.5;    // vh of scroll for the tools -> stage handover
const PROJ_BEAT = .58;    // vh of scroll per project
const PROJ_OUTRO = .75;    // vh of scroll shelving the last build into Retro
const easeInOut = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

const CHAPTERS: { no: string; label: string; title: string; body: string; tag: string }[] = [
  { no: "01", label: "who", title: "Engineer first, *decorator never.*",
    body: "I am Gurkamalpreet Singh, a software engineer from Punjab, India. B.E. in Computer Science, specialised in *Cloud Computing* — Chandigarh University, class of 2026. Fresher, open to any tech role — and the proof here is shipped, live work. I build products end to end, database to interface, and I would rather ship one real thing than describe ten imaginary ones.",
    tag: "Punjab, India · remote, worldwide" },
  { no: "02", label: "proof", title: "The proof is *already live.*",
    body: "A gym management system that independent gyms can run members, payments, classes and bookings on — owner console, receptionist roles, public gym website, the whole machine. Not a screenshot. Not a mockup. A product built to be *sold and used.*",
    tag: "flagship · live" },
  { no: "03", label: "how", title: "Motion that *earns its place.*",
    body: "Every animation here has a job: guide the eye, explain the system, reward curiosity. Terminal first, then kinetic type, then paper, then retro — you typed your way in. That was not a gimmick. That was the *introduction.*",
    tag: "database → interface" },
  { no: "04", label: "now", title: "Building in public, *shipping often.*",
    body: "Right now: turning concept builds into live ones, and looking for a first tech role — frontend, full-stack, cloud or DevOps — or clients who want products with this much care in them. Honest labels, real users, *nothing decorative without a job.*",
    tag: "available for work" },
];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

export default function PaperWorld() {
  const [skill, setSkill] = useState<Tool>(ALL_TOOLS.find(t => t.name === "React") ?? ALL_TOOLS[0]);
  const [catTool, setCatTool] = useState(0);
  const [flipped, setFlipped] = useState<number | null>(null);
  const [catIdx, setCatIdx] = useState(0);
  const [factFlip, setFactFlip] = useState<number[]>([]);
  const [term, setTerm] = useState<string[]>(["guest@about:~$ type help"]);
  const [termIn, setTermIn] = useState("");
  const [termHist, setTermHist] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [activeChapter, setActiveChapter] = useState(0);
  const [projS, setProjS] = useState(0);
  const projRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const transRef = useRef<HTMLDivElement>(null);
  const termOutRef = useRef<HTMLDivElement>(null);
  const termInRef = useRef<HTMLInputElement>(null);
  const [transP, setTransP] = useState(0);
  const [aboutP, setAboutP] = useState(0);
  const [chapterP, setChapterP] = useState<number[]>([0,0,0,0]);
  const [toolFilter, setToolFilter] = useState<ToolFilter>("all");
  const [drawerUser, setDrawerUser] = useState<(boolean | null)[]>(STACK.map(() => null));
  const [stackUser, setStackUser] = useState(false);
  const drawersRef = useRef<HTMLDivElement>(null);
  const pointerRaf = useRef(0);

  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const els = root.querySelectorAll(".pw-reveal,.pw-cat-group,.pw-card,.ab2-facts,.ab2-termwrap,.ab2-endzone");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .04, rootMargin: "0px 0px 18% 0px" });
    els.forEach(e => io.observe(e));
    /* pause decorative animation loops in off-screen scenes */
    const scenes = root.querySelectorAll(".ab-trans,.ab2,.pw-stack,.pw-projects");
    const sio = new IntersectionObserver(es => es.forEach(e =>
      e.target.classList.toggle("pf-paused", !e.isIntersecting)), { rootMargin: "12% 0px" });
    scenes.forEach(e => sio.observe(e));
    return () => { io.disconnect(); sio.disconnect(); };
  }, []);

  useEffect(() => {
    const sec = aboutRef.current; if (!sec) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setTransP(1); setAboutP(1); setChapterP([1,1,1,1]); return; }
    let raf = 0; let lastY = scrollY; let decay = 0; let stretchV = 0; let near = false;
    const chapters = CHAPTERS.map((_, i) => document.getElementById(`ab-ch-${i}`));
    const setStretchVar = (v: number) => { stretchV = v; sec.style.setProperty("--stretch", v.toFixed(3)); };
    const update = () => {
      raf = 0;
      const v = Math.max(-1, Math.min(1, (scrollY - lastY) / 90)); lastY = scrollY;
      if (Math.abs(v) > .04) { setStretchVar(v); cancelAnimationFrame(decay);
        const fade = () => { const n = stretchV * .82; setStretchVar(Math.abs(n) > .02 ? n : 0);
          if (Math.abs(n) > .02) decay = requestAnimationFrame(fade); };
        decay = requestAnimationFrame(fade); }
      /* section 2 -> 3: pinned handoff, scrubbed end to end */
      const tr = transRef.current;
      if (tr) { const r = tr.getBoundingClientRect();
        const tp = clamp01(-r.top / Math.max(1, r.height - innerHeight));
        setTransP(prev => Math.abs(prev - tp) > .003 ? tp : prev);
        /* entry: while the pin is still rising into view, pull the
           stage up so ABOUT is composed mid-screen, never cropped
           at the bottom edge; offset eases to 0 as the pin sticks */
        tr.style.setProperty("--aboff", `${(-Math.max(0, r.top)).toFixed(1)}px`);
        tr.style.setProperty("--abpre", clamp01((innerHeight - r.top) / innerHeight).toFixed(3)); }
      /* each chapter is a tall track with a sticky card inside: the card
         scrolls in, stops (pins), and its own progress then reveals the
         words one by one before the card releases into the next one */
      const secR = sec.getBoundingClientRect();
      if (secR.bottom < -innerHeight || secR.top > innerHeight * 2) return;
      const ps = CHAPTERS.map((_, i) => { const el = chapters[i]; if (!el) return 0;
        const cr = el.getBoundingClientRect();
        return clamp01(-cr.top / Math.max(1, cr.height - innerHeight)); });
      setChapterP(prev => ps.some((v, i) => Math.abs(prev[i] - v) > .006) ? ps : prev);
      const ap = ps.reduce((a, b) => a + b, 0) / CHAPTERS.length;
      setAboutP(prev => Math.abs(prev - ap) > .003 ? ap : prev);
      let best = 0;
      CHAPTERS.forEach((_, i) => { const el = chapters[i]; if (!el) return;
        if (el.getBoundingClientRect().top <= innerHeight * .55) best = i; });
      setActiveChapter(prev => prev === best ? prev : best);
    };
    /* gated: this handler writes CSS vars + state; running it through
       the sentence (far above About) invalidated this subtree per tick */
    const onScroll = () => { if (near && !raf) raf = requestAnimationFrame(update); };
    const nearSet = new Set<Element>();
    const gate = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) nearSet.add(e.target); else nearSet.delete(e.target);
      near = nearSet.size > 0; if (near) { lastY = scrollY; onScroll(); } }), { rootMargin: "100% 0px" });
    gate.observe(sec);
    const trEl = transRef.current; if (trEl) gate.observe(trEl);
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { gate.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); cancelAnimationFrame(decay); };
  }, []);

  /* a flipped card resets the moment its project stops being the
     settled one on stage (scroll change, jump, or outro) */
  useEffect(() => {
    if (flipped === null) return;
    const b = (projS - PROJ_INTRO) / PROJ_BEAT;
    const settled = projS < PROJ_INTRO ? -1 : Math.min(PROJECTS.length - 1, Math.floor(b - .02));
    const outro = projS > PROJ_INTRO + PROJECTS.length * PROJ_BEAT + PROJ_OUTRO * .45;
    if (flipped !== settled || outro) setFlipped(null);
  }, [projS, flipped]);

  /* scroll-scrubbed progress for stack / projects */
  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const endzone = root.querySelector<HTMLElement>(".ab2-endzone");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { endzone?.style.setProperty("--ep", "1"); root.querySelector<HTMLElement>(".pw-stack")?.style.setProperty("--wp", "1"); return; }
    let raf = 0;
    const scrubSecs = [...root.querySelectorAll<HTMLElement>(".pw-stack,.pw-projects,.ab2-endzone")];
    const stackSecEl = root.querySelector<HTMLElement>(".pw-stack");
    const stackIntroEl = stackSecEl?.querySelector<HTMLElement>(".pw-stack-intro") ?? null;
    const stripEl = endzone?.querySelector<HTMLElement>(".ab2-next-strip") ?? null;
    const update = () => { raf = 0;
      scrubSecs.forEach(sec => {
        const r = sec.getBoundingClientRect();
        if (r.bottom < -innerHeight || r.top > innerHeight * 2) return;
        const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height * .55)));
        sec.style.setProperty("--sp", p.toFixed(4));
      });
      /* projects stage: scroll position in viewport-heights past the
         pin — drives the intro handover and every project's flight */
      const proj = projRef.current;
      if (proj && innerWidth >= 900) {
        const r = proj.getBoundingClientRect();
        const maxS = Math.max(0, (r.height - innerHeight) / innerHeight);
        const s = Math.min(maxS, Math.max(0, -r.top / innerHeight));
        setProjS(prev => Math.abs(prev - s) > .0015 ? s : prev);
        /* ancestor-proof pin: the stage is always position:fixed
           inset:0 (exact viewport box, no dvh, no sticky/absolute
           parking, no React-state lag) and is clipped to the part
           of the section currently intersecting the viewport,
           mutated directly on the DOM node in this scroll frame.
           Header/counter can never sit above the viewport and no
           dead strip can open below the shelf at any pause. */
        const pinEl = pinRef.current;
        if (pinEl) {
          const clipTop = Math.max(0, r.top);
          const clipBottom = Math.max(0, innerHeight - r.bottom);
          const visible = r.bottom > 0 && r.top < innerHeight;
          pinEl.style.visibility = visible ? "visible" : "hidden";
          pinEl.style.clipPath = `inset(${clipTop.toFixed(1)}px 0 ${clipBottom.toFixed(1)}px 0)`;
          /* force the pin's box onto the exact viewport top: if any
             ancestor (transform/filter/contain in some browsers)
             turns fixed into ancestor-relative, the stage drifts
             up with scroll and the header clips while a dead strip
             opens below the shelf. Measure and correct every frame. */
          if (visible) {
            const pr = pinEl.getBoundingClientRect();
            if (Math.abs(pr.top) > .5) {
              const cur = parseFloat(pinEl.dataset.corr || "0");
              const next = cur - pr.top;
              pinEl.dataset.corr = String(next);
              pinEl.style.transform = `translateY(${next.toFixed(1)}px)`;
            }
          }
        }
      } else if (pinRef.current) {
        pinRef.current.style.visibility = "";
        pinRef.current.style.clipPath = "";
      }
      /* About-end entrance: scrubbed only while the zone itself is
         arriving (top from just below the fold to the upper viewport),
         so the cascade is seen, reverses on scroll-up, and is fully
         settled once the desk is on screen. Position-derived, so a
         jump/anchor landing mid-zone shows the matching state. */
      const stackSec = stackSecEl;
      if (stackSec) {
        const r = stackSec.getBoundingClientRect();
        const wp = innerWidth < 900 ? 1 : clamp01(-r.top / Math.max(1, r.height - innerHeight));
        stackSec.style.setProperty("--wp", wp.toFixed(4));
        /* intro starts revealing while the section rises into view,
           so the sheet is never a blank page before the pin */
        stackSec.style.setProperty("--pre", clamp01((innerHeight - r.top) / innerHeight).toFixed(4));
        /* intro sheet blocks tool clicks only while it covers the bench */
        if (stackIntroEl) stackIntroEl.style.pointerEvents = wp < .3 ? "auto" : "none";
      }
      if (endzone) {
        const r = endzone.getBoundingClientRect();
        const ep = clamp01((innerHeight * .98 - r.top) / Math.max(1, innerHeight * .84));
        endzone.style.setProperty("--ep", ep.toFixed(4));
        /* desk exit: as the marquee strip leaves the top of the screen,
           the desk lifts/fades out instead of just scrolling away */
        const strip = stripEl;
        if (strip) {
          const sr = strip.getBoundingClientRect();
          const xp = clamp01((innerHeight * .42 - sr.top) / Math.max(1, innerHeight * .42));
          endzone.style.setProperty("--xp", xp.toFixed(4));
        }
      }
    };
    let near = false;
    const onScroll = () => { if (near && !raf) raf = requestAnimationFrame(update); };
    const gate = new IntersectionObserver(es => es.forEach(e => {
      near = e.isIntersecting; if (near) onScroll(); }), { rootMargin: "100% 0px" });
    gate.observe(root);
    update(); addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
    return () => { gate.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => { const el = termOutRef.current; if (el) el.scrollTop = el.scrollHeight; }, [term]);
  const runTerm = (override?: string) => {
    const cmd = (override ?? termIn).trim().toLowerCase();
    /* space-only submit: clear it and put focus back in the input */
    if (!cmd) { setTermIn(""); requestAnimationFrame(() => termInRef.current?.focus()); return; }
    const out: Record<string, string> = {
      help: "whoami · skills · flagship · contact · cat · clear",
      whoami: "Gurkamalpreet Singh — software engineer, cloud computing.",
      skills: ORBIT.join(" · "),
      flagship: "Gym management system — live at the demo link in the rail.",
      contact: "gurkamal556880@gmail.com · github.com/Gurkamxl · linkedin.com/in/gurkamal-preet-singh-410b91249",
      cat: "meow. (translation: hire him.)",
    };
    setTermHist(h => [cmd, ...h].slice(0, 30)); setHistIdx(-1);
    setTerm(t => cmd === "clear" ? [] : [...t.slice(-14), `guest@about:~$ ${cmd}`, out[cmd] ?? `unknown command: ${cmd} — try help`]);
    setTermIn("");
    requestAnimationFrame(() => termInRef.current?.focus());
  };
  const spot = (e: React.PointerEvent<HTMLElement>) => {
    if (pointerRaf.current) return;
    const el = e.currentTarget, cx = e.clientX, cy = e.clientY;
    pointerRaf.current = requestAnimationFrame(() => { pointerRaf.current = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${cx - r.left}px`);
      el.style.setProperty("--my", `${cy - r.top}px`);
      el.style.setProperty("--gx", `${Math.max(-26, Math.min(26, (cx - r.left - r.width * .82) * .12))}px`);
      el.style.setProperty("--gy", `${Math.max(-20, Math.min(20, (cy - r.top - r.height * .22) * .12))}px`);
    });
  };
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (pointerRaf.current) return;
    const el = e.currentTarget, cx = e.clientX, cy = e.clientY;
    pointerRaf.current = requestAnimationFrame(() => { pointerRaf.current = 0;
      const r = el.getBoundingClientRect();
      const x = (cx - r.left) / Math.max(1, r.width) - .5;
      const y = (cy - r.top) / Math.max(1, r.height) - .5;
      el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${cx - r.left}px`);
      el.style.setProperty("--my", `${cy - r.top}px`);
    });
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

  const toggleDrawer = (gi: number) => {
    setStackUser(true);
    setDrawerUser(prev => prev.map((v, i) => i === gi ? !(v ?? true) : v));
  };
  const stepTool = (dir: 1 | -1) => {
    const list = ALL_TOOLS.filter(t => toolMatches(t, toolFilter));
    const i = Math.max(0, list.findIndex(t => t.name === skill.name));
    const next = list[(i + dir + list.length) % list.length];
    if (next) { setSkill(next);
      drawersRef.current?.querySelector<HTMLElement>(`[data-tool="${next.name}"]`)?.focus({ preventScroll: true }); }
  };
  const onDrawerKeys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); stepTool(1); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); stepTool(-1); }
    else if (e.key === "Home" || e.key === "End") { e.preventDefault();
      const list = ALL_TOOLS.filter(t => toolMatches(t, toolFilter));
      const t = e.key === "Home" ? list[0] : list[list.length - 1];
      if (t) { setSkill(t); drawersRef.current?.querySelector<HTMLElement>(`[data-tool="${t.name}"]`)?.focus({ preventScroll: true }); } }
  };

  /* About handoff beats: ABOUT assembles, then the paper sheet rises and
     the "Hi, I'm Gurkamalpreet." intro reveals inside it — one screen,
     no plain duplicate title block below it */
  const sheetP = easeInOut(seg(transP, .3, .6));
  const wordOut = easeOut(seg(transP, .26, .46));
  const hiP = easeOut(seg(transP, .62, .82));
  const introP = easeOut(seg(transP, .72, .94));

  return (
    <div className="paperworld" ref={rootRef}>
      {/* section 2 -> 3 handoff: the sentence's dark stage holds while
          ABOUT assembles, paw prints cross, then a paper sheet rises and
          covers the screen — the About section continues on that sheet */}
      <div className="ab-trans" ref={transRef}>
        <div className="ab-trans-pin">
          <span className="ab-trans-ring" aria-hidden style={{
            transform: `translate(-50%,-50%) rotate(${(transP * 130).toFixed(0)}deg) scale(${(.82 + seg(transP, 0, .55) * .3).toFixed(2)})`,
            opacity: (.75 + seg(transP, 0, .25) * .25) * (1 - seg(transP, .24, .44)) }} />
          <p className="ab-trans-corner atl" aria-hidden style={{ opacity: `calc(var(--abpre,1) * ${(.92 * (1 - seg(transP, .24, .42))).toFixed(3)})` }}>
            section<br /><em>#03 / #07</em></p>
          <p className="ab-trans-corner atr" aria-hidden style={{ opacity: `calc(var(--abpre,1) * ${(.92 * (1 - seg(transP, .24, .42))).toFixed(3)})` }}>
            software engineer<br /><em>cloud · 2026</em></p>
          <p className="ab-trans-corner abl" aria-hidden style={{ opacity: `calc(var(--abpre,1) * ${(.92 * (1 - seg(transP, .24, .42))).toFixed(3)})` }}>
            who · proof<br /><em>how · now</em></p>
          <p className="ab-trans-corner abr" aria-hidden style={{ opacity: `calc(var(--abpre,1) * ${(.92 * (1 - seg(transP, .24, .42))).toFixed(3)})` }}>
            punjab, india → worldwide<br /><em>open to work</em></p>
          <div className="ab-trans-stage" style={{
            transform: `translateY(calc(var(--aboff,0px) + ${(-wordOut * 64).toFixed(0)}px)) scale(${(1 - wordOut * .05).toFixed(3)})`,
            opacity: `calc(var(--abpre,1) * ${(1 - wordOut).toFixed(3)})` }}>
            <p className="ab-trans-kicker">
              <span>#02</span><i style={{ transform: `scaleX(${seg(transP, .02, .24)})` }} /><span>#03</span> section three — about</p>
            <div className="ab-trans-word" aria-hidden>
              {"ABOUT".split("").map((ch, i) => <span key={i} className="ab-trans-mask"><span>{ch}</span></span>)}
              <span className="ab-trans-mask"><em>me.</em></span>
            </div>
            <p className="ab-trans-sub">four short notes, <em>read by scrolling.</em></p>
          </div>
          <span className="ab-trans-obj ato1" aria-hidden style={{ opacity: seg(transP, .22, .42) * (1 - seg(transP, .26, .44)),
            transform: `rotate(${(-14 + seg(transP, .22, .72) * 80).toFixed(0)}deg) scale(${(.4 + seg(transP, .22, .48) * .6).toFixed(2)})` }}>✳</span>
          <span className="ab-trans-obj ato2" aria-hidden style={{ opacity: seg(transP, .28, .48) * (1 - seg(transP, .26, .44)),
            transform: `translateY(${((1 - seg(transP, .28, .62)) * 46).toFixed(0)}px) rotate(${(-8 + seg(transP, .28, .72) * 22).toFixed(0)}deg)` }}>&lt;/&gt;</span>
          <span className="ab-trans-obj ato3" aria-hidden style={{ opacity: seg(transP, .34, .54) * (1 - seg(transP, .26, .44)),
            transform: `translate(${(seg(transP, .34, .72) * 54).toFixed(0)}px, ${(-seg(transP, .34, .72) * 54).toFixed(0)}px) scale(${(.5 + seg(transP, .34, .58) * .5).toFixed(2)})` }}>↗</span>
          <div className="ab-trans-notes" aria-hidden style={{ opacity: `calc(var(--abpre,1) * ${(seg(transP, .02, .16) * (1 - seg(transP, .24, .42))).toFixed(3)})`,
            transform: `translateY(calc(var(--aboff,0px) + ${((1 - easeOut(seg(transP, .02, .26))) * 40).toFixed(0)}px))` }}>
            <span className="ab-tnote tn1"><b>01 · who</b><em>engineer, Punjab → worldwide</em></span>
            <span className="ab-tnote tn2"><b>02 · proof</b><em>one flagship, already live</em></span>
            <span className="ab-tnote tn3"><b>03 · how</b><em>motion with a job</em></span>
            <span className="ab-tnote tn4"><b>04 · now</b><em>open to work — cat supervises</em></span>
          </div>
          <div className="ab-trans-paws" aria-hidden>
            {[0,1,2,3,4,5].map(i => <span key={i} className={`ab-trans-paw paw${i}`}
              style={{ opacity: seg(transP, .12 + i * .06, .24 + i * .06) * (1 - seg(transP, .26, .44)),
                transform: `rotate(${i % 2 ? 18 : -14}deg) scale(${(.6 + seg(transP, .12 + i * .06, .28 + i * .06) * .4).toFixed(2)})` }} />)}
          </div>
          {/* the paper sheet IS the intro screen: Hi, I'm Gurkamalpreet.
              assembles inside it as it covers the stage */}
          <div className="ab-trans-sheet" style={{
            transform: `translateY(${((1 - sheetP) * 102).toFixed(2)}%)` }}>
            <span className="ab-sheet-ghost" aria-hidden style={{
              transform: `translateX(${((1 - hiP) * 90).toFixed(0)}px) rotate(${(-3 + hiP * 3).toFixed(1)}deg)` }}>03</span>
            <span className="ab-sheet-star" aria-hidden style={{
              transform: `rotate(${(hiP * 220).toFixed(0)}deg) scale(${(.5 + hiP * .5).toFixed(2)})`, opacity: seg(hiP, .1, .4) }}>✳</span>
            <div className="ab-sheet-top">
              <p className="ab-trans-sheet-k"><span>#03</span> about — notes from the desk</p><p className="ab-sheet-top-mid" aria-hidden>four notes · who — proof — how — now</p>
              <p className="ab-sheet-avail"><i /> open to work · Punjab, India → worldwide</p>
            </div>
            <div className="ab-sheet-main">
              <h2 className="ab-sheet-title" style={{ opacity: hiP,
                transform: `translateY(${((1 - hiP) * 34).toFixed(0)}px)` }}>
                <span className="ab-sheet-line">Hi, I’m</span>
                <span className="ab-sheet-line ab-sheet-name"><em>Gurkamalpreet.</em></span>
              </h2>
              <div className="ab-sheet-intro" style={{ opacity: introP,
                transform: `translateY(${((1 - introP) * 26).toFixed(0)}px)` }}>
                <span className="ab-sheet-rule" aria-hidden style={{ transform: `scaleY(${introP.toFixed(3)})` }} />
                <p>Software engineer, cloud computing graduate, and the person who built everything you have scrolled through so far. Four short notes below — who I am, what I have shipped, how I work, and what is next. The panel on the left keeps the receipts.</p>
                <p className="ab-sheet-sign" aria-hidden>— G.S. <span>✳</span> est. 2026</p>
              </div>
            </div>

            <div className="ab-sheet-contents" aria-label="The four notes" style={{ pointerEvents: introP > .6 ? "auto" : "none" }}>
              {CHAPTERS.map((c,i)=>{const rp=easeOut(seg(introP,.08+i*.16,.52+i*.16));return (
                <button key={c.no} type="button" className="ab-sheet-row" style={{opacity:rp,transform:`translateY(${((1-rp)*34).toFixed(0)}px)`}}
                  onClick={()=>{const el=document.getElementById(`ab-ch-${i}`);if(!el)return;const top=el.getBoundingClientRect().top+scrollY;scrollTo({top:top+Math.max(0,el.offsetHeight-innerHeight)*.9,behavior:"smooth"});}}>
                  <sup>{c.no}</sup><span className="ab-sheet-row-label">{c.label}</span>
                  <span className="ab-sheet-row-title">{c.title.replaceAll("*","")}</span><i aria-hidden>↓</i>
                </button>);})}
            </div>
            <div className="ab-sheet-receipts" style={{ opacity: introP, pointerEvents: introP > .6 ? "auto" : "none",
              transform: `translateY(${((1 - introP) * 20).toFixed(0)}px)` }}>
              <a href={GYM} target="_blank" rel="noreferrer"><span>gym system</span><em>live ↗</em></a>
              <p><span>B.E. CSE · cloud</span><em>2026</em></p>
              <p><span>Punjab, India</span><em>remote, worldwide</em></p>
              <button type="button" onClick={() => setCatIdx(v => (v + 1) % CAT_LINES.length)}>
                <span>cat note</span><em>{CAT_LINES[catIdx]}</em></button>
            </div>
            <div className="ab-sheet-bottom" style={{ opacity: seg(transP, .8, .96),
              transform: `translateY(${((1 - easeOut(seg(transP, .8, .96))) * 20).toFixed(0)}px)` }}>
              <div className="ab-trans-sheet-index">
                {CHAPTERS.map(c => <span key={c.no}><sup>{c.no}</sup>{" "}{c.label}</span>)}
              </div>
              <p className="ab-sheet-scroll">keep scrolling — the notes read themselves ↓</p>
            </div>
          </div>
          <p className="ab-trans-meta" aria-hidden style={{ opacity: (1 - seg(transP, .28, .46)) }}>
            <span>{String(Math.round(transP * 100)).padStart(3, "0")}%</span><span>keep scrolling ↓</span></p>
        </div>
      </div>
      <section className="ab2" id="about" ref={aboutRef} aria-label="About Gurkamalpreet Singh"
        data-chapter={activeChapter}
        style={{ ["--ap" as string]: aboutP }}>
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
                <p><span>based in Punjab, India</span><em>remote</em></p>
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
                      const item = ALL_TOOLS.find(t => t.name === name);
                      if (item) setSkill(item);
                      document.getElementById("stack")?.scrollIntoView({ behavior: "smooth" });
                    }}>{name}</button>
                  ))}
                </div>
                <p className="ab2-focus-foot">Any tech role — frontend, full-stack, cloud, DevOps. Remote from Punjab, India, worldwide hours. <em>Small ships, often.</em></p>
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
                            style={{ opacity: .42 + local * .58,
                              transform: `translateY(${((1 - local) * 14).toFixed(1)}px) rotate(${((1 - local) * 2).toFixed(2)}deg) scale(${(1 + Math.sin(local * Math.PI) * .08).toFixed(3)})` }}>{w.replaceAll("*", "")}</span>{" "}</Fragment>;
                        })}
                      </p>
                      <div className="ab2-ch-foot">
                        <button type="button" className="ab2-tag" aria-label={`${c.tag} — continue to ${ci < 3 ? "the next note" : "the desk"}`}
                        onClick={() => { const el = document.getElementById(ci < 3 ? `ab-ch-${ci + 1}` : "stack");
                          if (!el) return; const top = el.getBoundingClientRect().top + scrollY;
                          scrollTo({ top: ci < 3 ? top + Math.max(0, (el as HTMLElement).offsetHeight - innerHeight) * .9 : top, behavior: "smooth" }); }}>{c.tag} ↓</button>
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
              <div className="ab2-end-meta">
                <button type="button" onClick={() => document.querySelector(".ab2-facts")?.scrollIntoView({ behavior: "smooth", block: "center" })}>04 facts ↑</button>
                <button type="button" onClick={() => runTerm("help")}>06 commands</button>
                <button type="button" onClick={() => runTerm("cat")}>01 cat on duty</button>
              </div>
              <a className="ab2-end-link" href="#stack" onPointerMove={magnet} onPointerLeave={unmagnet}>
                <span>then see the tools</span><b aria-hidden>↓</b>
              </a>
            </div>
            <div className="ab2-term" aria-label="Mini terminal" onPointerMove={tilt} onPointerLeave={untilt}>
              <span className="ab2-term-scan" aria-hidden />
              <p className="ab2-term-head">
                <button type="button" className="ab2-term-dot d-r" aria-label="Clear terminal" onClick={() => runTerm("clear")} />
                <button type="button" className="ab2-term-dot d-y" aria-label="Show commands" onClick={() => runTerm("help")} />
                <button type="button" className="ab2-term-dot d-g" aria-label="Ask the cat" onClick={() => runTerm("cat")} />
                about — mini terminal <span>try: whoami · flagship · cat</span></p>
              <div className="ab2-term-out" aria-live="polite" ref={termOutRef}>{term.map((l, i) => <p key={`${i}-${l}`} className={l.startsWith("guest@") ? "cmd" : "out"}>{l}</p>)}</div>
              <label className="ab2-term-row"><span>guest@about:~$</span>
                <input ref={termInRef} value={termIn} onChange={e => setTermIn(e.target.value)}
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
        <div className="pw-stack-pin">
          <span className="pw-ghost" aria-hidden>STACK</span>
          <span className="pw-float pf1" aria-hidden>✳</span><span className="pw-float pf2" aria-hidden>&lt;/&gt;</span><span className="pw-float pf3" aria-hidden>●</span>
          <span className="pw-bench-sym bs1" aria-hidden>{"{ }"}</span>
          <span className="pw-bench-sym bs2" aria-hidden>git push</span>
          <span className="pw-bench-sym bs3" aria-hidden>200 OK</span>
          <div className="pw-stack-intro" aria-hidden>
            <span className="pw-intro-sheet" />
            <span className="pw-intro-orbit-ring" />
            {["React", "TypeScript", "Next.js", "Node.js", "PostgreSQL", "Supabase", "Three.js", "GitHub"].map((name, i) => {
              const tool = ALL_TOOLS.find(t => t.name === name);
              return tool ? (
                <span key={name} className="pw-intro-logo" style={{ ["--li" as string]: i, ["--tc" as string]: tool.color }}>
                  <ToolLogo logo={tool.logo} color={tool.color} /><b>{tool.name}</b>
                </span>) : null;
            })}
            <div className="pw-intro-core">
              <div className="pw-intro-top" aria-hidden>
                <span>about, done ✓</span><i /><span>the toolbox opens next</span><i /><span>{ALL_TOOLS.length} tools · 5 drawers · 1 cat</span>
              </div>
              <div className="pw-intro-mid">
              <p className="pw-intro-kicker"><span>#04</span> section four — the workbench</p>
              <p className="pw-intro-title">{"STACK".split("").map((ch, i) => (
                <span key={i} className="pw-intro-ch" style={{ ["--ci" as string]: i }}>{ch}</span>))}
              </p>
              <p className="pw-intro-sub">tools with <em>a job each.</em></p>
              <div className="pw-intro-legend">
                {STACK.map(g => <span key={g.cat}><i style={{ background: g.accent }} />{g.cat}<b>{g.tools.length}</b></span>)}
              </div>
              <p className="pw-intro-stats"><span><b>{ALL_TOOLS.length}</b> tools</span><span><b>5</b> drawers</span><span><b>{ALL_TOOLS.filter(t => !isLearning(t)).length}</b> in live use</span><span><b>{ALL_TOOLS.filter(isLearning).length}</b> learning, labelled</span></p>
              </div>
              <div className="pw-intro-open">
                <svg className="pw-intro-catbox" viewBox="0 0 220 150" fill="none" aria-hidden>
                  <g className="pw-box-cat">
                    <path d="M78 62 L70 30 L96 46 M142 62 L150 30 L124 46" fill="#f7efdb" stroke="#211a13" strokeWidth="6" strokeLinejoin="round"/>
                    <path d="M82 54 L78 40 L92 48 M138 54 L142 40 L128 48" fill="#b3401e"/>
                    <ellipse cx="110" cy="74" rx="42" ry="36" fill="#fff8e8" stroke="#211a13" strokeWidth="6"/>
                    <circle cx="94" cy="70" r="5.5" fill="#211a13"/><circle cx="126" cy="70" r="5.5" fill="#211a13"/>
                    <path d="M104 84q6 6 12 0M110 79v5" stroke="#211a13" strokeWidth="4" strokeLinecap="round"/>
                    <path d="M70 82H52m20 10-16 6M150 82h18m-20 10 16 6" stroke="#211a13" strokeWidth="4" strokeLinecap="round"/>
                    <ellipse cx="76" cy="104" rx="14" ry="8" fill="#fff8e8" stroke="#211a13" strokeWidth="5"/>
                    <ellipse cx="144" cy="104" rx="14" ry="8" fill="#fff8e8" stroke="#211a13" strokeWidth="5"/>
                  </g>
                  <g className="pw-box-lid">
                    <rect x="34" y="96" width="152" height="20" rx="6" fill="#b3401e" stroke="#211a13" strokeWidth="5"/>
                    <rect x="94" y="88" width="32" height="12" rx="6" fill="#f7efdb" stroke="#211a13" strokeWidth="4"/>
                  </g>
                  <path d="M40 116h140l-10 30H50z" fill="#efe5cf" stroke="#211a13" strokeWidth="5" strokeLinejoin="round"/>
                  <path d="M40 128h140" stroke="#211a13" strokeWidth="3" opacity=".35"/>
                  <circle cx="110" cy="133" r="6" fill="none" stroke="#b3401e" strokeWidth="4"/>
                </svg>
                <div className="pw-intro-progress">
                  <span className="pw-intro-progress-label">cat is opening the toolbox — keep scrolling</span>
                  <span className="pw-intro-track"><i /></span>
                  <span className="pw-intro-progress-state"><b className="pw-intro-state-a">opening the toolbox…</b><b className="pw-intro-state-b">toolbox open — drawers next ↓</b></span>
                </div>
              </div>
            </div>
          </div>
          <div className="pw-bench">
            <div className="pw-bench-side">
              <p className="pw-kicker">SECTION #04 · STACK — THE WORKBENCH</p>
              <h2 className="pw-h">Tools with <em>a job each.</em></h2>
              <p className="pw-bench-sub">Keep scrolling — the drawers open one by one. Then it is yours: toggle drawers, filter, click a tool or use ← → keys to inspect.</p>
              <div className="pw-bench-progress" aria-hidden>
                <span className="pw-bench-track"><i /></span>
                <span className="pw-bench-ticks">{STACK.map((g,i)=>(
                  <button key={g.cat} type="button" style={{["--di" as string]:i}}
                    aria-label={`${g.cat} drawer — inspect its first tool`}
                    onClick={() => { setStackUser(true);
                      setDrawerUser(prev => prev.map((v,di) => di === i ? true : v));
                      const t = g.tools.find(x => toolMatches(x, toolFilter)) ?? g.tools[0]; setSkill(t); }} />))}</span>
                <span className="pw-bench-count">{stackUser ? "your bench now" : "scroll — drawers open"}</span>
              </div>
              <div className="pw-filters" role="group" aria-label="Filter tools">
                {([["all","All"],["live","Live-used"],["learning","Learning"]] as [ToolFilter,string][]).map(([f,label]) => (
                  <button key={f} type="button" aria-pressed={toolFilter === f}
                    className={toolFilter === f ? "on" : ""}
                    onClick={() => { setToolFilter(f);
                      if (!toolMatches(skill, f)) { const t = ALL_TOOLS.find(x => toolMatches(x, f)); if (t) setSkill(t); } }}>
                    {label}<b>{ALL_TOOLS.filter(t => toolMatches(t, f)).length}</b>
                  </button>))}
              </div>
              <aside className="pw-inspect" aria-live="polite">
                <div className="pw-inspect-top">
                  <span key={skill.name} className="pw-inspect-logo"><ToolLogo logo={skill.logo} color={skill.color} /></span>
                  <div>
                    <p className="pw-skill-cmd">$ man {skill.name.toLowerCase().replace(/[^a-z]+/g, "-")}</p>
                    <h3 key={skill.name + "h"}>{skill.name}</h3>
                  </div>
                  <span className="pw-inspect-stamp" aria-hidden>inspected ✓</span>
                </div>
                <p key={skill.name + "d"} className="pw-skill-desc">{skill.detail}</p>
                <p className="pw-inspect-meta"><span>job — {skill.job}</span><span>seen in — {skill.used}</span></p>
                <p className="pw-skill-foot">No percentages. Shipped, familiar or learning — every tool labelled honestly.</p>
                <div className="pw-inspect-nav">
                  <button type="button" onClick={() => stepTool(-1)} aria-label="Previous tool">← prev</button>
                  <span>{ALL_TOOLS.filter(t => toolMatches(t, toolFilter)).findIndex(t => t.name === skill.name) + 1} / {ALL_TOOLS.filter(t => toolMatches(t, toolFilter)).length}</span>
                  <button type="button" onClick={() => stepTool(1)} aria-label="Next tool">next →</button>
                </div>
              </aside>
              <div className="pw-bench-cat">
                <button type="button" aria-label="Workbench cat — click for an inspection note"
                  onClick={() => setCatTool(v => (v + 1) % 4)}>
                  <svg viewBox="0 0 132 118" fill="none" aria-hidden>
                    <path d="M96 92c18 2 27-8 24-22-2-10-11-14-19-10" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/>
                    <ellipse cx="62" cy="88" rx="34" ry="25" fill="#f7efdb" stroke="currentColor" strokeWidth="6"/>
                    <path d="M34 42 L27 13 L54 27 M90 42 L97 13 L70 27" fill="#f7efdb" stroke="currentColor" strokeWidth="6" strokeLinejoin="round"/>
                    <path d="M38 36 L34 21 L48 29 M86 36 L90 21 L76 29" fill="#b3401e"/>
                    <ellipse cx="62" cy="52" rx="36" ry="32" fill="#fff8e8" stroke="currentColor" strokeWidth="6"/>
                    <circle cx="49" cy="49" r="5" fill="currentColor"/><circle cx="75" cy="49" r="5" fill="currentColor"/>
                    <path d="M58 60q4 4 8 0M62 56v4" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                    <path d="M28 58H14m16 8-13 5M96 58h14m-16 8 13 5" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                    <path d="M48 78v28m28-28v28" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/>
                    <ellipse cx="43" cy="108" rx="13" ry="6" fill="#fff8e8" stroke="currentColor" strokeWidth="5"/>
                    <ellipse cx="81" cy="108" rx="13" ry="6" fill="#fff8e8" stroke="currentColor" strokeWidth="5"/>
                    <circle cx="98" cy="76" r="13" fill="rgba(136,206,2,.18)" stroke="#b3401e" strokeWidth="5"/>
                    <path d="M107 86l12 13" stroke="#b3401e" strokeWidth="7" strokeLinecap="round"/>
                    <path d="M53 82h18" stroke="#b3401e" strokeWidth="5" strokeLinecap="round"/>
                  </svg>
                </button>
                <p key={catTool}>{["Inspector cat. Every tool here has a job — I checked the drawers.",
                  "Logos out where recruiters can see them. Sensible.",
                  "No skill bars. The cat does not do percentages.",
                  "Click a tool. He wrote the explanations himself."][catTool]}</p>
              </div>
            </div>
            <div className={`pw-drawers ${stackUser ? "user-control" : ""}`} ref={drawersRef} onKeyDown={onDrawerKeys}>
              {STACK.map((g, gi) => {
                const userOpen = drawerUser[gi];
                const open = userOpen ?? true;
                return (
                <div key={g.cat} className={`pw-drawer pw-drawer-${gi} ${stackUser && !open ? "user-closed" : ""}`}
                  style={{ ["--di" as string]: gi, ["--da" as string]: g.accent,
                    ...(stackUser ? { ["--open" as string]: open ? 1 : 0 } : {}) }}>
                  <div className="pw-drawer-head">
                    <sup>04.{gi + 1}</sup>
                    <span className="pw-drawer-cat">{g.cat}</span>
                    <em>— {g.note}</em>
                    <button type="button" className="pw-drawer-toggle" aria-expanded={open}
                      aria-label={`${g.cat} drawer — ${open ? "close" : "open"} it`}
                      onClick={() => toggleDrawer(gi)}>
                      <span className="pw-drawer-handle" aria-hidden><i /></span>
                      <span className="pw-drawer-state" aria-hidden>
                        {stackUser
                          ? <b className={open ? "pw-state-open" : "pw-state-closed"}>{open ? "open ✓" : "closed"}</b>
                          : <><b className="pw-state-closed">closed</b><b className="pw-state-open">open ✓</b></>}
                      </span>
                    </button>
                  </div>
                  <div className="pw-drawer-body" aria-hidden={stackUser && !open}>
                    <span className="pw-shutter" aria-hidden>
                      {[0,1,2,3,4,5].map(si=><i key={si} style={{["--si" as string]:si}} />)}
                      <b><span>04.{gi + 1}</span>{g.cat} shutter</b>
                    </span>
                    <div className="pw-tools">
                      {g.tools.map((tool, ti) => {
                        const match = toolMatches(tool, toolFilter);
                        return (
                        <button key={tool.name} type="button" data-tool={tool.name}
                          className={`pw-tool ${skill.name === tool.name ? "on" : ""} ${match ? "" : "filtered-out"}`}
                          style={{ ["--ti" as string]: ti, ["--tc" as string]: tool.color }}
                          aria-pressed={skill.name === tool.name}
                          aria-hidden={!match || (stackUser && !open)}
                          tabIndex={match && !(stackUser && !open) ? 0 : -1}
                          aria-label={`${tool.name} — ${tool.job}. Click to inspect`}
                          onClick={() => { setStackUser(true); setSkill(tool); }}
                          onFocus={() => setSkill(tool)}>
                          <span className="pw-tool-logo"><ToolLogo logo={tool.logo} color={tool.color} /></span>
                          <span className="pw-tool-name">{tool.name}</span>
                          <span className="pw-tool-job">{tool.job}</span>
                        </button>);})}
                      {g.cat === "Backend" && (
                        <span className="pw-drawer-note compact" aria-hidden><b>routes → auth → data</b><em>one runtime, whole machinery</em></span>
                      )}
                      {g.cat === "Data" && (
                        <span className="pw-drawer-note compact" aria-hidden><b>tables →<br />exact answers</b><em>where the truth lives</em></span>
                      )}
                    </div>
                  </div>
                </div>);})}
              <p className="pw-bench-foot">Frontend to cloud, one pair of hands — <em>that is the whole stack story.</em> <span aria-hidden>↓ projects next</span></p>
            </div>
          </div>
        </div>
      </section>


      <section className="pw-projects" id="projects" aria-label="Projects" ref={projRef}>
        {(() => {
          const s = projS;
          const ip = clamp01(s / PROJ_INTRO);
          /* detail / counter / index switch locked to the dominant
             card: at t=.08 the incoming card is fully opaque and
             centred while the outgoing one is half-faded and filing
             down — switching later made the chrome lag the card */
          const beatPos = (s - PROJ_INTRO) / PROJ_BEAT;
          const active = s < PROJ_INTRO ? -1
            : Math.min(PROJECTS.length - 1, Math.floor(beatPos - .08));
          const op = clamp01((s - (PROJ_INTRO + PROJECTS.length * PROJ_BEAT)) / PROJ_OUTRO);
          const cur = PROJECTS[Math.max(0, active)];
          const jump = (i: number) => { const el = projRef.current; if (!el) return;
            const top = el.getBoundingClientRect().top + scrollY;
            /* instant + settled beat (t=.62): smooth jumps froze cards
               tilted mid-flight overlapping index/detail; reset pointer
               tilt so the landed card is flat and composed */
            pinRef.current?.style.setProperty("--px", "0");
            pinRef.current?.style.setProperty("--py", "0");
            scrollTo({ top: top + (PROJ_INTRO + i * PROJ_BEAT + PROJ_BEAT * .62) * innerHeight, behavior: "auto" }); };
          const chipNames = ["React", "TypeScript", "Next.js", "Node.js", "PostgreSQL", "Supabase", "AWS", "Docker", "Three.js", "GitHub", "VS Code", "Postman"];
          return (
          <div className="pj-pin" ref={pinRef} onPointerMove={e => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--px", (((e.clientX - r.left) / r.width - .5) * 2).toFixed(3));
              e.currentTarget.style.setProperty("--py", (((e.clientY - r.top) / r.height - .5) * 2).toFixed(3));
            }}>
            <span className="pj-ghost" aria-hidden style={{ transform: `translateX(${(1.2 - Math.min(s, 6) * .35).toFixed(2)}vw) rotate(-2deg)` }}>WORK</span>
            <span className="pj-ring" aria-hidden style={{ opacity: seg(ip, .86, .98) * (1 - seg(op, .1, .5)) }} />
            <span className="pj-floor" aria-hidden style={{ opacity: seg(ip, .86, .98) * (1 - seg(op, .1, .5)) }} />
            <span className="pj-grid" aria-hidden />
            <span className="pj-glow pj-glow-a" aria-hidden />
            <span className="pj-glow pj-glow-b" aria-hidden style={{ background: `radial-gradient(circle, ${PROJ_META[Math.max(0, active)].a}33, transparent 65%)` }} />

            {/* top bar */}
            <div className="pj-top" style={{ opacity: seg(ip, .86, .98) * (1 - seg(op, .06, .26)), pointerEvents: "none" }}>
              <p className="pj-kicker"><span>#05</span> projects — the build stage</p>
              <p className="pj-top-mid" aria-hidden>one live flagship · concepts labelled honestly · no fake metrics</p>
              <p className="pj-count" aria-label={active < 0 ? "Intro" : `Project ${active + 1} of ${PROJECTS.length}`}>
                <b>{active < 0 ? "00" : String(active + 1).padStart(2, "0")}</b> / {String(PROJECTS.length).padStart(2, "0")}</p>
            </div>

            {/* recruiter index — jump straight to any project */}
            <nav className="pj-index" aria-label="Project index" style={{ opacity: seg(ip, .86, .98) * (1 - seg(op, .06, .26)), pointerEvents: ip > .94 && op < .2 ? "auto" : "none", transform: `translateX(${((1 - easeOut(seg(ip, .86, .98))) * -46).toFixed(0)}px)` }}>
              <p className="pj-index-k">index — jump in</p>
              {PROJECTS.map((p, i) => (<>
                {i === 0 && <p className="pj-index-group">live evidence</p>}
                {i === 2 && <p className="pj-index-group">concept lab — labelled</p>}
                <button key={p.name} type="button" className={active === i ? "on" : ""}
                  aria-current={active === i || undefined} onClick={() => jump(i)}>
                  <sup>{String(i + 1).padStart(2, "0")}</sup>
                  <span>{PROJ_META[i].short}</span>
                  <em className={p.live ? "live" : ""}>{p.live ? "live" : "concept"}</em>
                </button></>
              ))}
              <p className="pj-index-foot">in a hurry? <a href={GYM} target="_blank" rel="noreferrer">gym demo ↗</a> · <a href={GITHUB} target="_blank" rel="noreferrer">github ↗</a></p>
            </nav>

            {/* the stage: one project at a time, each flying in differently */}
            <div className="pj-stage">
              {PROJECTS.map((p, i) => {
                const m = PROJ_META[i];
                const t = (s - (PROJ_INTRO + i * PROJ_BEAT)) / PROJ_BEAT;
                const enter = easeOut(seg(t, 0, .52));
                const exit = i === PROJECTS.length - 1
                  ? easeInOut(seg(op, .04, .58))
                  : easeInOut(seg(t, .86, 1.24));
                const settled = enter * (1 - exit);
                const [vx, vy, vz, vyaw, vs, vpitch] = m.v;
                /* outgoing files straight down centre-stage toward its
                   shelf slot and fades before it can cross the shelf,
                   index or detail panel */
                const shelfX = (i - (PROJECTS.length - 1) / 2) * 2.1;
                const x = vx * (1 - enter) + shelfX * exit;
                const y = vy * (1 - enter) + 27 * exit;
                const scale = (vs + (1 - vs) * enter) * (1 - exit) + .16 * exit;
                const opacity = t <= 0 ? 0 : seg(t, 0, .07) * (1 - seg(exit, .42, .82)) * seg(ip, .9, .99);
                const isCur = active === i;
                /* clickable as soon as readable/dominant on a natural
                   slow-scroll pause — not only at the snapped settle */
                const canFlip = isCur && t >= .1 && exit < .62 && op < .4;
                return (
                <article key={p.name} aria-hidden={!isCur && !canFlip} onClick={() => canFlip && setFlipped(flipped === i ? null : i)}
                  className={`pj-card ${p.live ? "live" : ""} ${flipped === i ? "flipped" : ""} ${isCur ? "cur" : ""}`}
                  style={{ ["--pa" as string]: m.a, opacity,
                    visibility: opacity <= .01 ? "hidden" : "visible",
                    zIndex: canFlip ? 7 : exit > 0 ? 2 : 4,
                    pointerEvents: canFlip ? "auto" : "none",
                    transform: `translate(-50%,-50%) translate(${x.toFixed(2)}vw, ${y.toFixed(2)}dvh) translateZ(${(-540 * (1 - enter) - 300 * exit).toFixed(0)}px) rotateX(${(vpitch * (1 - enter) - 16 * exit).toFixed(1)}deg) rotateY(${(vyaw * (1 - enter)).toFixed(1)}deg) rotateZ(${(vz * (1 - enter) + (i % 2 ? -5 : 5) * exit).toFixed(1)}deg) scale(${scale.toFixed(3)})` }}>
                  <span className="pj-plate pj-plate-2" aria-hidden />
                  <span className="pj-plate pj-plate-1" aria-hidden />
                  <div className="pj-float">
                    <div className="pj-flip">
                      <div className="pj-face pj-front">
                        <div className="pj-card-top">
                          <sup>{String(i + 1).padStart(2, "0")}</sup>
                          <em className={p.live ? "live" : ""}>{p.status}</em>
                          <span className="pj-stamp" aria-hidden>{p.live ? "live ✓" : "concept"}</span>
                        </div>
                        <div className="pj-mock" aria-hidden>
                          <span className="pj-mock-bar"><i /><i /><i /><b>{p.live ? "live product" : "concept build"} · {m.short.toLowerCase()}</b></span>
                          <span className="pj-mock-side">
                            <b>{m.g}</b>
                            {p.feats.map(f => <i key={f}>{f.split(" ")[0]}</i>)}
                          </span>
                          <span className="pj-mock-main">
                            <span className="pj-mock-stats">
                              {p.feats.slice(0, 3).map((f, fi) => <i key={f}><b>{(p.live ? ["live", "ready", "open"] : ["planned", "draft", "next"])[fi]}</b>{f}</i>)}
                            </span>
                            <span className="pj-mock-chart">
                              {[38, 62, 45, 78, 55, 88, 66, 95].map((h, hi) => <i key={hi} style={{ height: `${(h + i * 7) % 72 + 24}%` }} />)}
                              <em>this week</em>
                            </span>
                            <span className="pj-mock-list">
                              {p.feats.slice(0, 3).map((f, fi) => <i key={f}><b />{f}<em>{(p.live ? ["done ✓", "today", "next"] : ["concept", "planned", "next"])[fi]}</em></i>)}
                            </span>
                          </span>
                        </div>
                        <h3>{p.name}</h3>
                        <p className="pj-line">{p.line}</p>
                        <div className="pj-card-stack" aria-hidden>{p.stack.split("·").map(t => <i key={t}>{t.trim()}</i>)}</div>
                        <button type="button" className="pj-flipbtn" tabIndex={canFlip ? 0 : -1}
                          aria-expanded={flipped === i} aria-label={`${p.name} — flip for the story`}
                          onClick={e => { e.stopPropagation(); setFlipped(flipped === i ? null : i); }}>
                          flip for the story ↻</button>
                      </div>
                      <div className="pj-face pj-back">
                        <span className="pj-back-glyph" aria-hidden>{m.g}</span>
                        <p className="pj-back-k">{p.name} — behind it</p>
                        <p className="pj-back-status">{p.status} · {String(i + 1).padStart(2, "0")} / {PROJECTS.length}</p>
                        <p className="pj-back-desc">{p.back}</p>
                        <div className="pj-feats">{p.feats.map(f => <i key={f}>{f}</i>)}</div>
                        <div className="pj-back-meta" aria-hidden>
                          <span><b>{p.feats.length}</b> core features</span>
                          <span><b>{p.live ? "in production" : "labelled concept"}</b></span>
                        </div>
                        <p className="pj-back-stack">{p.stack}</p>
                        {p.href
                          ? <a className="pj-open" href={p.href} target="_blank" rel="noreferrer"
                              tabIndex={canFlip && flipped === i ? 0 : -1} onClick={e => e.stopPropagation()}>
                              {p.name === "This Portfolio" ? "GitHub ↗" : "Open live demo ↗"}</a>
                          : <span className="pj-concept-note">Concept — not live yet, and it says so.</span>}
                        <button type="button" className="pj-flipbtn" tabIndex={canFlip ? 0 : -1}
                          aria-expanded={flipped === i} aria-label={`${p.name} — flip back`}
                          onClick={e => { e.stopPropagation(); setFlipped(null); }}>flip back ↩</button>
                      </div>
                    </div>
                  </div>
                  <span className="pj-shadow" aria-hidden style={{ opacity: .55 * settled }} />
                </article>);
              })}
            </div>

            {/* now-showing detail panel */}
            <aside className="pj-detail" aria-live="polite"
              style={{ opacity: seg(ip, .86, .98) * (1 - seg(op, .06, .26)), pointerEvents: ip > .94 && op < .2 ? "auto" : "none", transform: `translateX(${((1 - easeOut(seg(ip, .86, .98))) * 52).toFixed(0)}px)` }}>
              <div key={Math.max(0, active)} className="pj-detail-in">
                <p className="pj-detail-k">{active < 0 ? "first build incoming — 01" : `now showing — ${String(active + 1).padStart(2, "0")}`}</p>
                <h3>{cur.name}</h3>
                <p className={`pj-detail-status ${cur.live ? "live" : ""}`}>{cur.status}</p>
                <p className="pj-detail-line">{cur.line}</p>
                <div className="pj-detail-stats" aria-hidden>
                  <span><b>{cur.feats.length}</b> features</span>
                  <span><b>{cur.stack.split("·").length}</b> tools</span>
                  <span><b>{cur.live ? "live" : "concept"}</b> status</span>
                </div>
                <div className="pj-feats">{cur.feats.map(f => <i key={f}>{f}</i>)}</div>
                {cur.evidence && <ul className="pj-evidence">{cur.evidence.map(e => <li key={e}>{e}</li>)}</ul>}
                {!cur.live && <p className="pj-evidence-note">Concept Lab — planned build, labelled honestly, not shipped yet.</p>}
                <p className="pj-detail-stack">{cur.stack}</p>
                {cur.href
                  ? <a className="pj-open" href={cur.href} target="_blank" rel="noreferrer">
                      {cur.name === "This Portfolio" ? "GitHub ↗" : "Open live demo ↗"}</a>
                  : <span className="pj-concept-note">Concept build — labelled, not dressed up as shipped.</span>}
                <p className="pj-detail-hint">{active === PROJECTS.length - 1 ? "last one — scroll on, the retro arcade is next ↓" : "keep scrolling — the next one flies in differently ↓"}</p>
              </div>
            </aside>

            {/* shelf of finished projects + progress */}
            <div className="pj-shelf" style={{ opacity: seg(ip, .88, .99) * (1 - seg(op, .08, .3)), pointerEvents: ip > .95 && op < .12 ? "auto" : "none" }}>
              <div className="pj-flight" aria-hidden>
                <span className="pj-flight-k">flight log</span>
                <b>{active < 0 ? "flagship incoming" : ["deep-centre zoom","top-left spiral","bottom-right flip","left barrel roll","right drop","top unfold","bottom rise + rotate","bottom-left diagonal","bottom-right diagonal","top-right spiral","spin-in flip"][active]}</b>
                <span>{cur.stack}</span>
                <span>{cur.feats.length} core features</span>
                <span className={cur.live ? "live" : ""}>{cur.status}</span>
              </div>
              <div className="pj-spines" aria-label="Projects already shown">
                {PROJECTS.map((p, i) => (
                  <button key={p.name} type="button" onClick={() => jump(i)}
                    className={`pj-spine ${active > i ? "done" : ""} ${active === i ? "on" : ""}`}
                    style={{ ["--pa" as string]: PROJ_META[i].a }}
                    aria-label={`Jump to ${p.name}`}>
                    <sup>{String(i + 1).padStart(2, "0")}</sup>
                    <span className="pj-spine-g" aria-hidden>{PROJ_META[i].g}</span>
                    <span>{PROJ_META[i].short}</span>
                    <em>{p.live ? "live" : "concept"}</em>
                  </button>
                ))}
              </div>
              <div className="pj-next" aria-hidden>
                <span className="pj-next-k">{active < 0 ? "first up" : active >= PROJECTS.length - 1 ? "after this" : "next up"}</span>
                <b>{active >= PROJECTS.length - 1 ? "Retro arcade — insert coin" : PROJECTS[Math.max(0, active) + (active < 0 ? 0 : 1)].name}</b>
                <span className="pj-next-line">{active >= PROJECTS.length - 1 ? "six cabinets · free credits · one pixel cat" : PROJECTS[Math.max(0, active) + (active < 0 ? 0 : 1)].line}</span>
                <span className="pj-next-count">{active < 0 ? "01" : String(Math.min(PROJECTS.length, active + 2)).padStart(2, "0")} / {PROJECTS.length}</span>
              </div>
              <div className="pj-track" aria-hidden>
                <i style={{ transform: `scaleX(${clamp01((s - PROJ_INTRO) / (PROJECTS.length * PROJ_BEAT)).toFixed(4)})` }} />
              </div>
            </div>

            {/* cat projector operator */}
            <div className="pj-projector" aria-hidden style={{ opacity: seg(ip, .88, .99) * (1 - seg(op, .08, .3)) }}>
              <span className="pj-beam" style={{ opacity: active >= 0 ? .55 * (1 - seg(op, .05, .4)) : 0 }} />
              <svg viewBox="0 0 150 120" fill="none">
                <path d="M38 44 L31 16 L57 30 M94 44 L101 16 L75 30" fill="#f7efdb" stroke="#171310" strokeWidth="6" strokeLinejoin="round"/>
                <ellipse cx="66" cy="56" rx="36" ry="32" fill="#fff8e8" stroke="#171310" strokeWidth="6"/>
                <circle cx="53" cy="53" r="5" fill="#171310"/><circle cx="79" cy="53" r="5" fill="#171310"/>
                <path d="M62 64q4 4 8 0M66 60v4" stroke="#171310" strokeWidth="4" strokeLinecap="round"/>
                <ellipse cx="66" cy="98" rx="32" ry="20" fill="#f7efdb" stroke="#171310" strokeWidth="6"/>
                <rect x="104" y="72" width="38" height="30" rx="5" fill="#241b12" stroke="#e8a33d" strokeWidth="4"/>
                <circle cx="123" cy="87" r="9" fill="#8ec07c" stroke="#f7efdb" strokeWidth="3"/>
                <circle cx="123" cy="87" r="3.5" fill="#fff8e8"/>
                <path d="M112 102l-5 13m24-13 5 13" stroke="#e8a33d" strokeWidth="5" strokeLinecap="round"/>
              </svg>
              <p>{op > .25 ? "all shelved. insert coin next." : active < 0 ? "tools in. products out." :
                ["the flagship. live product, real console.", "you are standing in this one.", "concept — labelled, as promised.",
                 "invoices that chase themselves.", "answered in minutes, not days.", "skip the phone call.",
                 "no more register book.", "one calm list for landlords.", "before the shelf goes empty.",
                 "slots patients can book.", "the door list updates itself."][active]}</p>
            </div>

            {/* tools -> work: the projector-room gate. Beat A drawers
                close + tool chips fly into the projector medallion while
                the dark doors cover 100% of the stage. Beat B doors slide
                fully off-screen, revealing only the WORK backdrop — the
                projects stage stays covered. Beat C backdrop fades and
                the stage + first build appear. Pure function of ip, so
                reverse scroll closes the gate cleanly. */}
            <div className="pj-intro" aria-hidden style={{ visibility: ip >= 1 ? "hidden" : "visible" }}>
              <span className="pj-gate-backdrop" style={{ opacity: 1 - seg(ip, .85, .98) }} />
              {(() => {
                const doorP = easeInOut(seg(ip, .55, .85));
                const parked = ip >= .86;
                return (<>
              <span className="pj-door pj-door-l" style={{
                transform: `translateX(${(-doorP * 104).toFixed(2)}%)`,
                visibility: parked ? "hidden" : "visible" }}>
                <span className="pj-door-top"><b>#04</b><em>tools down</em></span>
                <b className="pj-door-letters">WO</b>
                <span className="pj-door-counts"><i><b>28</b> tools shelved</i><i><b>5</b> drawers closed</i></span>
                <i className="pj-hinge pj-hinge-t" /><i className="pj-hinge pj-hinge-b" /><i className="pj-knob" />
              </span>
              <span className="pj-door pj-door-r" style={{
                transform: `translateX(${(doorP * 104).toFixed(2)}%)`,
                visibility: parked ? "hidden" : "visible" }}>
                <span className="pj-door-top"><em>products up</em><b>#05</b></span>
                <b className="pj-door-letters">RK</b>
                <span className="pj-door-counts"><i><b>02</b> live</i><i><b>09</b> concepts, labelled</i><i><b>11</b> entries</i></span>
                <i className="pj-hinge pj-hinge-t" /><i className="pj-hinge pj-hinge-b" /><i className="pj-knob" />
              </span>
              <span className="pj-gate-seam" style={{ opacity: seg(ip, .3, .55) * (1 - seg(ip, .55, .7)) }} />
                </>);})()}
              <div className="pj-intro-drawers" style={{ opacity: 1 - seg(ip, .48, .62),
                transform: `translate(-50%, ${(-seg(ip, .48, .62) * 34).toFixed(0)}px)` }}>
                {STACK.map((g, gi) => (
                  <span key={g.cat} className="pj-mini-drawer" style={{ ["--da" as string]: g.accent }}>
                    <i style={{ transform: `translateY(${(seg(ip, gi * .045, .26 + gi * .045) * 100).toFixed(0)}%)` }} />
                    <b>{g.cat}</b><em>{seg(ip, gi * .045, .26 + gi * .045) > .85 ? "closed ✓" : "closing…"}</em>
                  </span>
                ))}
              </div>
              {chipNames.map((name, i) => {
                const tool = ALL_TOOLS.find(t => t.name === name);
                if (!tool) return null;
                const fly = easeInOut(seg(ip, .1 + i * .022, .46 + i * .014));
                const sx = i % 2 ? 88 : 12, sy = 18 + Math.floor(i / 2) * 11;
                const x = sx + (50 - sx) * fly, y = sy + (84 - sy) * fly;
                return (
                  <span key={name} className="pj-chip" style={{ left: `${x.toFixed(1)}%`, top: `${y.toFixed(1)}%`,
                    opacity: seg(ip, .04 + i * .02, .18 + i * .02) * (1 - seg(fly, .72, .94)),
                    transform: `translate(-50%,-50%) rotate(${((1 - fly) * (i % 2 ? 12 : -12)).toFixed(1)}deg) scale(${(1 - fly * .6).toFixed(2)})`,
                    ["--tc" as string]: tool.color }}>
                    <ToolLogo logo={tool.logo} color={tool.color} /><b>{tool.name}</b>
                  </span>);
              })}
              <div className="pj-gate-medallion" style={{ opacity: 1 - seg(ip, .82, .95),
                transform: `translate(-50%, ${((1 - easeOut(seg(ip, .04, .24))) * 26).toFixed(0)}px)` }}>
                <span className="pj-gate-beam" style={{ opacity: seg(ip, .3, .55) * (1 - seg(ip, .8, .94)) }} />
                <svg viewBox="0 0 150 120" fill="none" aria-hidden>
                  <path d="M38 44 L31 16 L57 30 M94 44 L101 16 L75 30" fill="#f7efdb" stroke="#171310" strokeWidth="6" strokeLinejoin="round"/>
                  <ellipse cx="66" cy="56" rx="36" ry="32" fill="#fff8e8" stroke="#171310" strokeWidth="6"/>
                  <circle cx="53" cy="53" r="5" fill="#171310"/><circle cx="79" cy="53" r="5" fill="#171310"/>
                  <path d="M62 64q4 4 8 0M66 60v4" stroke="#171310" strokeWidth="4" strokeLinecap="round"/>
                  <ellipse cx="66" cy="98" rx="32" ry="20" fill="#f7efdb" stroke="#171310" strokeWidth="6"/>
                  <rect x="104" y="72" width="38" height="30" rx="5" fill="#241b12" stroke="#e8a33d" strokeWidth="4"/>
                  <circle cx="123" cy="87" r="9" fill="#8ec07c" stroke="#f7efdb" strokeWidth="3"/>
                  <circle cx="123" cy="87" r="3.5" fill="#fff8e8"/>
                  <path d="M112 102l-5 13m24-13 5 13" stroke="#e8a33d" strokeWidth="5" strokeLinecap="round"/>
                </svg>
                <p className="pj-intro-state">{ip < .3 ? "cat is loading the projector — keep scrolling"
                  : ip < .55 ? "projector loaded — doors next"
                  : ip < .85 ? "doors opening…" : "first build incoming ↓"}</p>
              </div>
              <div className="pj-intro-core" style={{ opacity: seg(ip, .6, .8) * (1 - seg(ip, .86, .98)),
                transform: `translateY(${((1 - easeOut(seg(ip, .6, .82))) * 44 - seg(ip, .86, .98) * 40).toFixed(0)}px) scale(${(0.96 + easeOut(seg(ip, .6, .82)) * .04).toFixed(3)})` }}>
                <p className="pj-intro-k"><span>#04 → #05</span> tools down — products up</p>
                <p className="pj-intro-title">WORK</p>
                <p className="pj-intro-sub">eleven builds, <em>each flown in differently.</em></p>
                <div className="pj-intro-stats">
                  <span><b>02</b> live</span><span><b>09</b> concepts, labelled</span><span><b>11</b> entries</span><span><b>01</b> cat, projector duty</span>
                </div>
              </div>
            </div>

            {/* outro: last build shelves, stage hands over to Retro */}
            <div className="pj-outro" aria-hidden style={{ opacity: seg(op, .2, .44), visibility: op <= .08 ? "hidden" : "visible",
              transform: `translateY(${((1 - easeOut(seg(op, .2, .52))) * 46).toFixed(0)}px)` }}>
              <p className="pj-outro-k"><span>#05 → #06</span> stage cleared — every build shelved</p>
              <p className="pj-outro-title">Eleven builds, <em>shelved.</em></p>
              <div className="pj-outro-stats">
                <span><b>02</b> live products</span>
                <span><b>09</b> labelled concepts</span>
                <span><b>11</b> different entries</span>
                <span><b>01</b> cat on projector duty</span>
              </div>
              <div className="pj-outro-shelf" style={{ opacity: seg(op, .34, .54) }}>
                {PROJECTS.map((p, i) => (
                  <span key={p.name} className="pj-outro-spine" style={{ ["--pa" as string]: PROJ_META[i].a }}>
                    <sup>{String(i + 1).padStart(2, "0")}</sup>
                    <b>{PROJ_META[i].g}</b>
                    <em>{PROJ_META[i].short}</em>
                    <small>{p.live ? "live ✓" : "concept"}</small>
                  </span>
                ))}
              </div>
              <div className="pj-outro-next">
                <span className="pj-outro-next-k">next world — preview</span>
                <div className="pj-outro-cabs">
                  {[["Maze","◉"],["Snake","∿"],["Brick","▦"],["Memory","▣"],["Blocks","⊞"],["Pong","◐"]].map(([g,ic]) => (
                    <span key={g} className="pj-outro-cab"><i>{ic}</i><b>{g}</b><em>free credit</em></span>
                  ))}
                </div>
                <p className="pj-outro-sub">the retro arcade ↓ insert coin, stay a while</p>
              </div>
              <div className="pj-outro-foot" style={{ opacity: seg(op, .5, .72) }}>
                <span className="pj-outro-cat" aria-hidden>🐾</span>
                <p>“Stage cleared. The arcade gate is next — <em>enter, or skip straight to contact.</em> Your call.”</p>
                <span className="pj-outro-arrow" aria-hidden>↓</span>
              </div>
              <p className="pj-outro-pixels">▚ ▞ ▚ ▞ ▚ ▞ ▚ ▞ ▚ ▞ ▚</p>
            </div>
          </div>);
        })()}
      </section>
    </div>
  );
}
