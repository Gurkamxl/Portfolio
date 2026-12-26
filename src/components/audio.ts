// Calm ambient loop + terminal blips, generated with WebAudio. No audio files.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let nodes: OscillatorNode[] = [];
let lfo: OscillatorNode | null = null;
let filterNode: BiquadFilterNode | null = null;

function ensure() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { ctx, master: master! };
}

// Slow warm pad: A minor add9 voicing, very low volume, gentle swell.
const CHORD = [110, 164.81, 246.94, 329.63, 493.88];

export function startAmbient() {
  const { ctx: c, master: m } = ensure();
  if (nodes.length) { fadeTo(0.05); return; }
  const filter = c.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = 900; filter.Q.value = 0.4;
  filter.connect(m);
  filterNode = filter;
  lfo = c.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = c.createGain(); lfoGain.gain.value = 260;
  lfo.connect(lfoGain); lfoGain.connect(filter.frequency); lfo.start();
  nodes = CHORD.map((freq, i) => {
    const o = c.createOscillator();
    o.type = i < 2 ? "sine" : "triangle";
    o.frequency.value = freq;
    o.detune.value = (i - 2) * 3;
    const g = c.createGain(); g.gain.value = i === 0 ? 0.5 : 0.16;
    o.connect(g); g.connect(filter); o.start();
    return o;
  });
  fadeTo(0.05);
}

function fadeTo(v: number) {
  if (!ctx || !master) return;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
  master.gain.linearRampToValueAtTime(v, ctx.currentTime + 1.1);
}

export function stopAmbient() { fadeTo(0); }

export function blip(freq = 880) {
  if (!ctx || !master || master.gain.value < 0.005) return;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = "square"; o.frequency.value = freq;
  g.gain.setValueAtTime(0.12, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.07);
  o.connect(g); g.connect(master); o.start(); o.stop(ctx.currentTime + 0.08);
}

// Crossfade the pad to another world's voicing (hero = A minor add9,
// paper = warmer F major add9, brighter filter). No-op if music is off.
const PAPER_CHORD = [87.31, 130.81, 196.0, 261.63, 392.0];
export function setAmbientWorld(world: "hero" | "paper") {
  if (!ctx || !nodes.length) return;
  const chord = world === "paper" ? PAPER_CHORD : CHORD;
  const t = ctx.currentTime;
  nodes.forEach((o, i) => {
    o.frequency.cancelScheduledValues(t);
    o.frequency.setValueAtTime(o.frequency.value, t);
    o.frequency.exponentialRampToValueAtTime(chord[i], t + 1.6);
  });
  if (filterNode) {
    filterNode.frequency.cancelScheduledValues(t);
    filterNode.frequency.setValueAtTime(filterNode.frequency.value, t);
    filterNode.frequency.linearRampToValueAtTime(world === "paper" ? 1400 : 900, t + 1.6);
  }
}

/* soft keypress blips for the terminal tour — enabled only by an explicit
   user click (the tour play button), never on load. They live behind their
   own gain node so disableKeyBlips() can silence even a blip that is
   already sounding; ambient music runs through `master` and is untouched. */
let keyBlipsOn = false;
let keyGain: GainNode | null = null;
const activeBlips = new Set<OscillatorNode>();
export function enableKeyBlips() {
  const { ctx: c } = ensure();
  if (!keyGain) {
    keyGain = c.createGain();
    keyGain.connect(c.destination);
  }
  keyGain.gain.cancelScheduledValues(c.currentTime);
  keyGain.gain.setValueAtTime(1, c.currentTime);
  keyBlipsOn = true;
}
export function disableKeyBlips() {
  keyBlipsOn = false;
  if (!ctx || !keyGain) return;
  const t = ctx.currentTime;
  keyGain.gain.cancelScheduledValues(t);
  keyGain.gain.setValueAtTime(keyGain.gain.value, t);
  keyGain.gain.linearRampToValueAtTime(0, t + 0.03);
  activeBlips.forEach((o) => { try { o.stop(t + 0.04); } catch { /* already stopped */ } });
  activeBlips.clear();
}
export function keyBlip(freq = 720) {
  if (!keyBlipsOn || !ctx || !keyGain) return;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = "square"; o.frequency.value = freq;
  g.gain.setValueAtTime(0.035, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
  o.connect(g); g.connect(keyGain);
  activeBlips.add(o);
  o.onended = () => activeBlips.delete(o);
  o.start(); o.stop(ctx.currentTime + 0.06);
}
