"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ---------- content ---------- */
const GITHUB = "https://github.com/Gurkamxl";
const GYM = "https://gym-v2-five.vercel.app";
const FORTUNES = [
  "First rule of this terminal: you do not talk about this terminal.",
  "May the Force be with your deploy.",
  "I'll be back. — every bug you thought you fixed",
  "Believe in the me that believes in you.",
  "A wizard is never late. Neither is a good commit.",
  "Why so serious? Ship it.",
  "The cake is a lie. The deadline is not.",
  "Plus Ultra. Then refactor.",
  "Winter is coming. So is the January gym rush.",
  "There is no spoon. There is only state management.",
  "To infinity and beyond — or at least to production.",
  "Hard work is worthless for those that don't believe in themselves.",
];
const TIPS = [
  "type `help` — every command, grouped",
  "try `fastfetch` — the machine, in one screen",
  "press Tab — autocomplete finishes your thought",
  "`top` shows live processes. coffee is one of them",
  "type `rules` — you know which rules",
  "there is a hidden file. `ls -la` knows",
  "`matrix` if you must. Esc to leave",
  "click the books. the cat approves",
  "type `meow`. scientifically necessary",
  "↑ brings back your last command",
];
const CAT_LINES = [
  "shhh… I'm coding. You explore the portfolio.",
  "ok fine. type `help`, I'll allow it.",
  "this is why the build fails.",
  "petting tax: one star on GitHub.",
  "…one more click and I deploy on a Friday.",
  "Believe in the me that believes in your click.",
];
const COMMANDS = ["help","whoami","fastfetch","neofetch","top","skills","projects","contact","about","ls","cat","pwd","cd","echo","date","uptime","history","clear","banner","music","enter","open","retro","exit","tour","replay","sudo","rm","matrix","coffee","fortune","cowsay","sl","vim","nano","ping","hack","meow","secret","rules","konami","stack","gym","github","whois"];
const FILES: Record<string,string[]> = {
  "about.txt": ["Gurkamalpreet Singh — software engineer, India (remote worldwide).","B.E. CSE, Cloud Computing, 2026. Builds full-stack + cloud products end to end."],
  "skills.txt": ["Next.js · TypeScript · React · Node · Supabase/Postgres · Vercel · Three.js · GSAP"],
  "projects.txt": ["Flagship: gym management system — live. Plus concept builds in progress, labelled honestly."],
  "contact.txt": [`GitHub: ${GITHUB}`],
  ".secret": ["You found it. The cat knew you would.","First rule: tell everyone about this portfolio. (This rule overrides the other one.)"],
};
type Line = { id:number; cls?:string; node:React.ReactNode };
let lid = 0;
const L = (node:React.ReactNode, cls=""):Line => ({ id:++lid, node, cls });
const sleep = (ms:number)=>new Promise(r=>setTimeout(r,ms));

/* ---------- audio (WebAudio, off by default) ---------- */
let actx: AudioContext|null = null, blipGain: GainNode|null = null, musicNodes: OscillatorNode[] = [], musicGain: GainNode|null = null;
function audio(){ if(!actx){ actx = new (window.AudioContext||(window as any).webkitAudioContext)(); blipGain = actx.createGain(); blipGain.gain.value=.12; blipGain.connect(actx.destination);} if(actx.state==="suspended") actx.resume(); return actx; }
function blip(){ try{ const a=audio(); const o=a.createOscillator(), g=a.createGain(); o.type="square"; o.frequency.value=900+Math.random()*500; g.gain.setValueAtTime(.5,a.currentTime); g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.05); o.connect(g); g.connect(blipGain!); o.start(); o.stop(a.currentTime+.06);}catch{} }
function stopBlips(){ try{ if(blipGain&&actx){ blipGain.gain.cancelScheduledValues(actx.currentTime); blipGain.gain.setValueAtTime(0,actx.currentTime); blipGain.gain.linearRampToValueAtTime(.12,actx.currentTime+.4);} }catch{} }
function setMusic(on:boolean){ try{ const a=audio(); musicNodes.forEach(o=>{try{o.stop()}catch{}}); musicNodes=[]; if(!on) return;
  musicGain=a.createGain(); musicGain.gain.value=0; musicGain.gain.linearRampToValueAtTime(.045,a.currentTime+1.2); musicGain.connect(a.destination);
  [110,164.81,220,261.63].forEach((f,i)=>{ const o=a.createOscillator(); o.type=i<2?"sine":"triangle"; o.frequency.value=f; o.detune.value=i*3-4; o.connect(musicGain!); o.start(); musicNodes.push(o); });
}catch{} }

const GS_LOGO = [" ██████╗ ███████╗","██╔════╝ ██╔════╝","██║  ███╗███████╗","██║   ██║╚════██║","╚██████╔╝███████║"," ╚═════╝ ╚══════╝"];
function Logo({spin}:{spin:number}){ return <pre aria-hidden className="gslogo" style={{transform:`rotate(${spin}deg)`}}>{GS_LOGO.map((r,i)=><div key={i}><span className="c-orange">{r.slice(0,9)}</span><span className="c-yellow">{r.slice(9)}</span></div>)}</pre>; }

