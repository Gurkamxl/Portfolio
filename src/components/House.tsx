"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import TerminalRoom from "./TerminalRoom";

const HouseScene = dynamic(() => import("./HouseScene"), { ssr: false });
const Games = dynamic(() => import("./Games"), { ssr: false, loading: () => <p className="mono text-sm">Insert coin… loading games.</p> });

const ROOMS = [
  { id: "foyer", n: "00", name: "Foyer", cursor: "ring", line: "Come in. Mind the cat." },
  { id: "study", n: "01", name: "Study", cursor: "block", line: "First rule of this house: you do talk about this house." },
  { id: "library", n: "02", name: "Library", cursor: "ink", line: "A reader lives a thousand lives." },
  { id: "gym", n: "03", name: "Gym Room", cursor: "gym", line: "No pain, no gain. No demo, no claim." },
  { id: "arcade", n: "04", name: "Arcade", cursor: "pixel", line: "It's dangerous to go alone. Take this." },
  { id: "lab", n: "05", name: "Lab", cursor: "pulse", line: "May the Force be with you." },
];
const CAT_LINES: Record<string, string> = {
  foyer: "Welcome to the house. Scroll — the drone does the walking.",
  study: "Study. He types, I supervise. Type help in there.",
  library: "Library. Every book spine is clickable. Naturally.",
  gym: "Gym Room. Eleven projects. Flip every card.",
  arcade: "Arcade. Four games. I hold every high score emotionally.",
  lab: "The Lab. Five keys open the secret. GitHub is open either way.",
};
const PROJECTS = [
  { name: "Gym Management System", status: "Live", color: "#c25e2e", line: "\"No pain, no gain.\"", desc: "Flagship product for independent gyms: owner console, receptionist permissions, members, plans, payments, check-ins, public gym website, member portal, classes and reports.", stack: ["Next.js", "PostgreSQL", "Cloud"], link: "https://gym-v2-five.vercel.app", linkLabel: "Open live demo ↗" },
  { name: "Salon & Clinic Booking", status: "Concept", color: "#7a7c4f", line: "\"Book it.\"", desc: "Appointments, staff calendars, reminders and a public booking page for salons and clinics, reusing the gym engine's booking core.", stack: ["Next.js", "Calendar", "Reminders"] },
  { name: "Freelancer Invoice Tool", status: "Concept", color: "#51606e", line: "\"Show me the money.\"", desc: "Invoices, payment links, due-date reminders and a clean client ledger for independent freelancers.", stack: ["Next.js", "Payments", "PDF"] },
  { name: "Enquiry Responder", status: "Concept", color: "#8a4a3a", line: "\"You had me at hello.\"", desc: "Captures website enquiries for local businesses and drafts fast, polite replies the owner approves in one tap.", stack: ["Forms", "Inbox", "Automation"] },
  { name: "Restaurant Table & Menu", status: "Concept", color: "#a6542f", line: "\"Anyone can cook.\"", desc: "Table reservations, live menu editing, QR menus and order-ahead for small restaurants.", stack: ["Next.js", "QR", "Realtime"] },
  { name: "Coaching Institute Manager", status: "Concept", color: "#5d6e4e", line: "\"Do, or do not.\"", desc: "Batches, attendance, fees and parent updates for coaching institutes, with owner-editable everything.", stack: ["Dashboard", "Fees", "Reports"] },
  { name: "Property Rental Manager", status: "Concept", color: "#6e5a7a", line: "\"Home is where the house is.\"", desc: "Listings, tenants, rent tracking, maintenance requests and document storage for small landlords.", stack: ["Next.js", "Storage", "Ledger"] },
  { name: "Shop Inventory & Billing", status: "Concept", color: "#7a6a3a", line: "\"Time is money.\"", desc: "Stock, barcode billing, low-stock alerts and daily sales reports for neighbourhood shops.", stack: ["POS", "Inventory", "Reports"] },
  { name: "Doctor Appointments", status: "Concept", color: "#4a6e7a", line: "\"Trust me, I'm a doctor.\"", desc: "Patient booking, queue tokens, visit history and follow-up reminders for small practices.", stack: ["Booking", "Queue", "Reminders"] },
  { name: "Event Ticket Booking", status: "Concept", color: "#7a4a5e", line: "\"The show must go on.\"", desc: "Event pages, seat selection, QR tickets and door check-in for local organisers.", stack: ["Tickets", "QR", "Payments"] },
  { name: "This House Portfolio", status: "Live", color: "#3a3a3a", line: "\"There's no place like home.\"", desc: "The site you are inside: a drone-flight house with a terminal study, flip-card projects, four retro games, five hidden keys and a cat.", stack: ["Three.js", "Next.js", "Motion"], link: "https://github.com/Gurkamxl/Portfolio", linkLabel: "View code ↗" },
];
const BOOKS: [string, string, string][] = [
  ["The Story", "#a6542f", "B.E. CSE with Cloud Computing specialisation, 2026. Builder of live products, currently the gym platform and this house."],
  ["TypeScript", "#51606e", "Daily language. Strict types, clean components, no mystery any."],
  ["Next.js", "#2e2e2e", "App Router, server components, fast pages that deploy cleanly."],
  ["Cloud", "#7a7c4f", "Cloud architecture and deployment: databases, hosting, domains, the boring parts done right."],
  ["Three.js", "#8a4a3a", "This house. Cameras, fog, warm light, sixty frames of it."],
  ["PostgreSQL", "#4a5e7a", "Schemas with intent: members, payments, permissions, reports."],
  ["Credentials", "#6e5a3a", "Certifications from Oracle, Google and HackerRank."],
  ["The Cat", "#171310", "Supervisor. Root access. Unpaid, unbothered."],
];
const STACK: [string, string[]][] = [
  ["Languages", ["TypeScript", "JavaScript", "Python", "SQL"]],
  ["Frontend", ["Next.js", "React", "Tailwind CSS", "Three.js", "GSAP"]],
  ["Backend & Data", ["Node.js", "PostgreSQL", "Supabase", "REST APIs"]],
  ["Cloud & Tools", ["Vercel", "GitHub", "Cloud architecture", "Deployment"]],
];

