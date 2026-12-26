// Calm ambient loop + terminal blips, generated with WebAudio. No audio files.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let nodes: OscillatorNode[] = [];
let lfo: OscillatorNode | null = null;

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
