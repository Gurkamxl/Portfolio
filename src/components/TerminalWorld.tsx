"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import HeroWorld from "./HeroWorld";

/* ---------- content ---------- */
const GITHUB = "https://github.com/Gurkamxl";
const EMAIL = "gurkamal556880@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/gurkamal-preet-singh-410b91249";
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
const QUOTES: [string,string][] = [
  ["First rule: you do not talk about this terminal.","Fight Club"],
  ["May the Force be with your deploy.","Star Wars"],
  ["I'll be back.","The Terminator"],
  ["Believe in the me that believes in you.","Gurren Lagann"],
  ["A wizard is never late.","The Lord of the Rings"],
  ["Why so serious? Ship it.","The Dark Knight"],
  ["Plus Ultra.","My Hero Academia"],
  ["There is no spoon.","The Matrix"],
  ["To infinity and beyond.","Toy Story"],
  ["Hard work is worthless for those that don't believe in themselves.","Naruto"],
  ["Whatever you lose, you'll find it again.","Rurouni Kenshin"],
  ["A lesson without pain is meaningless.","Fullmetal Alchemist"],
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
  "up arrow brings back your last command",
  "type `quote` — cinema and anime, on rotation",
  "type `fortune` — the terminal predicts",
];
const CAT_LINES = [
  "shhh… I'm coding. You explore the portfolio.",
  "ok fine. type `help`, I'll allow it.",
  "this is why the build fails.",
  "petting tax: one star on GitHub.",
  "…one more click and I deploy on a Friday.",
  "Believe in the me that believes in your click.",
  "Plus Ultra. Now let me code.",
];
const COMMANDS = ["help","whoami","fastfetch","neofetch","top","skills","projects","contact","about","ls","cat","pwd","cd","echo","date","uptime","history","clear","banner","music","keys","sound","enter","open","retro","exit","tour","replay","sudo","rm","matrix","coffee","fortune","cowsay","sl","vim","nano","ping","hack","meow","secret","rules","konami","quote","stack","gym","github","whois"];
const FILES: Record<string,string[]> = {
  "about.txt": ["Gurkamalpreet Singh — software engineer, Punjab, India (remote worldwide).","B.E. CSE, Cloud Computing, Chandigarh University 2026. Fresher software engineer, open to any tech role — shipping full-stack + cloud products end to end."],
  "skills.txt": ["HTML/CSS · JavaScript · TypeScript · React · Next.js · Tailwind · Node · Express · REST APIs · PostgreSQL/Supabase · SQL · Vercel · AWS basics · Linux · Git/GitHub · Three.js · GSAP","Familiar/learning: Python, MySQL, MongoDB, Docker, GitHub Actions CI/CD."],
  "projects.txt": ["Flagship: gym management system — live. Plus concept builds in progress, labelled honestly."],
  "contact.txt": [`Email: ${EMAIL}`,`GitHub: ${GITHUB}`,`LinkedIn: ${LINKEDIN}`,"Resume: /Gurkamalpreet-Singh-Resume.pdf"],
  ".secret": ["You found it. The cat knew you would.","First rule: tell everyone about this portfolio. (This rule overrides the other one.)"],
};
type Line = { id:number; cls?:string; node:React.ReactNode };
let lid = 0;
const L = (node:React.ReactNode, cls=""):Line => ({ id:++lid, node, cls });
const sleep = (ms:number)=>new Promise(r=>setTimeout(r,ms));

/* ---------- audio (WebAudio, off by default) ----------
   One shared context for the whole page. Browsers start it "suspended"
   until a real tap/click/key, and resume() is async — so never check
   state synchronously after calling resume(), and never drop a blip
   just because the context is still waking up. */
const BLIP_LEVEL = .9;
let actx: AudioContext|null = null, blipGain: GainNode|null = null, musicNodes: OscillatorNode[] = [], musicGain: GainNode|null = null;
let userInteracted=false, pendingBlipAt=0, keysEnabled=true;
const audioListeners = new Set<(running:boolean)=>void>();
function notifyAudio(){ const r=!!actx&&actx.state==="running"; audioListeners.forEach(f=>{try{f(r)}catch{}}); }
function ensureAudio(){ if(!actx){ actx = new (window.AudioContext||(window as any).webkitAudioContext)();
    blipGain = actx.createGain(); blipGain.gain.value=BLIP_LEVEL; blipGain.connect(actx.destination);
    actx.onstatechange=notifyAudio; } return actx; }
/* Try to start audio immediately. Browsers that allow it (engaged
   visitors) get typing sound from the first keystroke of the tour;
   browsers that block it stay silent until the first real interaction
   unlocks the context — no tap-for-sound pill anywhere. */
async function tryAutoAudio():Promise<boolean>{
  try{ const a=ensureAudio();
    if(a.state!=="running") await a.resume();
    notifyAudio(); return a.state==="running";
  }catch{ notifyAudio(); return false; } }
async function unlockAudio():Promise<boolean>{ userInteracted=true;
  try{ const a=ensureAudio();
    if(a.state!=="running") await a.resume();
    notifyAudio(); return a.state==="running";
  }catch{ notifyAudio(); return false; } }
function playBlip(a:AudioContext){ try{ const t=a.currentTime;
    const o=a.createOscillator(), g=a.createGain();
    o.type="triangle"; o.frequency.value=840+Math.random()*360;
    g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(.2,t+.006);
    g.gain.exponentialRampToValueAtTime(.0001,t+.06);
    o.connect(g); g.connect(blipGain!); o.start(t); o.stop(t+.07);
  }catch{} }
let pendingBlips=0;
function blip(){ if(!keysEnabled) return;
  try{ const a=ensureAudio();
    if(a.state==="running"){ playBlip(a); return; }
    if(!userInteracted) return; /* blocked autoplay: stay silent, first interaction unlocks */
    /* still waking up (clicked during boot/welcome/tour): queue the
       keystrokes and replay the recent ones spaced out the moment
       the context runs, instead of dropping them silently */
    pendingBlipAt=Date.now(); pendingBlips=Math.min(pendingBlips+1,4);
    void unlockAudio().then(ok=>{ if(!ok) return;
      const n=Date.now()-pendingBlipAt<1500?pendingBlips:0; pendingBlips=0;
      for(let i=0;i<n;i++) setTimeout(()=>{ if(actx&&actx.state==="running") playBlip(actx); },i*75); });
  }catch{} }
function stopBlips(){ pendingBlipAt=0;
  try{ if(blipGain&&actx){ const t=actx.currentTime, g=blipGain.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(0,t);
    g.linearRampToValueAtTime(0,t+.3);
    g.linearRampToValueAtTime(BLIP_LEVEL,t+.75); } }catch{} }
function resetBlipGain(){ try{ if(blipGain&&actx){ const t=actx.currentTime; blipGain.gain.cancelScheduledValues(t); blipGain.gain.setValueAtTime(BLIP_LEVEL,t); } }catch{} }
function setMusic(on:boolean){ try{ const a=ensureAudio(); if(on) void unlockAudio();
  const old=musicNodes, oldGain=musicGain; musicNodes=[]; musicGain=null;
  if(oldGain){ try{ oldGain.gain.cancelScheduledValues(a.currentTime);
    oldGain.gain.setValueAtTime(0,a.currentTime); }catch{} }
  old.forEach(o=>{try{o.stop();o.disconnect()}catch{}});
  try{oldGain?.disconnect()}catch{}
  if(!on) return;
  musicGain=a.createGain(); musicGain.gain.value=0; musicGain.gain.linearRampToValueAtTime(.045,a.currentTime+1.2); musicGain.connect(a.destination);
  [110,164.81,220,261.63].forEach((f,i)=>{ const o=a.createOscillator(); o.type=i<2?"sine":"triangle"; o.frequency.value=f; o.detune.value=i*3-4; o.connect(musicGain!); o.start(); musicNodes.push(o); });
}catch{} }