function load<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }
function save(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }

export default function House() {
  const [shutter, setShutter] = useState(true);
  const [lift, setLift] = useState(false);
  const [room, setRoom] = useState("foyer");
  const [flying, setFlying] = useState(false);
  const [keys, setKeys] = useState<string[]>([]);
  const [eggs, setEggs] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const [cat, setCat] = useState("Welcome to the house. Scroll — the drone does the walking.");
  const [catClicks, setCatClicks] = useState(0);
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const [book, setBook] = useState(BOOKS[0]);
  const [sound, setSound] = useState(false);
  const [clock, setClock] = useState("");
  const [intro, setIntro] = useState(0);
  const [visited, setVisited] = useState<string[]>([]);
  const audio = useRef<{ ctx: AudioContext; gain: GainNode; osc: OscillatorNode[] } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intros = ["full-stack products", "cloud systems", "live gym platforms", "motion-rich interfaces"];

  const say = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3400);
  }, []);
  const egg = useCallback((id: string, msg?: string) => {
    setEggs(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id]; save("house-eggs", next);
      if (msg) say(msg);
      return next;
    });
  }, [say]);
  const collectKey = (id: string) => {
    if (keys.includes(id)) return;
    const next = [...keys, id]; setKeys(next); save("house-keys", next);
    egg("key-" + id);
    say(next.length >= 5 ? "All five keys. The Lab secret is open." : `Key ${next.length}/5 found in the ${id}.`);
    setCat(next.length >= 5 ? "All five. To the Lab, hero." : "One key closer. I saw nothing.");
  };
  const go = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    setKeys(load("house-keys", [])); setEggs(load("house-eggs", [])); setVisited(load("house-visited", []));
    const returning = load("house-visited", []).length > 0;
    if (returning) setCat("Back again. The house remembers you.");
    const force = location.search.includes("welcome=1");
    const t1 = setTimeout(() => setLift(true), force || !returning ? 1750 : 850);
    const t2 = setTimeout(() => setShutter(false), (force || !returning ? 1750 : 850) + 1150);
    const iv = setInterval(() => setIntro(i => (i + 1) % intros.length), 2600);
    const ck = setInterval(() => setClock(new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour12: false }) + " IST"), 1000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearInterval(iv); clearInterval(ck); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // room tracking, reveals, flying state, cursor, eggs
  useEffect(() => {
    const io = new IntersectionObserver(en => en.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        const id = (e.target as HTMLElement).dataset.room;
        if (id && e.intersectionRatio > 0.35) {
          setRoom(id); setCat(CAT_LINES[id]);
          setVisited(prev => {
            if (prev.includes(id)) return prev;
            const next = [...prev, id]; save("house-visited", next);
            if (id !== "foyer") say(ROOMS.find(r => r.id === id)?.line ?? "");
            return next;
          });
        }
      }
    }), { threshold: [0.15, 0.4] });
    document.querySelectorAll(".reveal,[data-room]").forEach(el => io.observe(el));
    let flyT: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      setFlying(true); clearTimeout(flyT); flyT = setTimeout(() => setFlying(false), 260);
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? scrollY / max : 0;
      if (p > 0.35) egg("scroll-35"); if (p > 0.65) egg("scroll-65");
      if (p > 0.92) egg("scroll-92", "You reached the end. \"I'll be back\" energy.");
    };
    addEventListener("scroll", onScroll, { passive: true });
    // cursor + ripple
    const fine = matchMedia("(pointer:fine)").matches;
    if (fine) document.body.classList.add("custom-cursor");
    const cur = document.getElementById("cursor");
    let lastRip = 0;
    const onMove = (e: PointerEvent) => {
      if (cur) cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      const now = performance.now();
      if (roomRef.current === "foyer" && now - lastRip > 140 && fine) {
        lastRip = now;
        const r = document.createElement("span"); r.className = "ripple";
        r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px";
        document.body.appendChild(r); setTimeout(() => r.remove(), 1150);
      }
    };
    addEventListener("pointermove", onMove, { passive: true });
    // typed eggs + konami
    let typed = ""; const seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]; let ki = 0;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      typed = (typed + e.key.toLowerCase()).slice(-8);
      if (typed.endsWith("meow")) { egg("type-meow", "The cat heard that."); setCat("You rang?"); }
      if (typed.endsWith("hire")) { egg("type-hire", "Excellent instinct. The Lab has GitHub."); setCat("Hire? Finally, someone with taste."); }
      ki = e.key === seq[ki] ? ki + 1 : e.key === seq[0] ? 1 : 0;
      if (ki === seq.length) { ki = 0; egg("konami", "🐾 Konami. Paw rain approved by the cat."); setCat("Thirty lives. Spend them in the Arcade."); }
      if (e.key === "`") go("study");
    };
    addEventListener("keydown", onKey);
    // idle
    let idleT: ReturnType<typeof setTimeout>;
    const armIdle = () => { clearTimeout(idleT); idleT = setTimeout(() => { setCat("Still here? \"Whatever you lose, you'll find it again.\""); egg("idle"); }, 45000); };
    armIdle(); addEventListener("pointerdown", armIdle); addEventListener("scroll", armIdle, { passive: true });
    return () => { io.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("pointermove", onMove); removeEventListener("keydown", onKey); removeEventListener("pointerdown", armIdle); };
  }, [egg, go, say]);
  const roomRef = useRef(room); roomRef.current = room;

  // ambient music per room (WebAudio, off default)
  useEffect(() => {
    if (!sound) { audio.current?.gain.gain.linearRampToValueAtTime(0, (audio.current?.ctx.currentTime ?? 0) + 0.4); return; }
    if (!audio.current) {
      const ctx = new AudioContext(); const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
      const osc = [0, 1, 2].map(() => { const o = ctx.createOscillator(); o.type = "sine"; o.connect(gain); o.start(); return o; });
      audio.current = { ctx, gain, osc };
    }
    const a = audio.current; a.ctx.resume();
    const base: Record<string, number[]> = { foyer: [174, 261, 349], study: [146, 220, 293], library: [196, 293, 392], gym: [164, 246, 329], arcade: [261, 329, 392], lab: [185, 277, 370] };
    (base[room] ?? base.foyer).forEach((f, i) => a.osc[i].frequency.linearRampToValueAtTime(f, a.ctx.currentTime + 1.2));
    a.gain.gain.linearRampToValueAtTime(0.035, a.ctx.currentTime + 0.8);
  }, [sound, room]);

  const cursorClass = flying ? "reticle" : ROOMS.find(r => r.id === room)?.cursor ?? "ring";
  const name = "GURKAMALPREET";
  const KeyBtn = ({ id, style }: { id: string; style: React.CSSProperties }) =>
    keys.includes(id) ? null : <button className="keybtn" style={style} onClick={() => collectKey(id)} aria-label={`Hidden key in ${id}`}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5 20 3M16 7l3 3M13.5 9.5l2.5 2.5"/></svg></button>;

  return (
    <main>
      <HouseScene />
      <div id="cursor" className={"cursor " + cursorClass} aria-hidden><span className="dot" /></div>
      {shutter && (
        <div className={"shutter" + (lift ? " lift" : "")} onClick={() => setLift(true)}>
          <div className="slats" />
          <div className="text-center relative px-6">
            <p className="kicker mb-4">The Engineer&apos;s House</p>
            <p className="serif" style={{ fontSize: "clamp(3rem,9vw,6.5rem)", lineHeight: 1 }}>Welcome<span style={{ color: "#c25e2e" }}>.</span></p>
            <p className="mono text-xs mt-5 opacity-70">loading the drone · feeding the cat · &quot;there&apos;s no place like home&quot;</p>
          </div>
        </div>
      )}
      <nav className="nav" aria-label="Rooms">
        <button onClick={() => { go("foyer"); egg("logo", "GS. The house mark."); }} className="font-extrabold tracking-normal text-base" style={{ textTransform: "none", letterSpacing: 0 }}>GS<span style={{ color: "#e0a458" }}>.</span></button>
        <span className="hide-m mono text-[10px] opacity-70">{clock}</span>
        <span className="flex-1" />
        {ROOMS.slice(1).map(r => <a key={r.id} href={"#" + r.id} className={(room === r.id ? "active " : "") + "hide-m"} onClick={e => { e.preventDefault(); go(r.id); }}>{r.name}</a>)}
        <span className="mono text-[11px]" title="Keys found">Keys {keys.length}/5</span>
        <span className="mono text-[11px] hide-m" title="Easter eggs found">✦ {eggs.length}</span>
        <button className="pill" onClick={() => setSound(s => !s)} aria-label="Toggle music">{sound ? "♪ on" : "♪ off"}</button>
        <a className="pill" href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer">GitHub ↗</a>
      </nav>
      {toast && <div className="toast" role="status">{toast}</div>}

      {/* FOYER */}
      <section id="foyer" data-room="foyer" className="room">
        <div className="max-w-[780px] reveal" style={{ textShadow: "0 2px 24px rgba(0,0,0,.75)" }}>
          <p className="kicker">Software Engineer · 2026 · India → Remote</p>
          <h1 className="hero-name mt-5" aria-label="Gurkamalpreet Singh">
            {name.split("").map((c, i) => <span key={i} className="hero-letter">{c}</span>)}
            <br />SINGH<span style={{ color: "#c25e2e" }}>.</span>
            <span className="serif normal-case font-normal block mt-2" style={{ fontSize: "clamp(1.4rem,3vw,2.2rem)", color: "#e0a458", letterSpacing: 0 }}>builds live products</span>
          </h1>
          <p className="text-lg sm:text-xl mt-6 leading-relaxed" style={{ color: "#e8dcc4" }}>
            I build <span className="serif italic" style={{ color: "#e0a458" }}>{intros[intro]}</span> — from
            database to the last pixel of motion. This portfolio is my house.
            Scroll, and the drone flies you through it.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <button className="btn btn-solid" onClick={() => go("gym")}><span>View projects</span><span>→</span></button>
            <button className="btn btn-ghost" onClick={() => go("study")}><span>Enter the study</span></button>
            <a className="btn btn-ghost" href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer"><span>GitHub ↗</span></a>
          </div>
          <p className="sign mt-10" onClick={() => egg("foyer-sign", "\"There's no place like home.\"")}>⌂ est. 2026 · cat supervised · scroll to fly ↓</p>
        </div>
        <KeyBtn id="foyer" style={{ right: "6%", bottom: "18%" }} />
      </section>

      {/* STUDY */}
      <section id="study" data-room="study" className="room">
        <div className="reveal max-w-[1080px] w-full mx-auto">
          <p className="kicker">Room 01 · Study</p>
          <h2 className="room-head mt-3">The <span className="serif italic" style={{ color: "#b8bb26" }}>study</span></h2>
          <p className="mt-3 mb-7 max-w-[620px] opacity-85">Where the building happens. A working terminal — type commands, run the tour, find the hidden file.</p>
          <TerminalRoom onEgg={id => egg(id)} go={go} />
        </div>
        <KeyBtn id="study" style={{ left: "4%", top: "16%" }} />
      </section>

      {/* LIBRARY */}
      <section id="library" data-room="library" className="room">
        <div className="reveal max-w-[1080px] w-full mx-auto panel-light p-6 sm:p-10">
          <p className="kicker">Room 02 · Library</p>
          <h2 className="room-head mt-3">Library <span className="serif italic" style={{ color: "#c25e2e" }}>about the engineer</span></h2>
          <div className="grid md:grid-cols-2 gap-8 mt-8">
            <div>
              <p className="text-lg leading-relaxed">Gurkamalpreet Singh, B.E. CSE with Cloud Computing specialisation, 2026, based in India and working remote worldwide. I build complete products — database, backend, interface, deployment — and ship them live.</p>
              <div className="grid grid-cols-3 gap-3 mt-6 text-center">
                {[["2026", "degree"], ["01", "flagship live"], ["03", "certifications"]].map(([n, l]) => (
                  <div key={l} className="tile rounded-2xl p-4" style={{ background: "#141210", color: "#f3ead9" }}>
                    <p className="text-3xl font-extrabold">{n}</p><p className="mono text-[10px] tracking-[.2em] uppercase opacity-70">{l}</p>
                  </div>))}
              </div>
              <div className="mt-7 space-y-4">
                {STACK.map(([cat2, items]) => (
                  <div key={cat2}><p className="mono text-[11px] tracking-[.25em] uppercase opacity-60 mb-2">{cat2}</p>
                    <div className="flex flex-wrap gap-2">{items.map(s => <button key={s} className="chip" onClick={() => egg("stack-" + s)}>{s}</button>)}</div></div>
                ))}
              </div>
              <details className="mt-7 rounded-2xl p-5" style={{ border: "1px solid rgba(20,18,16,.2)" }}>
                <summary className="font-bold flex justify-between">Credentials <span className="plus">+</span></summary>
                <ul className="mt-3 space-y-2 opacity-85">
                  <li>Oracle — cloud certification</li><li>Google — certification</li><li>HackerRank — certification</li>
                </ul>
                <p className="serif italic mt-3 opacity-70">&quot;A mind needs books like a sword needs a whetstone.&quot;</p>
              </details>
            </div>
            <div>
              <p className="mono text-[11px] tracking-[.25em] uppercase opacity-60 mb-3">Pull a book from the shelf</p>
              <div className="flex gap-2 items-end" style={{ minHeight: 230 }}>
                {BOOKS.map(([title, color, text]) => (
                  <button key={title} className="spine" style={{ background: color, color: "#f3ead9", height: 200 + (title.length % 3) * 18 }}
                    onClick={() => { setBook([title, color, text]); egg("book-" + title); }}>{title}</button>
                ))}
              </div>
              <div className="tile rounded-2xl p-6 mt-5" style={{ background: "#fffaf0", border: "1px solid rgba(20,18,16,.12)" }}>
                <p className="font-extrabold text-xl">{book[0]}</p>
                <p className="mt-2 leading-relaxed opacity-85">{book[2]}</p>
              </div>
              <p className="sign mt-5" style={{ color: "#141210" }} onClick={() => egg("library-sign", "\"A reader lives a thousand lives.\"")}>quiet please · the cat is reading</p>
            </div>
          </div>
        </div>
        <KeyBtn id="library" style={{ right: "4%", top: "14%" }} />
      </section>

      {/* GYM ROOM */}
      <section id="gym" data-room="gym" className="room">
        <div className="reveal max-w-[1180px] w-full mx-auto">
          <p className="kicker">Room 03 · Gym Room</p>
          <h2 className="room-head mt-3">Projects <span className="serif italic" style={{ color: "#e0a458" }}>flip every card</span></h2>
          <p className="mt-3 mb-8 max-w-[780px] opacity-85">One flagship live, ten concept builds clearly labelled. Front is the promise, back is the detail.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROJECTS.map((p, i) => (
              <div key={p.name} className={"flip" + (flipped.has(i) ? " flipped" : "")} role="button" tabIndex={0} aria-label={`${p.name}, flip card`}
                onClick={() => { setFlipped(prev => { const n = new Set(prev); if (n.has(i)) n.delete(i); else n.add(i); return n; }); egg("card-" + i); }}
                onKeyDown={e => { if (e.key === "Enter") (e.target as HTMLElement).click(); }}>
                <div className="flip-inner">
                  <div className="face" style={{ background: p.color, color: "#f3ead9" }}>
                    <span className="chip self-start">{p.status}</span>
                    <p className="text-3xl font-extrabold leading-tight mt-5">{p.name}</p>
                    <p className="serif italic text-lg mt-3 opacity-90">{p.line}</p>
                    <span className="mt-auto mono text-[11px] tracking-[.25em] uppercase opacity-75">tap to flip ↻</span>
                  </div>
                  <div className="face back panel" style={{ color: "#f3ead9" }}>
                    <p className="font-bold">{p.name}</p>
                    <p className="text-sm leading-relaxed mt-3 opacity-90">{p.desc}</p>
                    <div className="flex flex-wrap gap-2 mt-4">{p.stack.map(s => <span key={s} className="chip">{s}</span>)}</div>
                    <span className="mt-auto pt-4">
                      {p.link
                        ? <a href={p.link} target="_blank" rel="noreferrer" className="btn btn-solid" style={{ padding: "10px 18px" }} onClick={e => e.stopPropagation()}><span>{p.linkLabel}</span></a>
                        : <span className="mono text-[11px] tracking-[.2em] uppercase opacity-70">Concept · in progress · no fake link</span>}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <KeyBtn id="gym" style={{ left: "3%", bottom: "8%" }} />
      </section>

      {/* ARCADE */}
      <section id="arcade" data-room="arcade" className="room">
        <div className="reveal max-w-[760px] w-full mx-auto panel crt p-6 sm:p-9">
          <p className="kicker">Room 04 · Arcade</p>
          <h2 className="room-head mt-3" style={{ fontSize: "clamp(2.2rem,5vw,4.2rem)" }}>Arcade <span className="serif italic" style={{ color: "#8ec07c" }}>insert coin</span></h2>
          <p className="mt-3 mb-6 opacity-85">Four small retro games. Keyboard or touch. High scores stay on your device.</p>
          <Games onEgg={id => egg(id)} onScore={(g, s) => { if (s >= 100) egg("score-100-" + g, "100+! Key hint: check the corners of every room."); }} />
        </div>
        <KeyBtn id="arcade" style={{ right: "5%", bottom: "10%" }} />
      </section>

      {/* LAB */}
      <section id="lab" data-room="lab" className="room">
        <div className="reveal max-w-[980px] w-full mx-auto text-center">
          <p className="kicker">Room 05 · Lab</p>
          <h2 className="room-head mt-4">Let&apos;s build<br /><span className="serif italic" style={{ color: "#83a598" }}>something live.</span></h2>
          <p className="mt-6 text-lg opacity-90 max-w-[560px] mx-auto">Full-stack and cloud products, shipped end to end. The fastest door is GitHub.</p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <a className="btn btn-solid" href="https://github.com/Gurkamxl" target="_blank" rel="noreferrer"><span>GitHub ↗</span></a>
            <a className="btn btn-ghost" href="https://gym-v2-five.vercel.app" target="_blank" rel="noreferrer"><span>Live gym demo ↗</span></a>
            <button className="btn btn-ghost" onClick={() => go("foyer")}><span>Fly back to foyer ↑</span></button>
          </div>
          <div className="panel p-6 mt-10 text-left">
            {keys.length >= 5 ? (
              <><p className="font-extrabold text-xl">Lab secret unlocked</p>
                <p className="mt-2 opacity-90">You found all five keys and {eggs.length} easter eggs. The cat has filed your visitor report under &quot;hire this one&apos;s audience&quot;. Final line, earned: <span className="serif italic">&quot;Believe in the me that believes in you.&quot;</span></p></>
            ) : (
              <><p className="font-extrabold text-xl">Keys {keys.length}/5 keys found</p>
                <p className="mt-2 opacity-90">A key hides in every room — foyer, study, library, gym, arcade. Find all five to open the Lab secret. Contact above works either way.</p></>
            )}
            <p className="mono text-[11px] mt-4 opacity-60">rooms visited {visited.length}/6 · eggs {eggs.length} · progress saved on this device</p>
          </div>
        </div>
        <KeyBtn id="lab" style={{ left: "6%", top: "18%" }} />
        <footer className="relative z-10 mt-16 overflow-hidden">
          <div className="marquee">{Array(2).fill(["Gurkamalpreet Singh", "Software Engineer", "Cloud Computing 2026", "India · Remote", "Cat Supervised", "There's No Place Like Home"]).flat().map((w, i) => <span key={i}>{w} ✦</span>)}</div>
          <button className="block mx-auto mt-8 font-extrabold uppercase leading-none transition-transform hover:scale-[1.02]"
            style={{ fontSize: "clamp(2.6rem,9vw,7.5rem)", color: "transparent", WebkitTextStroke: "1px rgba(243,234,217,.4)" }}
            onClick={() => { egg("footer", "\"I'll be back.\""); say("\"I'll be back.\""); }}>Gurkamalpreet</button>
          <p className="text-center mono text-[11px] opacity-60 mt-5">© 2026 Gurkamalpreet Singh · The Engineer&apos;s House · press ` for the study</p>
        </footer>
      </section>

      {/* cat guide */}
      <div className="catwrap">
        <div className="bubble" key={cat}>{cat}</div>
        <button className="catbtn" aria-label="Talk to the cat" onClick={() => {
          const n = catClicks + 1; setCatClicks(n);
          const lines = ["Yes?", "Petting tax: one star on GitHub.", "\"Whatever you lose, you'll find it again.\"", "Five keys. I hid them. Allegedly.", "\"Believe in the me that believes in you.\"", "Okay. You may stay in the house."];
          setCat(lines[Math.min(n - 1, lines.length - 1)]);
          if (n === 5 || n === 10) egg("cat-" + n, `Cat clicked ${n} times. Achievement unlocked.`);
        }}>
          <svg width="64" height="72" viewBox="0 0 64 72" aria-hidden>
            <path className="tail" d="M10 52 Q-2 40 4 26" stroke="#100d0b" strokeWidth="6" fill="none" strokeLinecap="round" />
            <ellipse cx="34" cy="54" rx="20" ry="15" fill="#100d0b" />
            <circle cx="36" cy="30" r="17" fill="#100d0b" />
            <path d="M23 20 L20 6 L33 14 Z" fill="#100d0b" /><path d="M49 20 L52 6 L39 14 Z" fill="#100d0b" />
            <circle cx="30" cy="30" r="2.4" fill="#e0a458" /><circle cx="43" cy="30" r="2.4" fill="#e0a458" />
            <path d="M33 38 Q36 40 40 38" stroke="#e0a458" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </main>
  );
}