export default function TerminalWorld(){
  const [phase,setPhase]=useState<"boot"|"welcome"|"gate"|"terminal"|"entered">("boot");
  const [bootPct,setBootPct]=useState(0);
  const [lines,setLines]=useState<Line[]>([]);
  const [input,setInput]=useState("");
  const [history,setHistory]=useState<string[]>([]);
  const [hIdx,setHIdx]=useState(-1);
  const [tourStep,setTourStep]=useState(0); // 0 idle, 1..5, 6 done
  const [tourTyping,setTourTyping]=useState<string|null>(null);
  const [music,setMusicState]=useState(false);
  const [matrix,setMatrix]=useState(false);
  const [crash,setCrash]=useState(false);
  const [topMode,setTopMode]=useState(false);
  const [topTick,setTopTick]=useState(0);
  const [speech,setSpeech]=useState("type `help` — every command, grouped");
  const [tipIdx,setTipIdx]=useState(0);
  const [catClicks,setCatClicks]=useState(0);
  const [disturbed,setDisturbed]=useState(false);
  const [coffeeBar,setCoffeeBar]=useState(72);
  const [lampOn,setLampOn]=useState(true);
  const [palette,setPalette]=useState(0);
  const [fastKeys,setFastKeys]=useState(false);
  const [steamBurst,setSteamBurst]=useState(false);
  const [clockMode,setClockMode]=useState(0);
  const [now,setNow]=useState<Date|null>(null);
  const [spin,setSpin]=useState(0);
  const [replayHint,setReplayHint]=useState(false);
  const [toast,setToast]=useState("");
  const [cursor,setCursor]=useState({x:-100,y:-100,down:false});
  const [reduced,setReduced]=useState(false);
  const startRef=useRef(Date.now());
  const tourToken=useRef(0);
  const inputRef=useRef<HTMLInputElement>(null);
  const scrollRef=useRef<HTMLDivElement>(null);
  const matrixRef=useRef<HTMLCanvasElement>(null);
  const enteredRef=useRef(false);

  const uptime=()=>{ const s=Math.floor((Date.now()-startRef.current)/1000); return `${Math.floor(s/60)}m ${s%60}s`; };
  const push=useCallback((...ls:Line[])=>setLines(p=>[...p.slice(-400),...ls]),[]);
  const showToast=(t:string)=>{ setToast(t); setTimeout(()=>setToast(""),3200); };

  /* boot -> welcome -> gate (repeat: straight terminal, ?welcome=1 forces) */
  useEffect(()=>{
    const rm=window.matchMedia("(prefers-reduced-motion: reduce)").matches; setReduced(rm);
    const force=new URLSearchParams(location.search).has("welcome");
    const visited=localStorage.getItem("gs-terminal-visited")==="1";
    if(visited&&!force&&!rm){ setPhase("terminal"); return; }
    if(rm){ setPhase("terminal"); return; }
    let p=0; const iv=setInterval(()=>{ p+=Math.random()*16+7; if(p>=100){p=100;clearInterval(iv); setTimeout(()=>setPhase("welcome"),220);} setBootPct(Math.floor(p)); },110);
    return ()=>clearInterval(iv);
  },[]);
  useEffect(()=>{ if(phase!=="welcome")return; const t=setTimeout(()=>setPhase("gate"),2840); return ()=>clearTimeout(t); },[phase]);
  useEffect(()=>{ if(phase==="terminal"){ localStorage.setItem("gs-terminal-visited","1"); setTimeout(()=>inputRef.current?.focus(),60);} },[phase]);
  useEffect(()=>{ setNow(new Date()); const iv=setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(iv); },[]);
  useEffect(()=>{ const iv=setInterval(()=>{ setTipIdx(i=>{const n=(i+1)%TIPS.length; setSpeech(TIPS[n]); return n;}); },5600); return ()=>clearInterval(iv); },[]);
  useEffect(()=>{ scrollRef.current?.scrollTo({top:scrollRef.current.scrollHeight,behavior:reduced?"auto":"smooth"}); },[lines,tourTyping,reduced]);
  useEffect(()=>{ if(!topMode)return; const iv=setInterval(()=>setTopTick(t=>t+1),700); return ()=>clearInterval(iv); },[topMode]);
  useEffect(()=>{ const mv=(e:PointerEvent)=>setCursor(c=>({...c,x:e.clientX,y:e.clientY}));
    const dn=()=>setCursor(c=>({...c,down:true})), up=()=>setCursor(c=>({...c,down:false}));
    window.addEventListener("pointermove",mv); window.addEventListener("pointerdown",dn); window.addEventListener("pointerup",up);
    return ()=>{window.removeEventListener("pointermove",mv);window.removeEventListener("pointerdown",dn);window.removeEventListener("pointerup",up);}; },[]);
  /* konami + typed eggs */
  useEffect(()=>{ const seq=["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"]; let i=0; let typed="";
    const h=(e:KeyboardEvent)=>{ i=(e.key===seq[i])?i+1:(e.key===seq[0]?1:0); if(i===seq.length){i=0;showToast("Konami accepted. The cat bows. 🐾"); setSpeech("30 lives. Spend them shipping.");}
      if(e.key.length===1){ typed=(typed+e.key.toLowerCase()).slice(-6); if(typed.endsWith("meow")){showToast("meow received. 🐾");} if(typed.endsWith("hire")){showToast("hire — excellent command. Try `contact`.");} } };
    window.addEventListener("keydown",h); return ()=>window.removeEventListener("keydown",h); },[]);
  /* matrix rain */
  useEffect(()=>{ if(!matrix)return; const cv=matrixRef.current; if(!cv)return; const ctx=cv.getContext("2d")!; cv.width=innerWidth; cv.height=innerHeight;
    const cols=Math.floor(cv.width/16), drops=Array(cols).fill(0).map(()=>Math.random()*40);
    const iv=setInterval(()=>{ ctx.fillStyle="rgba(29,32,33,.14)"; ctx.fillRect(0,0,cv.width,cv.height); ctx.fillStyle="#b8bb26"; ctx.font="15px monospace";
      drops.forEach((y,i)=>{ ctx.fillText("アイウエオカキクケコ01GS"[Math.floor(Math.random()*15)],i*16,y*16); drops[i]=y*16>cv.height&&Math.random()>.976?0:y+1; }); },50);
    const esc=(e:KeyboardEvent)=>{ if(e.key==="Escape") setMatrix(false); }; window.addEventListener("keydown",esc);
    return ()=>{clearInterval(iv);window.removeEventListener("keydown",esc);}; },[matrix]);

  useEffect(()=>{ if(lines.length===0) setLines([L(<span><span className="c-gray">Last login: </span>{new Date().toDateString()} <span className="c-gray">on ttys001</span></span>),
    L(<span><b>Gurkamalpreet Singh</b> <span className="c-gray">— Software Engineer · India · remote worldwide</span></span>),
    L(<><span className="c-gray">Type </span><button className="cmdlink" onClick={()=>runRef.current("help")}>help</button><span className="c-gray">, press </span><span className="c-yellow">▶ play</span><span className="c-gray"> for the tour, or </span><span className="c-green">Enter</span><span className="c-gray"> to go inside.</span></>)]); },[]); // eslint-disable-line

  const enter=useCallback(()=>{ tourToken.current++; stopBlips(); enteredRef.current=true; setPhase("entered"); },[]);
  const toggleMusic=(on?:boolean)=>{ const v=on??!music; setMusicState(v); setMusic(v); if(!v) stopBlips(); };

  const run=useCallback((raw:string, echo=true)=>{
    const cmd=raw.trim(); const [base,...args]=cmd.split(/\s+/); const b=(base||"").toLowerCase();
    if(echo) push(L(<span><span className="c-green">guest</span><span className="c-gray">@</span><span className="c-aqua">portfolio</span><span className="c-gray">:~$</span> <span className="c-fg">{cmd}</span></span>));
    if(!cmd) return;
    const out=(...ls:Line[])=>push(...ls);
    switch(b){
      case "help": out(
        L(<span className="c-yellow">— start here</span>),
        ...["whoami","fastfetch","skills","projects","contact","tour"].map(c=>L(<span>  <button className="cmdlink" onClick={()=>runRef.current(c)}>{c}</button></span>)),
        L(<span className="c-yellow">— explore</span>),
        L(<span className="c-gray">  ls · cat &lt;file&gt; · about · stack · gym · github · date · uptime · history · banner · clear</span>),
        L(<span className="c-yellow">— system</span>),
        L(<span className="c-gray">  top · music on/off · enter · retro · exit</span>),
        L(<span className="c-yellow">— do not press</span>),
        L(<span className="c-gray">  sudo · rm · matrix · coffee · fortune · cowsay · sl · vim · ping · hack · meow · secret · rules · konami</span>)); break;
      case "whoami": case "whois": out(L(<b>Gurkamalpreet Singh</b>),L(<span className="c-gray">Software Engineer — B.E. CSE, Cloud Computing, 2026 · India, remote worldwide.</span>),L("I build full-stack and cloud products end to end — database to the last pixel of motion.")); break;
      case "fastfetch": case "neofetch": out(
        L(<span><span className="c-orange">guest</span><span className="c-gray">@</span><span className="c-aqua">portfolio</span></span>),
        L(<span className="c-gray">─────────────────────────</span>),
        ...[["OS","GS-OS (terminal world)"],["Host","Gurkamalpreet Singh"],["Kernel","software-engineer 2026"],["Uptime",uptime()],["Shell","guest-shell · Gruvbox"],["Degree","B.E. CSE · Cloud Computing"],["Location","India · remote worldwide"],["Flagship","gym management system — live"]].map(([k,v])=>L(<span><span className="c-yellow">{k.padEnd(9)}</span><span className="c-gray">: </span>{v}</span>)),
        L(<span>{["#fb4934","#b8bb26","#fabd2f","#83a598","#d3869b","#8ec07c","#fe8019","#ebdbb2"].map(c=><span key={c} style={{background:c,color:c}}>███</span>)}</span>)); break;
      case "skills": case "stack": out(
        L(<span className="c-yellow">Languages   </span>),L("  TypeScript · JavaScript · SQL · Rust (learning in public)"),
        L(<span className="c-yellow">Frontend    </span>),L("  Next.js · React · Tailwind · Three.js · GSAP · Framer Motion"),
        L(<span className="c-yellow">Backend     </span>),L("  Node · Postgres / Supabase · REST · auth · payments flows"),
        L(<span className="c-yellow">Cloud/Tools </span>),L("  Vercel · Git/GitHub · cloud computing (degree specialisation)")); break;
      case "projects": out(
        L(<span><span className="c-green">● LIVE</span>  <b>Gym management system</b> — owner console, member portal, public gym site.</span>),
        L(<span>  demo: <a className="c-blue underline" href={GYM} target="_blank" rel="noreferrer">{GYM}</a></span>),
        L(<span><span className="c-yellow">◐ CONCEPT</span>  salon/clinic booking · freelancer invoicing · enquiry responder</span>),
        L(<span className="c-gray">  labelled concept / in progress — no invented clients, ever.</span>),
        L(<span><span className="c-green">● LIVE</span>  This portfolio — you are inside world one.</span>)); break;
      case "contact": out(L(<span>GitHub: <a className="c-blue underline" href={GITHUB} target="_blank" rel="noreferrer">{GITHUB}</a></span>),L(<span className="c-gray">Fastest route in. The cat reads everything first.</span>)); break;
      case "about": out(...FILES["about.txt"].map(t=>L(t))); break;
      case "ls": out(L(<span>{(args.includes("-la")||args.includes("-a"))?"about.txt  skills.txt  projects.txt  contact.txt  .secret":"about.txt  skills.txt  projects.txt  contact.txt"}</span>)); break;
      case "cat": { const f=args[0]; if(!f) out(L(<span className="c-gray">usage: cat &lt;file&gt; — try `ls`</span>));
        else if(FILES[f]) out(...FILES[f].map(t=>L(t)));
        else if(f==="meow") out(L("  /\\_/\\"),L(" ( o.o )  meow."));
        else out(L(<span className="c-red">cat: {f}: No such file. The cat checked twice.</span>)); break; }
      case "pwd": out(L("/home/guest/portfolio")); break;
      case "cd": out(L(<span className="c-gray">cd: every road here leads to the next world. Try `enter`.</span>)); break;
      case "echo": out(L(args.join(" ")||"")); break;
      case "date": out(L(new Date().toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"full",timeStyle:"medium"})+" IST")); break;
      case "uptime": out(L(`up ${uptime()} · 1 user (you) · load average: creativity, coffee, cat`)); break;
      case "history": out(...(history.length?history.map((h,i)=>L(`  ${i+1}  ${h}`)):[L(<span className="c-gray">no history yet. Make some.</span>)])); break;
      case "clear": setLines([]); break;
      case "banner": out(L(<span><b>Gurkamalpreet Singh</b> <span className="c-gray">— Software Engineer · India · remote worldwide</span></span>)); break;
      case "music": if(args[0]==="off"){toggleMusic(false);out(L("music off. Silence, professionally."));} else {toggleMusic(true);out(L("music on — subtle, generated live, no files were harmed."));} break;
      case "enter": case "open": enter(); break;
      case "retro": out(L(<span className="c-purple">retro world is world three — insert coin later. Terminal first, 100%.</span>)); break;
      case "exit": out(L(<span className="c-gray">There is no exit. There is only `enter`. (Or close the tab, no hard feelings.)</span>)); break;
      case "tour": case "replay": startTour(); break;
      case "top": setTopMode(true); break;
      case "sudo": out(L(cmd.includes("sandwich")?<span className="c-green">Okay. 🥪 One sandwich, sudo-powered.</span>:<span className="c-red">guest is not in the sudoers file. This incident will be reported to the cat.</span>)); break;
      case "rm": if(cmd.includes("-rf")){ setCrash(true); setTimeout(()=>{setCrash(false); out(L(<span className="c-green">…rebooted. Nice try. Everything is exactly where you left it.</span>));},2400);} else out(L(<span className="c-gray">rm: permission denied by common sense.</span>)); break;
      case "matrix": setMatrix(true); out(L(<span className="c-green">Wake up, guest… Esc to leave the Matrix.</span>)); break;
      case "coffee": setCoffeeBar(96); setSteamBurst(true); setTimeout(()=>setSteamBurst(false),1600); out(L("☕ Coffee refilled. Productivity +40%, sleep −100%.")); break;
      case "fortune": out(L(<span className="c-purple">“{FORTUNES[Math.floor(Math.random()*FORTUNES.length)]}”</span>)); break;
      case "cowsay": { const m=args.join(" ")||"moo"; out(L(` ${"_".repeat(m.length+2)}`),L(`< ${m} >`),L(` ${"-".repeat(m.length+2)}`),L("        \\   ^__^"),L("         \\  (oo)\\_______"),L("            (__)\\       )\\/\\"),L("                ||----w |")); break; }
      case "sl": out(L("      ====        ________                ___________"),L("  _D _|  |_______/        \\__I_I_____===__|_________|"),L("   |(_)---  |   H\\________/ |   |        =|___ ___|"),L(<span className="c-gray">You typed `sl`, not `ls`. The train forgives you.</span>)); break;
      case "vim": case "nano": out(L(<span className="c-gray">{b}: opened. Exiting is left as an exercise. (Esc, then :q! — you're welcome.)</span>)); break;
      case "ping": out(L(`PING ${args[0]||"portfolio"}: 64 bytes · time=${(Math.random()*8+2).toFixed(1)}ms · the cat is awake`)); break;
      case "hack": out(L(<span className="c-green">Accessing mainframe…</span>),L(<span className="c-gray">Just kidding. Real engineers ask permission first.</span>)); break;
      case "meow": out(L("  /\\_/\\"),L(" ( o.o )"),L("  > ^ <   meow.")); setSpeech("meow. (that was professional)"); break;
      case "secret": out(L(<span className="c-purple">Secrets: hidden file (`ls -la`) · Konami code · type meow/hire · click the cat 5 times · `rules`.</span>)); break;
      case "rules": out(L(<span className="c-yellow">1st RULE:</span>),L("You do not talk about this terminal."),L(<span className="c-yellow">2nd RULE:</span>),L("You DO talk about this portfolio. Everywhere."),L(<span className="c-gray">3rd rule: if this is your first visit, you have to type `help`.</span>)); break;
      case "konami": out(L("↑ ↑ ↓ ↓ ← → ← → B A — try it for real.")); break;
      case "gym": out(L(<span>Gym system live: <a className="c-blue underline" href={GYM} target="_blank" rel="noreferrer">{GYM}</a></span>)); break;
      case "github": out(L(<span><a className="c-blue underline" href={GITHUB} target="_blank" rel="noreferrer">{GITHUB}</a></span>)); break;
      default: { const near=COMMANDS.find(c=>c.startsWith(b.slice(0,3))&&b.length>=2);
        out(L(<span className="c-red">{b}: command not found</span>), ...(near?[L(<span className="c-gray">did you mean </span>)]:[]),
        ...(near?[L(<span>  <button className="cmdlink" onClick={()=>runRef.current(near)}>{near}</button> ?</span>)]:[L(<span className="c-gray">try `help` — even heroes read the manual.</span>)])); }
    }
  },[history]); // eslint-disable-line
  const runRef=useRef(run); runRef.current=run;

  const startTour=useCallback(async()=>{
    const token=++tourToken.current; setReplayHint(false); setPhase("terminal");
    const cmds=["whoami","fastfetch","skills","projects","contact"];
    for(let i=0;i<cmds.length;i++){
      if(tourToken.current!==token) return;
      setTourStep(i+1);
      let typed="";
      for(const ch of cmds[i]){ if(tourToken.current!==token){setTourTyping(null);return;} typed+=ch; setTourTyping(typed); blip(); await sleep(55+Math.random()*85); }
      await sleep(320); if(tourToken.current!==token){setTourTyping(null);return;}
      setTourTyping(null); runRef.current(cmds[i]); await sleep(950);
    }
    if(tourToken.current!==token) return;
    stopBlips(); setTourStep(6); setReplayHint(true);
    push(L(<span className="c-green">✓ tour complete.</span>),L(<span className="c-gray">Press Enter or use the enter button to go inside · stay and type `help` · Tab accepts `tour` to replay.</span>));
  },[push]);
  const stopTour=()=>{ tourToken.current++; stopBlips(); setTourTyping(null); setTourStep(0); };

  const ghost=useMemo(()=>{ if(!input||input.includes(" "))return ""; const m=COMMANDS.find(c=>c.startsWith(input.toLowerCase())&&c!==input.toLowerCase()); return m?m.slice(input.length):""; },[input]);

  const onKey=(e:React.KeyboardEvent)=>{
    if(topMode){ if(["q","Escape"].includes(e.key)||(e.ctrlKey&&e.key==="c")){setTopMode(false); push(L(<span className="c-gray">top closed. Processes continue without supervision.</span>));} return; }
    if(e.key==="Enter"){ const v=input; setInput(""); setHIdx(-1);
      if(tourStep>0&&tourStep<6) stopTour();
      if(!v.trim()){ enter(); return; }
      setHistory(h=>[...h,v]); setReplayHint(false); run(v); }
    else if(e.key==="Tab"){ e.preventDefault(); if(replayHint&&!input){setInput("tour");setReplayHint(false);} else if(ghost) setInput(input+ghost); }
    else if(e.key==="ArrowRight"&&replayHint&&!input){ setInput("tour"); setReplayHint(false); }
    else if(e.key==="ArrowUp"){ e.preventDefault(); if(history.length){ const i=hIdx<0?history.length-1:Math.max(0,hIdx-1); setHIdx(i); setInput(history[i]); } }
    else if(e.key==="ArrowDown"){ e.preventDefault(); if(hIdx>=0){ const i=hIdx+1; if(i>=history.length){setHIdx(-1);setInput("");} else {setHIdx(i);setInput(history[i]);} } }
    else if(e.ctrlKey&&e.key.toLowerCase()==="l"){ e.preventDefault(); setLines([]); }
    else if(e.ctrlKey&&e.key.toLowerCase()==="c"){ e.preventDefault(); push(L(<span><span className="c-green">guest</span><span className="c-gray">@portfolio:~$</span> {input}^C</span>)); setInput(""); if(tourStep>0&&tourStep<6)stopTour(); }
    else if(e.key.length===1&&tourStep>0&&tourStep<6){ stopTour(); }
  };

  const catClick=()=>{ const n=catClicks+1; setCatClicks(n); setDisturbed(true); setSpeech(CAT_LINES[Math.min(n-1,CAT_LINES.length-1)]);
    setTimeout(()=>setDisturbed(false),3600); };
  const item=(name:string,fn:()=>void)=>(e:React.SyntheticEvent)=>{ e.stopPropagation(); fn(); };
  const clockStr=(now??new Date(0)).toLocaleTimeString("en-IN",{timeZone:"Asia/Kolkata",hour12:clockMode===1,hour:"2-digit",minute:"2-digit",second:"2-digit"});
  const dateStr=(now??new Date(0)).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata",weekday:"short",day:"numeric",month:"short",year:"numeric"});

  if(phase==="entered") return (
    <main className="entered">
      <div className="cursor-block" style={{left:cursor.x,top:cursor.y,transform:`translate(-50%,-50%) scale(${cursor.down?.8:1})`}}/>
      <p className="kicker2">WORLD 01 · TERMINAL — COMPLETE</p>
      <h1>Gurkamalpreet<br/>Singh<span className="c-orange">.</span></h1>
      <p className="entered-sub">The next world is being built. For now, the terminal is the whole show — and it has secrets.</p>
      <div className="entered-btns">
        <button className="enter-btn" onClick={()=>{enteredRef.current=false;setPhase("terminal");}}>← back to terminal</button>
        <a className="enter-btn ghost" href={GITHUB} target="_blank" rel="noreferrer">GitHub ↗</a>
        <a className="enter-btn ghost" href={GYM} target="_blank" rel="noreferrer">Gym demo ↗</a>
      </div>
      <p className="c-gray mono-sm">“I'll be back.” — world two, soon.</p>
    </main>);

  return (
    <main className="termworld" onClick={()=>inputRef.current?.focus()}>
      <div className="cursor-block" style={{left:cursor.x,top:cursor.y,transform:`translate(-50%,-50%) scale(${cursor.down?.8:1})`}}/>
      {toast&&<div className="toast2">{toast}</div>}
      {matrix&&<canvas ref={matrixRef} className="matrixcv" onClick={()=>setMatrix(false)}/>}
      {crash&&<div className="crash"><p className="c-red">KERNEL PANIC — rm -rf /</p><p className="c-gray">rebooting… the cat is holding the power button</p></div>}

      {phase==="boot"&&<div className="boot">
        <button className="skip" onClick={e=>{e.stopPropagation();enter();}}>skip boot →</button>
        <div className="boot-inner">
          <p className="c-gray">GS-OS · terminal world</p>
          <h2>Gurkamalpreet Singh</h2>
          <div className="bootbar"><div style={{width:bootPct+"%"}}/></div>
          <p className="c-gray">{bootPct}% · loading creativity, coffee, cat…</p>
          <p className="c-purple">“A wizard is never late.”</p>
        </div></div>}

      {phase==="welcome"&&<div className="welcome" onClick={e=>{e.stopPropagation();setPhase("gate");}}>
        <div className="welcome-slats"/>
        <p className="kicker2">WORLD 01 · TERMINAL</p>
        <h2>Welcome<span className="c-orange">.</span></h2>
        <p className="serif-i">to Gurkamalpreet Singh's corner of the internet</p>
        <p className="c-gray mono-sm">click / Enter / Esc to skip</p>
      </div>}

      <div className={`termwrap ${phase==="gate"?"blurred":""}`} aria-hidden={phase==="gate"}>
        <header className="termhead">
          <button className="logobtn" title="GS — click to spin" onClick={e=>{e.stopPropagation();setSpin(s=>s+360);}}><Logo spin={spin}/></button>
          <div className="headmeta">
            <span><span className="c-green">guest</span><span className="c-gray">@</span><span className="c-aqua">portfolio</span><span className="c-gray"> · terminal world</span></span>
            <span className="c-gray hide-m">India {now?clockStr:"--:--:--"} IST</span>
          </div>
          <div className="headbtns">
            <button onClick={e=>{e.stopPropagation();toggleMusic();}} title="music">{music?"♪ on":"♪ off"}</button>
            <button onClick={e=>{e.stopPropagation();enter();}}>skip →</button>
          </div>
        </header>

        <div className="termbody">
          <section className="termleft">
            <div className="termout" ref={scrollRef}>
              {lines.map(l=><div key={l.id} className={`tline ${l.cls}`}>{l.node}</div>)}
              {topMode&&<div className="topbox">
                <div className="c-yellow">top — live processes · q / Esc to exit</div>
                <div className="c-gray">PID   COMMAND          CPU%   MEM</div>
                {[["101","creativity",62],["102","orbit-machine",34],["103","coffee",coffeeBar],["104","cat",disturbed?12:88],["105","deadline",47],["106","imposter-syndrome",3]].map(([pid,name,base],i)=>{
                  const v=Math.max(1,Math.min(99,Number(base)+Math.round(Math.sin(topTick+i*1.7)*9)));
                  return <div key={pid}>{String(pid).padEnd(6)}{String(name).padEnd(17)}{String(v).padStart(3)}%   {"█".repeat(Math.round(v/10))}</div>;})}
              </div>}
              <div className="promptline">
                <span><span className="c-green">guest</span><span className="c-gray">@</span><span className="c-aqua">portfolio</span><span className="c-gray">:~$</span></span>
                {tourTyping!==null
                  ? <span className="c-fg"> {tourTyping}<span className="caret"/></span>
                  : <span className="inputwrap">
                      <input ref={inputRef} value={input} onChange={e=>{setInput(e.target.value); if(e.target.value)setReplayHint(false);}}
                        onKeyDown={onKey} aria-label="terminal input" autoComplete="off" autoCapitalize="off" spellCheck={false}
                        style={{width:`${Math.max(input.length,1)}ch`}}/>
                      {ghost&&<span className="ghost">{ghost}</span>}
                      {replayHint&&!input&&<button className="ghostbtn" onClick={e=>{e.stopPropagation();setInput("tour");setReplayHint(false);inputRef.current?.focus();}}>tour</button>}
                      <span className="caret"/>
                      {replayHint&&<span className="c-gray hint"> ↹ replay · ↵ go inside</span>}
                    </span>}
              </div>
            </div>
            {tourStep>0&&tourStep<6&&<div className="tourbar">
              <span className="c-gray">tour {tourStep}/5</span>
              <span className="tourprog">{[1,2,3,4,5].map(i=><i key={i} className={i<=tourStep?"on":""}/>)}</span>
              <button onClick={e=>{e.stopPropagation();stopTour();}}>■ stop</button>
            </div>}
            <div className="chips">
              {["help","whoami","fastfetch","skills","projects","contact","tour","meow"].map(c=>
                <button key={c} className="term-chip" onClick={e=>{e.stopPropagation(); c==="tour"?startTour():run(c);}}>{c}</button>)}
              <button className="term-chip enterchip" onClick={e=>{e.stopPropagation();enter();}}>↵ enter</button>
            </div>
          </section>

          <aside className="pane" onClick={e=>e.stopPropagation()}>
            <div className="pane-top">
              <div className="pane-label">pane 01 · cat@work · <span className={disturbed?"c-red":"c-green"}>● {disturbed?"disturbed":"coding"}</span></div>
              <svg viewBox="0 0 360 250" className="workspace" role="img" aria-label="Cat coding at a desk">
                {lampOn&&<ellipse cx="70" cy="120" rx="95" ry="80" fill="#fabd2f" opacity=".06"/>}
                <rect x="18" y="196" width="324" height="8" rx="3" fill="#504945"/>
                <rect x="30" y="204" width="8" height="34" fill="#3c3836"/><rect x="322" y="204" width="8" height="34" fill="#3c3836"/>
                {/* shelf + plant */}
                <rect x="252" y="52" width="92" height="5" fill="#504945"/>
                <g className="clickable" onClick={item("plant",()=>{setTipIdx(i=>(i+1)%TIPS.length);setSpeech("The plant says: water your commits.");})}>
                  <title>plant</title><rect x="292" y="34" width="18" height="18" rx="2" fill="#d65d0e"/>
                  <path d="M301 34 C290 18 282 22 284 10 M301 34 C301 16 310 14 314 6 M301 34 C312 22 320 26 320 16" stroke="#8ec07c" strokeWidth="3" fill="none" strokeLinecap="round"/></g>
                {/* sticky */}
                <g className="clickable" onClick={item("sticky",()=>setSpeech("note says: type `secret`"))}>
                  <title>sticky note</title><rect x="256" y="66" width="26" height="26" fill="#fabd2f" transform="rotate(-4 269 79)"/><path d="M261 74h16M261 81h12" stroke="#282828" strokeWidth="2"/></g>
                {/* lamp */}
                <g className="clickable" onClick={item("lamp",()=>{setLampOn(v=>!v);setSpeech(lampOn?"lights out. Dark mode, literally.":"let there be light. And code.");})}>
                  <title>lamp</title><ellipse cx="52" cy="196" rx="18" ry="5" fill="#665c54"/><path d="M52 196 L66 138 L92 116" stroke="#a89984" strokeWidth="5" fill="none" strokeLinecap="round"/>
                  <path d="M92 100 L116 124 L84 132 Z" fill={lampOn?"#fabd2f":"#665c54"}/>{lampOn&&<circle cx="98" cy="124" r="6" fill="#fff3c4"/>}</g>
                {/* monitor */}
                <g className="clickable" onClick={item("monitor",()=>{setPalette(p=>(p+1)%3);setSpeech("palette changed. Taste is a feature.");run("fastfetch");})}>
                  <title>monitor</title><rect x="118" y="58" width="124" height="84" rx="6" fill="#1d2021" stroke="#504945" strokeWidth="3"/>
                  {[0,1,2,3,4,5].map(i=>{const cols=[["#b8bb26","#83a598","#d3869b"],["#fabd2f","#fe8019","#8ec07c"],["#83a598","#ebdbb2","#fb4934"]][palette];
                    return <rect key={i} x={128+(i%2)*14} y={70+i*11} width={52+((i*23)%44)} height="5" rx="2" fill={cols[i%3]} opacity=".9"/>;})}
                  <rect x="172" y="142" width="16" height="20" fill="#504945"/><rect x="150" y="162" width="60" height="5" fill="#504945"/></g>
                {/* books */}
                <g className="clickable" onClick={item("books",()=>{setSpeech("the library. Skills live here.");run("skills");})}>
                  <title>books</title><rect x="86" y="168" width="34" height="9" fill="#cc241d"/><rect x="90" y="159" width="30" height="9" fill="#458588"/><rect x="94" y="150" width="26" height="9" fill="#d79921"/></g>
                {/* coffee */}
                <g className="clickable" onClick={item("coffee",()=>{setCoffeeBar(96);setSteamBurst(true);setTimeout(()=>setSteamBurst(false),1600);setSpeech("coffee refilled. Plus Ultra.");})}>
                  <title>coffee</title><ellipse cx="292" cy="196" rx="20" ry="4" fill="#504945"/>
                  <path d="M278 172 h28 l-4 22 h-20 Z" fill="#ebdbb2"/><path d="M306 178 q14 4 0 14" stroke="#ebdbb2" strokeWidth="4" fill="none"/>
                  <path className={steamBurst?"steam burst":"steam"} d="M286 164 q-4-8 0-14 M298 164 q-4-8 0-14" stroke="#a89984" strokeWidth="2.5" fill="none" strokeLinecap="round"/></g>
                {/* keyboard + mouse */}
                <g className="clickable" onClick={item("keyboard",()=>{setFastKeys(true);setTimeout(()=>setFastKeys(false),2600);setSpeech("typing speed: anime protagonist.");})}>
                  <title>keyboard</title><rect x="126" y="182" width="108" height="16" rx="4" fill="#3c3836"/>
                  {[0,1,2,3,4,5,6,7].map(i=><rect key={i} x={132+i*13} y="186" width="9" height="7" rx="1.5" fill={fastKeys&&i%2?"#fabd2f":"#665c54"}/>)}</g>
                <g className="clickable" onClick={item("mouse",()=>setSpeech("the mouse moves. The cursor obeys. Mostly."))}>
                  <title>mouse</title><ellipse cx="258" cy="190" rx="11" ry="8" fill="#504945"/><path d="M258 182 q6-16 22-20" stroke="#665c54" strokeWidth="2" fill="none"/></g>
                {/* cat from behind / look back */}
                <g className="clickable catg" onClick={item("cat",catClick)}>
                  <title>cat — click gently</title>
                  <path className="tailpath" d="M138 232 q-34 6-40-22" stroke="#1d2021" strokeWidth="11" fill="none" strokeLinecap="round"/>
                  <ellipse cx="180" cy="222" rx="46" ry="30" fill="#282828" stroke="#665c54" strokeWidth="1.5"/>
                  <circle cx="180" cy="178" r="30" fill="#282828" stroke="#665c54" strokeWidth="1.5"/>
                  <path d="M156 160 L150 132 L176 150 Z" fill="#1d2021"/><path d="M204 160 L210 132 L184 150 Z" fill="#1d2021"/>
                  <path d="M158 156 L155 140 L170 150 Z" fill="#d3869b"/><path d="M202 156 L205 140 L190 150 Z" fill="#d3869b"/>
                  {disturbed?<>
                    <circle cx="168" cy="176" r="4" fill="#fabd2f"/><circle cx="192" cy="176" r="4" fill="#fabd2f"/>
                    <path d="M172 192 q8 5 16 0" stroke="#ebdbb2" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
                    <ellipse cx="180" cy="198" rx="10" ry="13" fill="#282828" stroke="#504945"/>
                    <path d="M150 186 h-18 M152 194 l-16 6 M210 186 h18 M208 194 l16 6" stroke="#a89984" strokeWidth="2" strokeLinecap="round"/>
                  </>:<>
                    <ellipse className={fastKeys?"paw fast":"paw"} cx="150" cy="196" rx="13" ry="8" fill="#1d2021"/>
                    <ellipse className={fastKeys?"paw fast alt":"paw alt"} cx="210" cy="196" rx="13" ry="8" fill="#1d2021"/>
                  </>}
                </g>
              </svg>
              <div className="speech" onClick={()=>{const n=(tipIdx+1)%TIPS.length;setTipIdx(n);setSpeech(TIPS[n]);}} title="next tip">{speech}</div>
            </div>
            <div className="pane-bottom">
              <div className="pane-label">pane 02 · monitor · up {uptime()}</div>
              <button className="clock" onClick={()=>setClockMode(m=>(m+1)%3)} title="click: 24h / 12h / date">
                {clockMode===2?<><span className="clockbig">{dateStr}</span><span className="c-gray">session up {uptime()} · IST</span></>
                :<><span className="clockbig">{clockStr.split(":").map((p,i)=><span key={i}>{i>0&&<span className="colon">:</span>}{p}</span>)}</span><span className="c-gray">{dateStr} · IST</span></>}
              </button>
              {[["creativity",86],["coffee",coffeeBar],["cat-focus",disturbed?12:88]].map(([n,v])=>(
                <div className="bar" key={n as string}><span>{n}</span><div><i style={{width:v+"%"}}/></div><b>{v}%</b></div>))}
              <div className="quick">
                {["help","projects","contact"].map(c=><button key={c} className="term-chip" onClick={()=>run(c)}>{c}</button>)}
              </div>
              <button className="enter-btn big" onClick={enter}>↵ ENTER THE SITE</button>
            </div>
          </aside>
        </div>

        <div className="mobilecat" onClick={e=>{e.stopPropagation();catClick();}} title="cat">
          <span className="mobilecat-face">/\_/\<br/>( o.o )</span>
        </div>
      </div>

      {phase==="gate"&&<div className="gate" onClick={()=>setPhase("terminal")}>
        <button className="playbtn" aria-label="Run the tour" onClick={e=>{e.stopPropagation();startTour();}}>
          <span className="playtri">▶</span><span>run tour</span>
        </button>
        <p className="gatehint">click play for the guided tour · click anywhere else to type yourself</p>
        <button className="skip gate-skip" onClick={e=>{e.stopPropagation();enter();}}>skip to site →</button>
      </div>}
    </main>
  );
}
