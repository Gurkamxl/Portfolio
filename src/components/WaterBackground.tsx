"use client";
import { useEffect, useRef } from "react";

/* Water background: the hero backdrop itself behaves like a still pond.
   A fragment shader draws the stage (warm charcoal, fine grid, stars,
   contour rings, dashed paths, faint glows) and displaces the sample
   coordinates with expanding ripple waves spawned by the pointer, so
   grid lines visibly bend and wobble around the pointer's path — a
   finger dragged through water. No colour is added by the ripples;
   only the background geometry distorts. Click = a bigger ripple.
   Scroll morphs the stage colour into the cream paper world. */

const MAX_RIPPLES = 28;

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uRes;
uniform float uScroll;
uniform vec4 uRipples[${MAX_RIPPLES}]; /* xy: centre (aspect uv), z: start, w: strength */

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec3 stage(vec2 uv, vec2 p) {
  float paper = smoothstep(0.58, 1.0, uScroll);
  vec3 dark = vec3(0.090, 0.078, 0.063);      /* #171410 */
  vec3 cream = vec3(0.949, 0.918, 0.851);     /* #f2ead9 */
  vec3 col = mix(dark, cream, paper);

  /* faint warm glows, right and low-left */
  float glowR = exp(-pow(distance(p, vec2(1.32, 0.78)), 2.0) * 2.6);
  float glowL = exp(-pow(distance(p, vec2(0.62, 0.16)), 2.0) * 5.0);
  col += (vec3(0.910, 0.639, 0.239) * glowR * 0.10
        + vec3(0.761, 0.369, 0.180) * glowL * 0.07) * (1.0 - paper);

  vec3 inkLine = mix(vec3(0.949, 0.918, 0.851), vec3(0.137, 0.125, 0.106), paper);

  /* fine editorial grid, 72px cells */
  vec2 cell = uv * uRes / 72.0;
  vec2 g = abs(fract(cell) - 0.5);
  float line = smoothstep(0.485, 0.5, max(g.x, g.y));
  col = mix(col, inkLine, line * mix(0.11, 0.05, paper));

  /* star field: one hashed point per coarse cell */
  vec2 sc = floor(uv * vec2(46.0, 30.0));
  vec2 sf = fract(uv * vec2(46.0, 30.0)) - 0.5;
  vec2 sp = vec2(hash(sc), hash(sc + 19.7)) - 0.5;
  float star = smoothstep(0.055, 0.0, length(sf - sp * 0.7)) * step(0.78, hash(sc + 7.3));
  col = mix(col, mix(vec3(0.949, 0.918, 0.851), vec3(0.910, 0.639, 0.239), step(0.85, hash(sc + 3.1))),
            star * 0.34 * (1.0 - paper));

  /* contour rings around the sculpture side */
  float d = distance(p, vec2(1.30, 0.52));
  float ring = smoothstep(0.012, 0.0, abs(fract(d * 7.0) - 0.5) / 7.0 - 0.004);
  col = mix(col, vec3(0.910, 0.639, 0.239), ring * 0.028 * (1.0 - paper) * smoothstep(0.85, 0.25, d));
  float ring2 = smoothstep(0.010, 0.0, abs(d - 0.62) - 0.002);
  col = mix(col, vec3(0.996, 0.502, 0.098), ring2 * 0.035 * (1.0 - paper));

  /* two dashed drift paths */
  float path1 = abs(uv.y - (0.20 + 0.07 * sin(uv.x * 5.2 + 1.2)));
  float dash1 = step(0.45, fract(uv.x * 26.0));
  col = mix(col, vec3(0.910, 0.639, 0.239),
            smoothstep(0.0022, 0.0, path1) * dash1 * 0.08 * (1.0 - paper));
  float path2 = abs(uv.y - (0.82 + 0.05 * sin(uv.x * 4.1 + 4.0)));
  float dash2 = step(0.5, fract(uv.x * 20.0 + 0.3));
  col = mix(col, inkLine, smoothstep(0.0018, 0.0, path2) * dash2 * 0.05 * (1.0 - paper));

  /* soft vignette */
  float vig = smoothstep(1.25, 0.45, distance(uv, vec2(0.5, 0.46)));
  col *= mix(0.82, 1.0, vig);
  return col;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(vUv.x * aspect, vUv.y);

  /* ripple displacement: expanding wavefronts bend the sample point */
  vec2 disp = vec2(0.0);
  float rippleGlow = 0.0;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = uRipples[i];
    float age = uTime - r.z;
    if (r.w <= 0.0 || age < 0.0 || age > 1.45) continue;
    vec2 delta = p - r.xy;
    float dist = length(delta);
    float front = age * 0.135; /* ~120px max radius */
    float envelope = exp(-pow(dist - front, 2.0) * 620.0) * exp(-age * 2.1) * smoothstep(0.20, 0.13, dist);
    float wave = sin((dist - front) * 110.0);
    disp += (delta / max(dist, 0.001)) * wave * envelope * r.w * 0.042;
    rippleGlow += envelope * r.w * (0.55 + 0.45 * wave);
    /* small local dent right where the finger is, for the wake */
    disp += (delta / max(dist, 0.001)) * exp(-dist * dist * 420.0) * exp(-age * 3.6) * r.w * 0.020;
  }

  vec2 uv = vUv + vec2(disp.x / aspect, disp.y);
  vec3 col = stage(uv, vec2(uv.x * aspect, uv.y));
  /* refraction highlight on the wavefront — light bending, no colour */
  col += vec3(0.949, 0.918, 0.851) * clamp(rippleGlow, 0.0, 1.4) * 0.30 * (1.0 - smoothstep(0.58, 1.0, uScroll));
  gl_FragColor = vec4(col, 1.0);
}`;

export default function WaterBackground() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false }) as WebGLRenderingContext | null;
    if (!gl) return; /* CSS stage underneath still carries the hero */
    el.appendChild(canvas);

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      el.removeChild(canvas);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "uTime");
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uScroll = gl.getUniformLocation(prog, "uScroll");
    const uRipples = gl.getUniformLocation(prog, "uRipples[0]");

    const ripples = new Float32Array(MAX_RIPPLES * 4);
    let rippleIdx = 0;
    const t0 = performance.now();
    const now = () => (performance.now() - t0) / 1000;

    const spawn = (clientX: number, clientY: number, strength: number) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const aspect = r.width / r.height;
      const i = rippleIdx * 4;
      ripples[i] = ((clientX - r.left) / r.width) * aspect;
      ripples[i + 1] = 1 - (clientY - r.top) / r.height;
      ripples[i + 2] = now();
      ripples[i + 3] = strength;
      rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
    };

    let lastX = -999, lastY = -999, lastSpawn = 0;
    const inHero = () => window.scrollY < window.innerHeight * 1.1;
    const onMove = (e: PointerEvent) => {
      if (reduced || e.pointerType !== "mouse" || !inHero()) return;
      const t = performance.now();
      const moved = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (moved < 5 && t - lastSpawn < 32) return;
      const speed = moved / Math.max(1, t - lastSpawn);
      spawn(e.clientX, e.clientY, Math.min(1.5, 0.85 + speed * 0.6));
      lastX = e.clientX; lastY = e.clientY; lastSpawn = t;
    };
    const onDown = (e: PointerEvent) => {
      if (reduced || !inHero()) return;
      spawn(e.clientX, e.clientY, 2.2); /* click: stronger, same small radius */
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    /* an occasional idle droplet keeps the pond alive */
    const droplet = reduced ? 0 : window.setInterval(() => {
      if (!inHero() || document.hidden) return;
      const r = el.getBoundingClientRect();
      spawn(r.left + r.width * (0.55 + Math.random() * 0.4),
            r.top + r.height * (0.2 + Math.random() * 0.6), 0.4);
    }, 4200);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const w = Math.max(1, Math.round(el.clientWidth * dpr));
      const h = Math.max(1, Math.round(el.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 });
    io.observe(el);

    const draw = () => {
      gl.uniform1f(uTime, now());
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uScroll, Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.92))));
      gl.uniform4fv(uRipples, ripples);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    if (reduced) {
      draw();
    } else {
      const loop = () => {
        if (visible && !document.hidden) draw();
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      if (droplet) window.clearInterval(droplet);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", resize);
      if (canvas.parentElement === el) el.removeChild(canvas);
    };
  }, []);

  return <div ref={mount} aria-hidden className="pointer-events-none absolute inset-0 z-0" />;
}