const GS_LOGO = [" ██████╗ ███████╗","██╔════╝ ██╔════╝","██║  ███╗███████╗","██║   ██║╚════██║","╚██████╔╝███████║"," ╚═════╝ ╚══════╝"];
function Logo({spin}:{spin:number}){ return <pre aria-hidden className="gslogo" style={{transform:`rotate(${spin}deg)`}}>{GS_LOGO.map((r,i)=><div key={i}><span className="c-orange">{r.slice(0,9)}</span><span className="c-yellow">{r.slice(9)}</span></div>)}</pre>; }

export default function TerminalWorld(){
  const [phase,setPhase]=useState<"boot"|"welcome"|"terminal"|"entered">("boot");
  const [bootPct,setBootPct]=useState(0);
  const [bootOut,setBootOut]=useState(false);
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
  const [creativityBar,setCreativityBar]=useState(86);
  const [catFocusBar,setCatFocusBar]=useState(88);
  const [lampOn,setLampOn]=useState(true);
  const [palette,setPalette]=useState(0);
  const [fastKeys,setFastKeys]=useState(false);
  const [steamBurst,setSteamBurst]=useState(false);
  const [clockMode,setClockMode]=useState(0);
  const [now,setNow]=useState<Date|null>(null);
  const [spin,setSpin]=useState(0);
  const [replayHint,setReplayHint]=useState(false);
  const [toast,setToast]=useState("");
  const cursorRef=useRef<HTMLDivElement>(null);
  const [reduced,setReduced]=useState(false);
  const [lifting,setLifting]=useState(false);
  const [quoteIdx,setQuoteIdx]=useState(0);
  const [typedCount,setTypedCount]=useState(0);
  const [soundReady,setSoundReady]=useState(false);
  const [keysOn,setKeysOn]=useState(true);
  const [mouseRun,setMouseRun]=useState(0);
  const [mouseWiggle,setMouseWiggle]=useState(false);
  const startRef=useRef(Date.now());
  const tourToken=useRef(0);
  const inputRef=useRef<HTMLInputElement>(null);
  const scrollRef=useRef<HTMLDivElement>(null);
  const matrixRef=useRef<HTMLCanvasElement>(null);
  const enteredRef=useRef(false);
  const tourStepRef=useRef(0); tourStepRef.current=tourStep;
  const phaseRef=useRef(phase); phaseRef.current=phase;
  const tourStartedAtRef=useRef(0);
  const tourSilentRef=useRef(false);
  const tourRestartedForSoundRef=useRef(false);

  const uptime=()=>{ const s=Math.floor((Date.now()-startRef.current)/1000); return `${Math.floor(s/60)}m ${s%60}s`; };
  const push=useCallback((...ls:Line[])=>setLines(p=>[...p.slice(-400),...ls]),[]);
  const showToast=(t:string)=>{ setToast(t); setTimeout(()=>setToast(""),3200); };

  /* boot -> light welcome -> terminal + auto tour (repeat: straight terminal, ?welcome=1 forces) */
  useEffect(()=>{
    const rm=window.matchMedia("(prefers-reduced-motion: reduce)").matches; setReduced(rm);
    const force=new URLSearchParams(location.search).has("welcome");
    let visited=false, entered=false; try{ visited=localStorage.getItem("gs-terminal-visited")==="1"; entered=localStorage.getItem("gs-entered")==="1"; }catch{}
    if(entered&&!force){ enteredRef.current=true; setPhase("entered"); return; }
    if(visited&&!force&&!rm){ setPhase("terminal"); return; }
    if(rm){ setPhase("terminal"); return; }
    let p=0; const iv=setInterval(()=>{ p+=Math.random()*5.4+3.2; if(p>=100){p=100;clearInterval(iv); setTimeout(()=>setBootOut(true),420); setTimeout(()=>setPhase("welcome"),900);} setBootPct(Math.floor(p)); },78);
    return ()=>clearInterval(iv);
  },[]);
  const pendingTour=useRef(false);
  const finishWelcome=useCallback(()=>{ pendingTour.current=true; setPhase("terminal"); },[]);
  useEffect(()=>{ if(phase!=="boot")return;
    const key=(e:KeyboardEvent)=>{ if(e.key==="Enter"||e.key==="Escape"){ e.preventDefault(); enter(); } };
    window.addEventListener("keydown",key); return ()=>window.removeEventListener("keydown",key); },[phase]); // eslint-disable-line
  useEffect(()=>{ if(phase!=="welcome")return; setLifting(false);
    const t1=setTimeout(()=>setLifting(true),1550);
    const t2=setTimeout(finishWelcome,2200);
    const key=(e:KeyboardEvent)=>{ if(e.key==="Enter"||e.key==="Escape"){ e.preventDefault(); setLifting(true); setTimeout(finishWelcome,520); } };
    window.addEventListener("keydown",key);
    return ()=>{clearTimeout(t1);clearTimeout(t2);window.removeEventListener("keydown",key);}; },[phase,finishWelcome]);
  useEffect(()=>{ if(phase==="terminal"&&pendingTour.current){ pendingTour.current=false; const t=setTimeout(()=>startTourRef.current(),350); return ()=>clearTimeout(t);} },[phase]);
  /* every real interaction tries to wake the shared context until it
     is actually running; the indicator follows the context state */
  useEffect(()=>{ void tryAutoAudio().then(ok=>setSoundReady(ok));
    const onState=(r:boolean)=>setSoundReady(r);
    audioListeners.add(onState); onState(!!actx&&actx.state==="running");
    const mark=(e:Event)=>{ const wasRunning=!!actx&&actx.state==="running";
      void unlockAudio().then(ok=>{ setSoundReady(ok);
        /* First tap during a silent auto tour, early enough that the
           visitor missed the start: restart once, now audible, so the
           whole tour is heard. Later taps just enable the rest.
           Clicks on real controls keep their own meaning. */
        const t=e.target as HTMLElement|null;
        const onControl=!!t?.closest?.("button,a,input,textarea,select");
        if(ok&&!wasRunning&&e.type!=="keydown"&&!onControl&&phaseRef.current==="terminal"
          &&tourStepRef.current>=1&&tourStepRef.current<=5&&tourSilentRef.current
          &&!tourRestartedForSoundRef.current&&Date.now()-tourStartedAtRef.current<7000){
          tourRestartedForSoundRef.current=true; tourSilentRef.current=false;
          setLines([]); setTypedCount(0); setTourTyping(null);
          setTimeout(()=>startTourRef.current(),60);
        }
      }); };
    window.addEventListener("pointerdown",mark,true); window.addEventListener("keydown",mark,true); window.addEventListener("touchstart",mark,true);
    return ()=>{audioListeners.delete(onState);
      window.removeEventListener("pointerdown",mark,true);window.removeEventListener("keydown",mark,true);window.removeEventListener("touchstart",mark,true);}; },[]);
  useEffect(()=>{ if(phase==="entered")return; const iv=setInterval(()=>setQuoteIdx(i=>(i+1)%QUOTES.length),8000); return ()=>clearInterval(iv); },[phase]);
  /* live monitor bars: smooth drift, no jitter; static under reduced motion.
     creativity wanders, coffee slowly drains (click/command refills to 96),
     cat-focus climbs while typing and dips when the cat is disturbed */
  const typingNow=tourTyping!==null||fastKeys||input.length>0;
  useEffect(()=>{ if(reduced||phase!=="terminal")return;
    let t=Math.random()*100;
    const iv=setInterval(()=>{ t+=0.55;
      setCreativityBar(86+Math.sin(t*0.7)*5+Math.sin(t*0.23+1.7)*3);
      setCoffeeBar(c=>Math.max(52,c-0.22));
      setCatFocusBar(f=>{ const target=disturbed?14:typingNow?96:88+Math.sin(t*0.5)*4;
        return f+(target-f)*0.16; });
    },900);
    return ()=>clearInterval(iv); },[reduced,phase,disturbed,typingNow]);
  /* refocus robustly: on reload the input may mount a beat after the
     phase flips (or after the tour typing span unmounts), so retry */
  const focusInput=useCallback(()=>{ [0,60,300,800].forEach(ms=>
    setTimeout(()=>{ const a=document.activeElement;
      if(phaseRef.current==="terminal"&&(!a||a===document.body||a===inputRef.current))
        inputRef.current?.focus(); },ms)); },[]);
  useEffect(()=>{ if(phase==="terminal"){ try{ localStorage.setItem("gs-terminal-visited","1"); }catch{} focusInput(); } },[phase,focusInput]);
  useEffect(()=>{ if(phase==="terminal"&&tourTyping===null) focusInput(); },[phase,tourTyping,focusInput]);
  useEffect(()=>{ if(phase==="entered")return; setNow(new Date()); const iv=setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(iv); },[phase]);
  useEffect(()=>{ if(phase==="entered")return; const iv=setInterval(()=>{ setTipIdx(i=>{const n=(i+1)%TIPS.length; setSpeech(TIPS[n]); return n;}); },5600); return ()=>clearInterval(iv); },[phase]);
  /* follow output only when the prompt would fall out of view, and
     never yank the view if the visitor scrolled up to read */
  const stickRef=useRef(true);
  useEffect(()=>{ const el=scrollRef.current; if(!el) return;
    if(stickRef.current&&el.scrollHeight>el.scrollTop+el.clientHeight+4)
      el.scrollTop=el.scrollHeight;
  },[lines,tourStep,topMode]);
  useEffect(()=>{ if(!topMode)return; const iv=setInterval(()=>setTopTick(t=>t+1),700); return ()=>clearInterval(iv); },[topMode]);
  useEffect(()=>{ if(phase==="entered")return; let idle:ReturnType<typeof setTimeout>; let down=false;
    /* exact 1:1 tracking: paint synchronously from the event itself,
       no rAF smoothing, so the block can never trail the real pointer */
    const paint=(x:number,y:number)=>{ const el=cursorRef.current;if(el){el.style.opacity="1";
        el.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${down?.8:1})`;} };
    const mv=(e:PointerEvent)=>{ paint(e.clientX,e.clientY); clearTimeout(idle);
      idle=setTimeout(()=>{ if(cursorRef.current) cursorRef.current.style.opacity="0"; },2600); };
    const dn=(e:PointerEvent)=>{ down=true; paint(e.clientX,e.clientY); };
    const up=(e:PointerEvent)=>{ down=false; paint(e.clientX,e.clientY); };
    window.addEventListener("pointermove",mv,{passive:true}); window.addEventListener("pointerdown",dn); window.addEventListener("pointerup",up);
    return ()=>{clearTimeout(idle);window.removeEventListener("pointermove",mv);window.removeEventListener("pointerdown",dn);window.removeEventListener("pointerup",up);}; },[phase]);
  /* konami + typed eggs */
  useEffect(()=>{ if(phase==="entered")return; const seq=["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"]; let i=0; let typed="";
    const h=(e:KeyboardEvent)=>{ i=(e.key===seq[i])?i+1:(e.key===seq[0]?1:0); if(i===seq.length){i=0;showToast("Konami accepted. The cat bows. 🐾"); setSpeech("30 lives. Spend them shipping.");}
      if(e.key.length===1){ typed=(typed+e.key.toLowerCase()).slice(-6); if(typed.endsWith("meow")){showToast("meow received. 🐾");} if(typed.endsWith("hire")){showToast("hire — excellent command. Try `contact`.");} } };
    window.addEventListener("keydown",h); return ()=>window.removeEventListener("keydown",h); },[phase]);
  /* subtle background parallax: grid/code/glow drift slower than the
     foreground, mouse-led, wheel adds a drift that settles back.
     Transform-only, one damped rAF, off under reduced motion. */
  const bgRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{ if(phase==="entered")return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const amp=window.matchMedia("(pointer: coarse)").matches?.35:1;
    let tx=0,ty=0,x=0,y=0,wheel=0,raf=0;
    const loop=()=>{ x+=(tx-x)*.045; y+=(ty+wheel-y)*.045; wheel*=.92;
      const el=bgRef.current;
      if(el){ el.style.setProperty("--bgx",(x*amp).toFixed(2)+"px");
        el.style.setProperty("--bgy",(y*amp).toFixed(2)+"px"); }
      if(Math.abs(tx-x)>.05||Math.abs(ty+wheel-y)>.05||Math.abs(wheel)>.05) raf=requestAnimationFrame(loop);
      else raf=0; };
    const kick=()=>{ if(!raf) raf=requestAnimationFrame(loop); };
    const mv=(e:PointerEvent)=>{ tx=(e.clientX/innerWidth-.5)*-26; ty=(e.clientY/innerHeight-.5)*-18; kick(); };
    const wh=(e:WheelEvent)=>{ wheel=Math.max(-34,Math.min(34,wheel+e.deltaY*.045)); kick(); };
    window.addEventListener("pointermove",mv,{passive:true});
    window.addEventListener("wheel",wh,{passive:true});
    return ()=>{ cancelAnimationFrame(raf);
      window.removeEventListener("pointermove",mv); window.removeEventListener("wheel",wh); }; },[phase]);
  /* matrix rain */
  useEffect(()=>{ if(!matrix)return; const cv=matrixRef.current; if(!cv)return; const ctx=cv.getContext("2d")!; cv.width=innerWidth; cv.height=innerHeight;
    const cols=Math.floor(cv.width/16), drops=Array(cols).fill(0).map(()=>Math.random()*40);
    const iv=setInterval(()=>{ ctx.fillStyle="rgba(29,32,33,.14)"; ctx.fillRect(0,0,cv.width,cv.height); ctx.fillStyle="#b8bb26"; ctx.font="15px monospace";
      drops.forEach((y,i)=>{ ctx.fillText("アイウエオカキクケコ01GS"[Math.floor(Math.random()*15)],i*16,y*16); drops[i]=y*16>cv.height&&Math.random()>.976?0:y+1; }); },50);
    const esc=(e:KeyboardEvent)=>{ if(e.key==="Escape") setMatrix(false); }; window.addEventListener("keydown",esc);
    return ()=>{clearInterval(iv);window.removeEventListener("keydown",esc);}; },[matrix]);

  useEffect(()=>{ if(lines.length===0) setLines([L(<span><span className="c-gray">Last login: </span>{new Date().toDateString()} <span className="c-gray">on ttys001</span></span>),
    L(<span><b>Gurkamalpreet Singh</b> <span className="c-gray">— Software Engineer</span></span>),
    L(<><span className="c-gray">Type </span><button className="cmdlink" onClick={()=>runRef.current("help")}>help</button><span className="c-gray"> to explore, or </span><span className="c-green">Enter</span><span className="c-gray"> to go inside. Secrets: </span><span className="c-purple">fortune · rules · quote · ls -la</span></>)]); },[]); // eslint-disable-line

  const enter=useCallback((mode:"normal"|"skip"="normal")=>{ try{sessionStorage.setItem("gs-hero-welcome",mode==="skip"?"0":"1");}catch{} tourToken.current++; stopBlips(); setMusic(false); setMusicState(false); enteredRef.current=true;
    try{ localStorage.setItem("gs-entered","1"); localStorage.setItem("gs-terminal-visited","1"); }catch{} setPhase("entered"); },[]);
  const toggleMusic=(on?:boolean)=>{ const v=on??!music; setMusicState(v); setMusic(v); };
  const toggleKeys=()=>{ if(keysOn&&soundReady){ keysEnabled=false; setKeysOn(false); stopBlips(); return; }
    keysEnabled=true; setKeysOn(true);
    void unlockAudio().then(ok=>{ setSoundReady(ok); if(ok){ blip(); setTimeout(blip,110); } }); };

  const run=useCallback((raw:string, echo=true, record=false)=>{
    const cmd=raw.trim(); const [base,...args]=cmd.split(/\s+/); const b=(base||"").toLowerCase();
    if(echo&&cmd) setTypedCount(n=>n+1);
    if(record&&cmd) setHistory(h=>h[h.length-1]===cmd?h:[...h,cmd]);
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
        L(<span className="c-gray">  top · music on/off · keys on/off · open github/gym/contact/projects/about/retro · enter · retro · exit</span>),
        L(<span className="c-yellow">— do not press</span>),
        L(<span className="c-gray">  sudo · rm · matrix · coffee · fortune · quote · cowsay · sl · vim · ping · hack · meow · secret · rules · konami</span>)); break;
      case "whoami": case "whois": out(L(<b>Gurkamalpreet Singh</b>),L(<span className="c-gray">Software Engineer — B.E. CSE, Cloud Computing, Chandigarh University 2026 · Punjab, India, remote worldwide.</span>),L("I build full-stack and cloud products end to end — database to the last pixel of motion.")); break;
      case "fastfetch": case "neofetch": out(L(
        <span className="ff">
          <span className="ff-logo" aria-hidden>{GS_LOGO.map((r,i)=><span key={i} className="ff-row"><span className="c-orange">{r.slice(0,9)}</span><span className="c-yellow">{r.slice(9)}</span></span>)}</span>
          <span className="ff-info">
            <span><span className="c-orange">guest</span><span className="c-gray">@</span><span className="c-aqua">portfolio</span></span>
            <span className="c-gray">─────────────────────────</span>
            {[["OS","terminal world · Gruvbox"],["Host","Gurkamalpreet Singh"],["Kernel","software-engineer 2026"],["Uptime",uptime()],["Shell","guest-shell · Gruvbox"],["Degree","B.E. CSE · Cloud · CU 2026"],["Location","Punjab, India · remote"],["Flagship","gym management system — live"]].map(([k,v])=><span key={k}><span className="c-yellow">{k.padEnd(9)}</span><span className="c-gray">: </span>{v}</span>)}
            <span className="ff-bar">{["#fb4934","#b8bb26","#fabd2f","#83a598","#d3869b","#8ec07c","#fe8019","#ebdbb2"].map(c=><i key={c} style={{background:c}}/>)}</span>
          </span>
        </span>)); break;
      case "skills": case "stack": out(
        L(<span className="c-yellow">Languages   </span>),L("  TypeScript · JavaScript · HTML · CSS · SQL (familiar)"),
        L(<span className="c-yellow">Frontend    </span>),L("  Next.js · React · Tailwind · Three.js · GSAP"),
        L(<span className="c-yellow">Backend     </span>),L("  Node · Express · REST APIs · PostgreSQL / Supabase · SQL · auth"),
        L(<span className="c-yellow">Cloud/Tools </span>),L("  Vercel · AWS basics · Linux · Git/GitHub · VS Code · Postman · Docker/GitHub Actions (learning)")); break;
      case "projects": out(
        L(<span><span className="c-green">● LIVE</span>  <b>Gym management system</b> — owner console, member portal, public gym site.</span>),
        L(<span>  demo: <a className="c-blue underline" href={GYM} target="_blank" rel="noreferrer">{GYM}</a></span>),
        L(<span><span className="c-yellow">◐ CONCEPT</span>  9 more concept builds — booking, invoicing, inventory, tickets…</span>),
        L(<span className="c-gray">  labelled concept / in progress — no invented clients, ever.</span>),
        L(<span><span className="c-green">● LIVE</span>  This portfolio — you are inside world one.</span>)); break;
      case "contact": out(L(<span>Email: <a className="c-blue underline" href={`mailto:${EMAIL}`}>{EMAIL}</a></span>),L(<span>GitHub: <a className="c-blue underline" href={GITHUB} target="_blank" rel="noreferrer">{GITHUB}</a></span>),L(<span>LinkedIn: <a className="c-blue underline" href={LINKEDIN} target="_blank" rel="noreferrer">{LINKEDIN}</a></span>),L(<span className="c-gray">The cat reads everything first. Type `open contact` for the contact world.</span>)); break;
      case "about": out(...FILES["about.txt"].map(t=>L(t))); break;
      case "ls": out(L(<span>{(args.includes("-la")||args.includes("-a"))?"about.txt  skills.txt  projects.txt  contact.txt  .secret":"about.txt  skills.txt  projects.txt  contact.txt"}</span>)); break;
      case "cat": { const f=args[0]; if(!f) out(L(<span className="c-gray">usage: cat &lt;file&gt; — try `ls`</span>));
        else if(FILES[f]) out(...FILES[f].map(t=>L(t)));
        else if(FILES[`${f}.txt`]) out(...FILES[`${f}.txt`].map(t=>L(t)));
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
      case "enter": enter(); break;
      case "open": if(args[0]==="github") window.open(GITHUB,"_blank","noopener,noreferrer");
        else if(args[0]==="gym") window.open(GYM,"_blank","noopener,noreferrer");
        else if(args[0]==="retro"||args[0]==="contact"||args[0]==="projects"||args[0]==="about"){ try{sessionStorage.setItem("gs-target",args[0]);}catch{} enter(); }
        else if(!args[0]) enter();
        else out(L(<span className="c-gray">open: try `open github`, `open gym`, `open retro`, `open contact`, or plain `enter`.</span>)); break;
      case "keys": case "sound": if(args[0]==="off"){ if(keysOn) toggleKeys(); out(L("typing sound off.")); }
        else if(args[0]==="on"){ if(!keysOn) toggleKeys(); else void unlockAudio().then(ok=>setSoundReady(ok)); out(L("typing sound on — every key, professionally.")); }
        else out(L(<span className="c-gray">keys are {keysOn?"on":"off"} · `keys on` / `keys off`</span>)); break;
      case "retro": out(L(<span className="c-purple">retro world — insert coin. Entering…</span>)); try{sessionStorage.setItem("gs-target","retro");}catch{} setTimeout(enter,650); break;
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
      case "quote": { const q=QUOTES[Math.floor(Math.random()*QUOTES.length)]; out(L(<span className="c-purple">"{q[0]}"</span>),L(<span className="c-gray">— {q[1]}</span>)); break; }
      case "konami": out(L("↑ ↑ ↓ ↓ ← → ← → B A — try it for real.")); break;
      case "gym": out(L(<span>Gym system live: <a className="c-blue underline" href={GYM} target="_blank" rel="noreferrer">{GYM}</a></span>)); break;
      case "github": out(L(<span><a className="c-blue underline" href={GITHUB} target="_blank" rel="noreferrer">{GITHUB}</a></span>)); break;
      default: { const near=COMMANDS.find(c=>c.startsWith(b.slice(0,3))&&b.length>=2);
        out(L(<span className="c-red">{b}: command not found</span>), ...(near?[L(<span className="c-gray">did you mean </span>)]:[]),
        ...(near?[L(<span>  <button className="cmdlink" onClick={()=>runRef.current(near)}>{near}</button> ?</span>)]:[L(<span className="c-gray">try `help` — even heroes read the manual.</span>)])); }
    }
  },[history,keysOn]); // eslint-disable-line
  const runRef=useRef(run); runRef.current=run;

  const startTour=useCallback(async()=>{
    const token=++tourToken.current; setReplayHint(false); setPhase("terminal");
    tourStartedAtRef.current=Date.now();
    if(userInteracted) await Promise.race([unlockAudio(),sleep(1200)]);
    if(tourToken.current!==token) return;
    resetBlipGain();
    tourSilentRef.current=!(actx&&actx.state==="running");
    setSoundReady(!tourSilentRef.current);
    stickRef.current=true; if(scrollRef.current) scrollRef.current.scrollTop=0;
    const cmds=["whoami","fastfetch","skills","projects","contact"];
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      cmds.forEach(c=>runRef.current(c)); setTourStep(6); setReplayHint(true);
      push(L(<span className="c-green">✓ tour complete.</span>)); return; }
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
  const stopTour=useCallback(()=>{ tourToken.current++; stopBlips(); setTourTyping(null); setTourStep(0); setTimeout(()=>inputRef.current?.focus(),40); },[]);
  const startTourRef=useRef(startTour); startTourRef.current=startTour;
  /* any key interrupts the auto tour (input is unmounted while it types) */
  useEffect(()=>{ if(tourStep<1||tourStep>5)return;
    const h=(e:KeyboardEvent)=>{ if(e.key==="Enter"||e.key==="Escape"||e.key.length===1){ e.preventDefault(); stopTour(); } };
    window.addEventListener("keydown",h,true); return ()=>window.removeEventListener("keydown",h,true); },[tourStep,stopTour]);

  const ghost=useMemo(()=>{ if(!input||input.includes(" "))return ""; const m=COMMANDS.find(c=>c.startsWith(input.toLowerCase())&&c!==input.toLowerCase()); return m?m.slice(input.length):""; },[input]);

  const onKey=(e:React.KeyboardEvent)=>{
    if(e.key.length===1||e.key==="Backspace"||e.key==="Enter") blip();
    if(topMode){ if(["q","Escape"].includes(e.key)||(e.ctrlKey&&e.key==="c")){setTopMode(false); push(L(<span className="c-gray">top closed. Processes continue without supervision.</span>));} return; }
    if(e.key==="Enter"){ const v=input; setInput(""); setHIdx(-1);
      if(tourStep>0&&tourStep<6){ stopTour(); return; }
      /* space-only is not a command and not "enter": clear + refocus.
         A truly empty Enter still goes inside, as documented. */
      if(v.length>0&&!v.trim()){ requestAnimationFrame(()=>inputRef.current?.focus()); focusInput(); return; }
      if(!v.trim()){ enter(); return; }
      setReplayHint(false); run(v,true,true);
      requestAnimationFrame(()=>inputRef.current?.focus()); }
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
  const item=(name:string,fn:()=>void)=>(e:React.SyntheticEvent)=>{ const k=e as React.KeyboardEvent;
    if(k.key&&k.key!=="Enter"&&k.key!==" ") return; e.preventDefault?.(); e.stopPropagation(); fn(); };
  const istParts=now?new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour12:false,hour:"2-digit",minute:"2-digit",second:"2-digit"}).formatToParts(now):[];
  const ip=(t:string)=>istParts.find(x=>x.type===t)?.value??"--";
  const h24=Number(ip("hour"))%24;
  const clockStr=`${String(clockMode===1?((h24+11)%12)+1:h24).padStart(2,"0")}:${ip("minute")}:${ip("second")}`;
  const dateStr=now?now.toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata",weekday:"short",day:"numeric",month:"short",year:"numeric"}):"India";

  if(phase==="entered") return <HeroWorld onBack={()=>{enteredRef.current=false; try{localStorage.removeItem("gs-entered");}catch{} setPhase("terminal");}} />;

  return (
    <main className="termworld" onClick={e=>{ const t=e.target as HTMLElement;
      if(t.closest("button,a,input,.speech")||window.getSelection()?.toString()) return;
      inputRef.current?.focus(); }}>
      <div ref={bgRef} className="term-bg" aria-hidden>
        <span className="term-bg-grid"/><span className="term-bg-code">{"{ }  </>  $ _\n=>  ;  [ ]  ( )\n#  ~/  *  &&  ||"}</span>
        <span className="term-bg-glow"/>
      </div>
      <div ref={cursorRef} className="cursor-block" aria-hidden style={{left:0,top:0,opacity:0}}/>
      {toast&&<div className="toast2">{toast}</div>}
      {matrix&&<canvas ref={matrixRef} className="matrixcv" onClick={()=>setMatrix(false)}/>}
      {crash&&<div className="crash"><p className="c-red">KERNEL PANIC — rm -rf /</p><p className="c-gray">rebooting… the cat is holding the power button</p></div>}

      {phase==="boot"&&<div className={`boot ${bootOut?"leaving":""}`}>
        <div className="boot-inner">
          <div className="boot-logo"><Logo spin={0}/></div>
          <p className="boot-kicker"><i/>world 01 · terminal<i/></p>
          <h2>Gurkamalpreet <em>Singh.</em></h2>
          <p className="boot-role">software engineer — loading the portfolio</p>
          <div className="bootbar" role="progressbar" aria-valuenow={bootPct} aria-valuemin={0} aria-valuemax={100}><div style={{width:bootPct+"%"}}/></div>
          <p className="boot-status"><span className="boot-pct">{String(bootPct).padStart(3,"0")}%</span><span>creativity · coffee · cat</span></p>
          <div className="boot-log" aria-hidden>{[["mounting /home/guest",8],["loading gruvbox palette",28],["waking the cat",52],["compiling motion + 3d",76],["opening guest shell",94]].map(([t,at])=><p key={t as string} className={bootPct>=(at as number)?"on":""}><span>[ {bootPct>=(at as number)?"OK":"··"} ]</span>{t}</p>)}</div>
          <p className="boot-quote">“A wizard is never late.”</p>
        </div>
        <div className="boot-meta"><span aria-hidden>GS.</span><span aria-hidden className="hide-m">EST. 2026 · INDIA → WORLDWIDE</span><span className="intro-skip-wrap"><span aria-hidden>WORLD 01 / 03</span><button type="button" className="intro-skip" onClick={e=>{e.stopPropagation();enter("skip");}} aria-label="Skip intro and view portfolio">skip intro →</button></span></div>
      </div>}

      {phase==="welcome"&&<div className={`welcome ${lifting?"lifting":""}`} role="button" tabIndex={0} aria-label="Welcome. Press Enter or Escape to skip. Click to enable typing sound."
        onClick={e=>{e.stopPropagation(); void unlockAudio().then(ok=>setSoundReady(ok));}}>
        {[0,1,2,3,4,5,6,7].map(i=><div key={i} className={`slat ${i%2?"alt":""}`} style={{top:`${i*12.5}%`,["--i" as any]:i}}/>)}
        <div className="welcome-frame" aria-hidden/>
        <div className="welcome-top"><span className="welcome-mark" aria-hidden>GS<span className="welcome-dot">.</span></span><span aria-hidden>WORLD 01 / 03 — TERMINAL</span><button type="button" className="intro-skip" onClick={e=>{e.stopPropagation();enter("skip");}} aria-label="Skip intro and view portfolio">skip intro →</button></div>
        <div className="welcome-text">
          <p className="welcome-prompt" aria-hidden><span>guest@portfolio</span>:~$ ./welcome<span className="welcome-cursor"/></p><p className="welcome-kicker"><i/>THE PORTFOLIO OF<i/></p>
          <h2 aria-label="Welcome.">{"Welcome".split("").map((ch,i)=><span key={i} className="welcome-mask" aria-hidden><span style={{["--li" as any]:i}}>{ch}</span></span>)}<span className="welcome-mask welcome-dot-mask" aria-hidden><span className="welcome-dot" style={{["--li" as any]:7}}>.</span></span></h2>
          <p className="welcome-name">Gurkamalpreet Singh</p>
          <p className="welcome-rule" aria-hidden><i/></p>
          <p className="welcome-ser">software engineer — Punjab, India, remote worldwide</p>
        </div>
        <div className="welcome-bottom">
          <span className="welcome-quote hide-m">“A wizard is never late.”</span>
          <span className="welcome-paws" aria-hidden><i/><i/><i/></span>
        </div>
      </div>}

      {(phase==="welcome"||phase==="terminal")&&<div className="termwrap" aria-hidden={phase!=="terminal"} {...(phase!=="terminal" ? { inert: true } as any : {})}>
        <header className="termhead">
          <button className="logobtn" title="GS — click to spin" onClick={e=>{e.stopPropagation();setSpin(s=>s+360);}}><Logo spin={spin}/></button>
          <div className="headmeta">
            <span><span className="c-green">guest</span><span className="c-gray">@</span><span className="c-aqua">portfolio</span><span className="c-gray"> · terminal world</span></span>
            <span className="c-gray hide-m">Punjab, India · remote worldwide</span>
          </div>
          <button className="headcentre" title="next quote" onClick={e=>{e.stopPropagation();setQuoteIdx(i=>(i+1)%QUOTES.length);}}>
            <span className="headname">GURKAMALPREET SINGH</span>
            <span className="headquote" key={quoteIdx}>"{QUOTES[quoteIdx][0]}" <span className="c-gray">— {QUOTES[quoteIdx][1]}</span></span>
          </button>
          <div className="headbtns">
            <button type="button" className="intro-skip head-skip" onClick={e=>{e.stopPropagation();enter("skip");}} aria-label="Skip intro and view portfolio">skip intro →</button>
            <button aria-pressed={keysOn&&soundReady} onClick={e=>{e.stopPropagation(); toggleKeys();}} title="typing sound on/off">{keysOn?"keys on":"keys off"}</button>
            <button onClick={e=>{e.stopPropagation();toggleMusic();}} title="music">{music?"music on":"music off"}</button>
          </div>
        </header>

        <div className="termbody">
          <section className="termleft">
            <div className="termout" role="log" aria-label="terminal output" ref={scrollRef} onScroll={e=>{ const el=e.currentTarget;
              stickRef.current=el.scrollHeight-el.scrollTop-el.clientHeight<140; }}>
              {lines.map(l=><div key={l.id} className={`tline ${l.cls}`}>{l.node}</div>)}
              {topMode&&<div className="topbox">
                <div className="c-yellow">top — live processes · q / Esc to exit</div>
                <div className="c-gray">PID   COMMAND          CPU%   MEM</div>
                {[["101","creativity",62],["102","hero-3d",34],["103","coffee",coffeeBar],["104","cat",disturbed?12:88],["105","deadline",47],["106","imposter-syndrome",3]].map(([pid,name,base],i)=>{
                  const v=Math.max(1,Math.min(99,Number(base)+Math.round(Math.sin(topTick+i*1.7)*9)));
                  return <div key={pid}>{String(pid).padEnd(6)}{String(name).padEnd(17)}{String(v).padStart(3)}%   {"█".repeat(Math.round(v/10))}</div>;})}
              </div>}
              <div className="promptline">
                <span><span className="c-green">guest</span><span className="c-gray">@</span><span className="c-aqua">portfolio</span><span className="c-gray">:~$</span></span>
                {tourTyping!==null
                  ? <span className="c-fg"> {tourTyping}<span className="caret"/></span>
                  : <span className="inputwrap">
                      <input ref={inputRef} value={input} onChange={e=>{ if(topMode) return; setInput(e.target.value); if(e.target.value)setReplayHint(false);}}
                        onKeyDown={onKey} aria-label="terminal input" autoComplete="off" autoCapitalize="off" spellCheck={false} autoFocus
                        style={{width:`${Math.max(input.length,1)}ch`}}/>
                      {ghost&&<span className="ghost">{ghost}</span>}
                      {replayHint&&!input&&<button className="ghostbtn" onClick={e=>{e.stopPropagation();setInput("tour");setReplayHint(false);inputRef.current?.focus();}}>tour</button>}
                      <span className="caret"/>
                      {replayHint&&<span className="c-gray hint">Tab = replay · Enter = go inside</span>}
                    </span>}
              </div>
            </div>
            {tourStep>0&&tourStep<6&&<div className="tourbar">
              <span className="c-gray">tour {tourStep}/5</span>
              <span className="tourprog">{[1,2,3,4,5].map(i=><i key={i} className={i<=tourStep?"on":""}/>)}</span>
              <button onClick={e=>{e.stopPropagation();stopTour();}}>■ stop</button>
            </div>}
            <div className="chips">
              {["help","whoami","fastfetch","skills","projects","contact","tour","fortune","meow"].map(c=>
                <button key={c} className="term-chip" onClick={e=>{e.stopPropagation(); c==="tour"?startTour():run(c,true,true);}}>{c}</button>)}
              <button className="term-chip enterchip" onClick={e=>{e.stopPropagation();enter();}}>enter -&gt;</button>
            </div>
          </section>

          <aside className="pane" onClick={e=>e.stopPropagation()}>
            <div className="pane-top">
              <div className="pane-label">pane 01 · cat@work · <span className={disturbed?"c-red":"c-green"}>● {disturbed?"disturbed":"coding"}</span></div>
              <svg viewBox="0 0 400 312" className="workspace" role="img" aria-label="A cat typing code at a desk with books, coffee, lamp and plant" preserveAspectRatio="xMidYMid meet">
                <defs><clipPath id="cat-code-clip"><rect x="242" y="50" width="136" height="88" /></clipPath></defs>
                <polygon points="46,138 74,130 140,230 16,230" fill="#fabd2f" opacity={lampOn ? 0.1 : 0} className="pane-glow" />
                <g className="clickable" tabIndex={0} role="button" aria-label="sticky" onKeyDown={e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); (e.currentTarget as SVGGElement).dispatchEvent(new MouseEvent("click",{bubbles:true})); } }} onClick={item("sticky",()=>setSpeech("note says: type `secret`"))}><title>sticky note</title>
                  <rect x="88" y="8" width="64" height="52" fill="transparent" />
                  <rect x="96" y="14" width="32" height="32" fill="#fabd2f" opacity="0.88" transform="rotate(-4 112 30)" />
                  <path d="M103 26 L122 24 M103 34 L117 32" stroke="#282828" strokeWidth="2" strokeLinecap="round" />
                  <rect x="128" y="24" width="24" height="24" fill="#d3869b" opacity="0.8" transform="rotate(5 140 36)" />
                  <path d="M134 35 L147 36" stroke="#282828" strokeWidth="2" strokeLinecap="round" /></g>
                <g className="clickable" tabIndex={0} role="button" aria-label="plant" onKeyDown={e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); (e.currentTarget as SVGGElement).dispatchEvent(new MouseEvent("click",{bubbles:true})); } }} onClick={item("plant",()=>{setTipIdx(i=>(i+1)%TIPS.length);setSpeech("The plant says: water your commits.");})}><title>plant</title>
                  <rect x="8" y="6" width="74" height="64" fill="transparent" />
                  <path d="M10 64 L84 64 M20 64 L20 74 M74 64 L74 74" stroke="#a89984" strokeOpacity="0.6" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M47 44 q-16 -20 -28 -18 q8 16 24 22 M47 42 q-2 -24 8 -32 q8 16 -2 30 M47 44 q14 -18 27 -16 q-6 15 -23 20" fill="none" stroke="#b8bb26" strokeWidth="3" strokeLinecap="round" />
                  <path d="M34 44 L60 44 L56 62 L38 62 Z" fill="#3c3836" stroke="#fe8019" strokeWidth="1.6" strokeLinejoin="round" /></g>
                <g className="clickable" tabIndex={0} role="button" aria-label="lamp" onKeyDown={e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); (e.currentTarget as SVGGElement).dispatchEvent(new MouseEvent("click",{bubbles:true})); } }} onClick={item("lamp",()=>{setLampOn(v=>!v);setSpeech(lampOn?"lights out. Dark mode, literally.":"let there be light. And code.");})}><title>lamp</title>
                  <rect x="18" y="92" width="96" height="140" fill="transparent" />
                  <path d="M30 228 L30 158 L54 112" fill="none" stroke="#a89984" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="30" cy="158" r="4" fill="#a89984" />
                  <polygon points="42,106 68,106 80,132 30,132" fill={lampOn ? "#fabd2f" : "#3c3836"} stroke="#a89984" strokeOpacity="0.7" strokeWidth="1.6" strokeLinejoin="round" className="pane-glow" /><ellipse cx="55" cy="134" rx="10" ry="3.5" fill={lampOn?"#fbf1c7":"#504945"} className="pane-glow" />
                  <ellipse cx="30" cy="230" rx="17" ry="4" fill="#3c3836" stroke="#a89984" strokeOpacity="0.6" strokeWidth="1.4" /></g>
                <g className="clickable" tabIndex={0} role="button" aria-label="monitor" onKeyDown={e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); (e.currentTarget as SVGGElement).dispatchEvent(new MouseEvent("click",{bubbles:true})); } }} onClick={item("monitor",()=>{setPalette(p=>(p+1)%3);setSpeech("palette changed. Taste is a feature.");run("fastfetch");})}><title>monitor</title>
                  <rect x="226" y="34" width="168" height="122" fill="transparent" />
                  <rect x="232" y="42" width="156" height="104" rx="6" fill="#1d2021" stroke="#a89984" strokeOpacity="0.55" strokeWidth="1.6" />
                  <g clipPath="url(#cat-code-clip)"><g className="pane-code">
                    {[0,96].map(dy=><g key={dy}>{[62,88,44,74,52,96,38,68].map((w,i)=>{const cols=[["#d3869b","#83a598","#a89984","#b8bb26","#fabd2f","#8ec07c","#a89984","#fe8019"],["#8ec07c","#fabd2f","#a89984","#83a598","#d3869b","#b8bb26","#a89984","#fb4934"],["#83a598","#fe8019","#a89984","#fabd2f","#8ec07c","#d3869b","#a89984","#b8bb26"]][palette];
                      return <rect key={i} x={250+(i%3)*10} y={58+dy+i*11} width={w} height="4.5" rx="2" fill={cols[i]} opacity="0.85" />;})}</g>)}
                  </g><rect x="250" y="128" width="7" height="11" fill="#fabd2f" className="caret-blink" />
                  <g key={mouseRun} className={mouseRun?"pane-cursor run":"pane-cursor"} pointerEvents="none">
                    <circle className="pane-cursor-ripple" cx="1" cy="1" r="4" fill="none" stroke="#fabd2f" strokeWidth="2"/>
                    <polygon points="0,0 0,15 4.2,11.2 6.8,17 9,16 6.4,10.2 12,10.2" fill="#ebdbb2" stroke="#282828" strokeWidth="1.4" strokeLinejoin="round"/>
                  </g></g>
                  <path d="M310 146 L310 222" stroke="#a89984" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" /><ellipse cx="310" cy="226" rx="30" ry="5" fill="#3c3836" stroke="#a89984" strokeOpacity="0.45" strokeWidth="1.4" /></g>
                <path d="M14 230 L390 230" stroke="#a89984" strokeOpacity="0.4" strokeWidth="1.6" strokeDasharray="5 5" />
                <g className="clickable" tabIndex={0} role="button" aria-label="books" onKeyDown={e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); (e.currentTarget as SVGGElement).dispatchEvent(new MouseEvent("click",{bubbles:true})); } }} onClick={item("books",()=>{setSpeech("the library. Skills live here.");run("skills");})}><title>books</title>
                  <rect x="40" y="164" width="86" height="68" fill="transparent" /><g transform="translate(-26 0)">
                  <rect x="58" y="212" width="70" height="16" rx="2" fill="#3c3836" stroke="#83a598" strokeWidth="1.6" />
                  <rect x="64" y="196" width="60" height="16" rx="2" fill="#3c3836" stroke="#d3869b" strokeWidth="1.6" />
                  <rect x="70" y="180" width="50" height="16" rx="2" fill="#3c3836" stroke="#fabd2f" strokeWidth="1.6" />
                  <path d="M66 220 L118 220 M72 204 L116 204 M78 188 L112 188" stroke="#ebdbb2" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" /></g></g>
                <path className="pane-tail" d="M132 276 q-60 12 -70 -18 q-6 -26 16 -38" fill="none" stroke="#d5c4a1" strokeOpacity="0.9" strokeWidth="9" strokeLinecap="round" />
                <path d="M104 286 C100 224 118 176 158 172 C198 176 216 224 212 286 C186 296 130 296 104 286 Z" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" strokeLinejoin="round" /><ellipse cx="158" cy="176" rx="34" ry="18" fill="#3c3836" />
                <path d="M126 198 q32 13 64 0 M122 226 q36 13 72 0" fill="none" stroke="#ebdbb2" strokeOpacity="0.28" strokeWidth="2.4" strokeLinecap="round" />
                <g className={`pane-head ${disturbed ? "pane-head-back" : ""}`}>
                  <polygon points="124,104 118,64 150,86" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" strokeLinejoin="round" />
                  <polygon points="192,104 198,64 166,86" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" strokeLinejoin="round" />
                  <polygon points="128,96 125,75 142,87" fill="#d3869b" opacity="0.75" />
                  <polygon points="188,96 191,75 174,87" fill="#d3869b" opacity="0.75" />
                  <circle cx="158" cy="128" r="44" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" />
                  <path d="M136 92 q4 12 0 22 M158 88 q0 12 0 22 M180 92 q-4 12 0 22" fill="none" stroke="#ebdbb2" strokeOpacity="0.3" strokeWidth="2.4" strokeLinecap="round" />
                  <g className="pane-face" opacity={disturbed ? 1 : 0}>
                    <circle cx="142" cy="126" r="4.2" fill="#fabd2f" /><circle cx="174" cy="126" r="4.2" fill="#fabd2f" />
                    <path d="M153 140 q5 4 10 0 M158 140 q0 6 -6 7 M158 140 q0 6 6 7" fill="none" stroke="#ebdbb2" strokeWidth="2" strokeLinecap="round" />
                    <path d="M106 134 L132 138 M108 148 L132 144 M210 134 L184 138 M208 148 L184 144" stroke="#a89984" strokeWidth="1.6" strokeLinecap="round" />
                  </g>
                </g>
                <g className="clickable" tabIndex={0} role="button" aria-label="keyboard" onKeyDown={e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); (e.currentTarget as SVGGElement).dispatchEvent(new MouseEvent("click",{bubbles:true})); } }} onClick={item("keyboard",()=>{setFastKeys(true);setTimeout(()=>setFastKeys(false),2600);setSpeech("typing speed: anime protagonist.");})}><title>keyboard</title>
                  <rect x="156" y="240" width="188" height="48" fill="transparent" />
                  <polygon points="176,252 322,252 338,278 160,278" fill="#1d2021" stroke="#a89984" strokeOpacity="0.55" strokeWidth="1.5" />
                  <g fill="#a89984" opacity="0.65">{[260,269].map(y=>[188,214,240,266,292].map(x=><rect key={`${x}-${y}`} x={x} y={y} width="16" height="4" rx="2" fill={fastKeys?"#fabd2f":"#a89984"} />))}</g></g>
                <g className="clickable" tabIndex={0} role="button" aria-label="mouse" onKeyDown={e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); (e.currentTarget as SVGGElement).dispatchEvent(new MouseEvent("click",{bubbles:true})); } }} onClick={item("mouse",()=>{ setMouseRun(n=>n+1); setMouseWiggle(true);
                    setTimeout(()=>setMouseWiggle(false),2800);
                    setSpeech(["the mouse moves. Watch the cursor on my screen.","click. Somewhere, a bug just got nervous.","cursor deployed. It knows the way."][mouseRun%3]); })}><title>mouse — watch the cursor</title>
                  <rect x="336" y="240" width="52" height="44" fill="transparent" />
                  <path d="M356 254 q-6 -22 14 -30" fill="none" stroke="#a89984" strokeOpacity="0.5" strokeWidth="1.6" />
                  <ellipse className={mouseWiggle?"pane-mouse wiggle":"pane-mouse"} cx="360" cy="266" rx="17" ry="11" fill="#3c3836" stroke="#8ec07c" strokeWidth="1.6" />
                  <path d="M360 256 L360 264" stroke="#8ec07c" strokeWidth="2" strokeLinecap="round" /></g>
                <g className="clickable" tabIndex={0} role="button" aria-label="coffee" onKeyDown={e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); (e.currentTarget as SVGGElement).dispatchEvent(new MouseEvent("click",{bubbles:true})); } }} onClick={item("coffee",()=>{setCoffeeBar(96);setSteamBurst(true);setTimeout(()=>setSteamBurst(false),1600);setSpeech("coffee refilled. Plus Ultra.");})}><title>coffee</title>
                  <rect x="224" y="168" width="66" height="66" fill="transparent" />
                  <path className={steamBurst?"pane-steam burst":"pane-steam"} d="M248 202 q4 -8 0 -15 q-4 -7 0 -14" fill="none" stroke="#a89984" strokeWidth="1.8" strokeLinecap="round" />
                  <path className={steamBurst?"pane-steam pane-steam-2 burst":"pane-steam pane-steam-2"} d="M260 202 q4 -8 0 -15 q-4 -7 0 -14" fill="none" stroke="#a89984" strokeWidth="1.8" strokeLinecap="round" />
                  <ellipse cx="256" cy="230" rx="25" ry="4" fill="#1d2021" stroke="#a89984" strokeOpacity="0.55" strokeWidth="1.4" />
                  <rect x="238" y="206" width="32" height="22" rx="3" fill="#3c3836" stroke="#fe8019" strokeWidth="1.6" />
                  <path d="M270 210 q11 3 0 13" fill="none" stroke="#fe8019" strokeWidth="1.8" />
                  <path d="M244 217 L264 217" stroke="#fe8019" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" /></g>
                {!disturbed&&<g fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.55" strokeWidth="1.8" strokeLinejoin="round">
                    <path d="M192 210 C208 226 214 240 212 254 L192 258 C186 240 184 224 184 214 Z" />
                    <path d="M206 224 C228 234 244 246 252 256 L240 268 C224 254 208 242 198 234 Z" /></g>}
                {disturbed ? (<g>
                    <ellipse cx="216" cy="262" rx="17" ry="11" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" />
                    <ellipse cx="180" cy="152" rx="14" ry="17" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.9" strokeWidth="2" transform="rotate(-18 180 152)" />
                  </g>) : (<g>
                    <ellipse className={`pane-paw-a ${fastKeys ? "pane-paw-fast" : ""}`} cx="208" cy="260" rx="17" ry="11" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" />
                    <ellipse className={`pane-paw-b ${fastKeys||mouseWiggle ? "pane-paw-fast" : ""}`} cx="248" cy="264" rx="17" ry="11" fill="#3c3836" stroke="#ebdbb2" strokeOpacity="0.75" strokeWidth="2" />
                  </g>)}
                <g className="clickable" tabIndex={0} role="button" aria-label="cat" onKeyDown={e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); (e.currentTarget as SVGGElement).dispatchEvent(new MouseEvent("click",{bubbles:true})); } }} onClick={item("cat",catClick)}><title>cat — poke it</title>
                  <circle cx="158" cy="128" r="48" fill="transparent" /><ellipse cx="158" cy="228" rx="52" ry="52" fill="transparent" /></g>
              </svg>
              <button type="button" className="speech" onClick={()=>{const n=(tipIdx+1)%TIPS.length;setTipIdx(n);setSpeech(TIPS[n]);}} title="next tip">{speech}</button>
            </div>
            <div className="pane-bottom">
              <div className="pane-label">pane 02 · monitor · up {uptime()}</div>
              <button className="clock" onClick={()=>setClockMode(m=>(m+1)%3)} title="click: 24h / 12h / date">
                {clockMode===2?<><span className="clockbig">{dateStr}</span><span className="c-gray">session up {uptime()} · IST</span></>
                :<><span className="clockbig">{clockStr.split(":").map((p,i)=><span key={i}>{i>0&&<span className="colon">:</span>}{p}</span>)}</span><span className="c-gray">{dateStr} · IST</span></>}
              </button>
              {[["creativity",creativityBar],["coffee",coffeeBar],["cat-focus",catFocusBar]].map(([n,v])=>(
                <div className="bar" key={n as string}><span>{n}</span><div><i style={{width:(v as number)+"%"}}/></div><b>{Math.round(v as number)}%</b></div>))}
              <div className="pane-status">
                <div><span className="c-gray">status</span><span><span className="c-green">●</span> available for work</span></div>
                <div><span className="c-gray">flagship</span><span>gym system · live</span></div>
                <div><span className="c-gray">commands</span><span>{typedCount} run this session</span></div>
                <div><span className="c-gray">hint</span><span className="c-purple">try `rules` · `secret` · `top`</span></div>
              </div>
              <button className="enter-btn big" onClick={() => enter()}><span>ENTER THE SITE <i className="enter-arrow">-&gt;</i></span></button>
            </div>
          </aside>
        </div>

        <button type="button" className="mobilecat" aria-label="cat companion — tap for a line"
          onClick={e=>{e.stopPropagation(); catClick(); showToast(CAT_LINES[Math.min(catClicks,CAT_LINES.length-1)]);}}>
          <span className="mobilecat-face" aria-hidden>/\_/\<br/>( o.o )</span>
        </button>
      </div>}

    </main>
  );
}
