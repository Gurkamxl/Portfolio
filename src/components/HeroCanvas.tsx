"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/* Ink & Amber Studio Cat: a sculpted matte sitting cat built from
   smooth procedural forms — no robot panels, visor or antenna.
   Warm ink-brown coat, cream muzzle/chest/paws, faint rust tabby
   markings, amber almond eyes, rust collar with a teal GS tag.
   Eyes lead, head follows with frame-rate-independent damping and
   clamped angles; breathing, randomised blink, ear twitches, tail
   sway, paw raise on tap, and a short idle sleep. */
export default function HeroCanvas({ wave }: { wave: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const waveRef = useRef(0);
  const waveAt = useRef(-10);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (wave !== waveRef.current) {
      waveRef.current = wave;
      waveAt.current = performance.now() / 1000;
    }
  }, [wave]);

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.25 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
    camera.position.set(0, .28, 9.6); camera.lookAt(0, -.08, 0);

    const disposables: { dispose: () => void }[] = [];
    const matte = (color: number, roughness = .82) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
      disposables.push(m); return m;
    };
    const ink = matte(0x3a2c20, .86);
    const inkSoft = matte(0x4a3828, .88);
    const inkDark = matte(0x2a1f16, .9);
    const cream = matte(0xf2e3c6, .78);
    const creamSoft = matte(0xe6d2ac, .84);
    const rust = matte(0xb34e28, .72);
    const rustDark = matte(0x7e3a20, .8);
    const pink = matte(0xc97a62, .76);
    const teal = matte(0x2f7d6d, .55);
    const amber = new THREE.MeshStandardMaterial({ color: 0xd98a2b, roughness: .22, metalness: .05, emissive: 0x6b3405, emissiveIntensity: .35 });
    const pupilMat = matte(0x140d08, .28);
    const shineMat = new THREE.MeshBasicMaterial({ color: 0xfff8e8 });
    disposables.push(amber, shineMat);

    const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      disposables.push(geo);
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m;
    };
    const ball = (r: number, mat: THREE.Material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
      const m = mesh(new THREE.SphereGeometry(r, 36, 28), mat, x, y, z);
      m.scale.set(sx, sy, sz); return m;
    };
    const capsule = (r: number, len: number, mat: THREE.Material, x = 0, y = 0, z = 0) =>
      mesh(new THREE.CapsuleGeometry(r, len, 8, 24), mat, x, y, z);

    /* one smooth tapered tail tube */
    const taperedTube = (curve: THREE.CatmullRomCurve3, r0: number, r1: number, mat: THREE.Material) => {
      const segs = 64, radial = 18;
      const frames = curve.computeFrenetFrames(segs, false);
      const pos: number[] = [], norm: number[] = [], idx: number[] = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, pt = curve.getPointAt(u);
        const r = r0 + (r1 - r0) * (u * u * (3 - 2 * u));
        for (let j = 0; j <= radial; j++) {
          const a = (j / radial) * Math.PI * 2;
          const n = new THREE.Vector3()
            .addScaledVector(frames.normals[i], Math.cos(a))
            .addScaledVector(frames.binormals[i], Math.sin(a)).normalize();
          pos.push(pt.x + n.x * r, pt.y + n.y * r, pt.z + n.z * r);
          norm.push(n.x, n.y, n.z);
        }
      }
      for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
        const a = i * (radial + 1) + j, b = a + radial + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("normal", new THREE.Float32BufferAttribute(norm, 3));
      geo.setIndex(idx);
      return mesh(geo, mat);
    };

    const cat = new THREE.Group(); scene.add(cat);

    /* soft studio plinth + quiet halo ring, always behind the cat */
    const plinth = mesh(new THREE.CylinderGeometry(1.78, 1.92, .14, 64), matte(0x241b13, .92), 0, -2.02, 0);
    cat.add(plinth);
    const plinthRing = mesh(new THREE.TorusGeometry(1.8, .022, 8, 96), rust, 0, -1.95, 0);
    plinthRing.rotation.x = Math.PI / 2; cat.add(plinthRing);
    const shadow = ball(1.45, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28 }), 0, -1.93, .18, 1.15, .06, .72);
    disposables.push(shadow.material as THREE.Material); cat.add(shadow);

    const halo = new THREE.Group(); halo.position.set(0, .22, -1.55); cat.add(halo);
    const haloDisc = mesh(new THREE.CylinderGeometry(2.24, 2.24, .035, 72), matte(0x211a13, .95), 0, 0, -.05);
    haloDisc.rotation.x = Math.PI / 2; halo.add(haloDisc);
    halo.add(mesh(new THREE.TorusGeometry(2.24, .02, 8, 96), rustDark));
    halo.add(mesh(new THREE.TorusGeometry(1.98, .01, 8, 96), matte(0x5a4632, .9), 0, 0, .012));

    const body = new THREE.Group(); body.position.y = -1.95; cat.add(body);

    /* sitting body: pear torso, cream chest, haunches */
    const torso = ball(1, ink, 0, 1.02, 0, .92, 1.08, .78); body.add(torso);
    const belly = ball(.82, inkSoft, 0, .58, .2, 1.02, .82, .72); body.add(belly);
    const chest = ball(.62, cream, 0, 1.02, .5, .95, 1.08, .42); body.add(chest);
    const chestTop = ball(.42, cream, 0, 1.62, .42, .82, .72, .42); body.add(chestTop);
    [-1, 1].forEach(s => {
      const haunch = ball(.62, ink, s * .78, .48, .08, .72, .92, .92);
      haunch.rotation.z = s * -.16; body.add(haunch);
      const thighMark = ball(.3, rustDark, s * .92, .72, .48, .34, .9, .18);
      thighMark.rotation.z = s * .35; body.add(thighMark);
      /* hind paws peeking out, cream tips */
      const hindPaw = ball(.3, inkSoft, s * .92, .12, .72, 1.05, .42, 1.35); body.add(hindPaw);
      const hindTip = ball(.22, cream, s * .94, .13, 1.02, 1.05, .38, .72); body.add(hindTip);
      [-.11, 0, .11].forEach(dx => {
        const toe = capsule(.018, .09, inkDark, s * .94 + dx, .19, 1.18);
        toe.rotation.x = Math.PI / 2.25; body.add(toe);
      });
    });
    /* faint tabby marks on the back/shoulders */
    [-.42, 0, .42].forEach((x, i) => {
      const mark = ball(.2, rustDark, x, 1.78 - Math.abs(i - 1) * .08, .38, .34, 1.15, .16);
      mark.rotation.z = x * .5; body.add(mark);
    });

    /* front legs: straight, close together, cream paws */
    const makeFrontLeg = (s: number) => {
      const leg = new THREE.Group(); leg.position.set(s * .34, 1.02, .62); body.add(leg);
      const upper = capsule(.17, .52, ink, 0, -.34, 0); leg.add(upper);
      const sock = capsule(.155, .2, creamSoft, 0, -.72, .015); leg.add(sock);
      const paw = ball(.24, cream, 0, -.94, .1, 1.02, .48, 1.28); leg.add(paw);
      [-.1, 0, .1].forEach(dx => {
        const toe = capsule(.016, .08, inkDark, dx, -.9, .34);
        toe.rotation.x = Math.PI / 2.2; leg.add(toe);
      });
      const pad = ball(.09, pink, 0, -1.02, .3, 1.15, .42, .55); leg.add(pad);
      return leg;
    };
    const legL = makeFrontLeg(-1);
    const legR = makeFrontLeg(1);

    /* tail curling around the right side, rust tip */
    const tailGroup = new THREE.Group(); tailGroup.position.set(.72, .34, -.18); body.add(tailGroup);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(.62, -.22, .28),
      new THREE.Vector3(1.02, -.18, .72),
      new THREE.Vector3(.98, .12, .98),
      new THREE.Vector3(.78, .42, 1.0),
      new THREE.Vector3(.52, .62, .92),
    ]);
    tailGroup.add(taperedTube(tailCurve, .17, .07, ink));
    [.42, .62, .82].forEach(u => {
      const pt = tailCurve.getPointAt(u), tan = tailCurve.getTangentAt(u);
      const r = .17 + (.07 - .17) * (u * u * (3 - 2 * u));
      const ring = mesh(new THREE.TorusGeometry(r + .001, .018, 8, 28), rustDark, pt.x, pt.y, pt.z);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      tailGroup.add(ring);
    });
    const tailTipP = tailCurve.getPointAt(1);
    tailGroup.add(ball(.085, cream, tailTipP.x, tailTipP.y, tailTipP.z, 1, 1.15, 1));

    /* collar + teal GS tag */
    const collar = mesh(new THREE.TorusGeometry(.5, .055, 12, 48), rust, 0, 1.94, .08);
    collar.rotation.x = Math.PI / 2 - .18; body.add(collar);
    const tag = mesh(new THREE.CylinderGeometry(.13, .13, .04, 32), teal, 0, 1.66, .72);
    tag.rotation.x = Math.PI / 2 - .15; body.add(tag);
    const tagDot = ball(.045, cream, 0, 1.66, .755, 1, 1, .35); body.add(tagDot);

    /* head: round cheeks, cream muzzle, almond amber eyes */
    const head = new THREE.Group(); head.position.set(0, 2.48, .1); body.add(head);
    const skull = ball(.82, ink, 0, 0, 0, 1.02, .9, .86); head.add(skull);
    [-1, 1].forEach(s => {
      const cheek = ball(.46, inkSoft, s * .48, -.28, .34, .9, .78, .72); head.add(cheek);
      const cheekMark = ball(.2, rustDark, s * .66, -.08, .56, .28, .95, .16);
      cheekMark.rotation.z = s * .55; head.add(cheekMark);
    });
    const muzzle = ball(.42, cream, 0, -.34, .56, 1.12, .68, .62); head.add(muzzle);
    const chin = ball(.22, cream, 0, -.58, .52, .9, .55, .55); head.add(chin);
    const forehead = ball(.5, inkSoft, 0, .34, .42, 1.05, .72, .58); head.add(forehead);
    /* tabby M marks */
    [-.3, -.1, .1, .3].forEach((x, i) => {
      const mark = ball(.13, rustDark, x, .58 - Math.abs(i - 1.5) * .035, .66, .3, 1.25, .14);
      mark.rotation.z = x * .7; head.add(mark);
    });

    const eyes: THREE.Group[] = [];
    const lids: THREE.Mesh[] = [];
    [-1, 1].forEach(s => {
      const eye = new THREE.Group(); eye.position.set(s * .34, .08, .68); head.add(eye);
      const white = ball(.17, cream, 0, 0, -.015, 1.18, .92, .42); eye.add(white);
      const iris = ball(.135, amber, 0, 0, .035, 1, 1.08, .42); eye.add(iris);
      const pupil = ball(.055, pupilMat, 0, 0, .085, .62, 1.45, .35); eye.add(pupil);
      const shine = ball(.034, shineMat, -.045, .055, .105, 1, 1, .4); eye.add(shine);
      const shine2 = ball(.017, shineMat, .05, -.055, .105, 1, 1, .4); eye.add(shine2);
      const lid = ball(.185, ink, 0, .24, .045, 1.22, .34, .42); eye.add(lid);
      lids.push(lid);
      eyes.push(eye);
      /* soft brow ridge */
      const brow = capsule(.014, .13, inkDark, s * .34, .37, .66);
      brow.rotation.z = Math.PI / 2 + s * -.18; head.add(brow);
    });

    const nose = ball(.075, pink, 0, -.28, .9, 1.25, .72, .5); head.add(nose);
    [-1, 1].forEach(s => {
      const arc = mesh(new THREE.TorusGeometry(.09, .014, 8, 28, Math.PI), inkDark, s * .09, -.4, .86);
      arc.rotation.z = Math.PI; head.add(arc);
      /* whiskers: fine cream lines, no sensor tips */
      [-.07, 0, .07].forEach((dy, i) => {
        const w = capsule(.006, .58, creamSoft, s * .78, -.32 + dy, .68);
        w.rotation.z = Math.PI / 2 + s * (i - 1) * -.13;
        w.rotation.y = -s * .28;
        head.add(w);
      });
    });

    /* ears: rounded triangles, pink inner, cream tuft */
    const ears: THREE.Group[] = [];
    [-1, 1].forEach(s => {
      const ear = new THREE.Group(); ear.position.set(s * .52, .62, -.02); head.add(ear);
      const shape = new THREE.Shape();
      shape.moveTo(-.34, 0);
      shape.quadraticCurveTo(-.3, .42, -.05, .72);
      shape.quadraticCurveTo(.08, .82, .2, .68);
      shape.quadraticCurveTo(.36, .34, .34, 0);
      shape.quadraticCurveTo(0, -.1, -.34, 0);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: .16, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 3, curveSegments: 18 });
      geo.translate(0, 0, -.08);
      ear.add(mesh(geo, ink));
      const innerShape = new THREE.Shape();
      innerShape.moveTo(-.19, .08);
      innerShape.quadraticCurveTo(-.16, .34, -.02, .55);
      innerShape.quadraticCurveTo(.12, .36, .19, .08);
      innerShape.quadraticCurveTo(0, .01, -.19, .08);
      const innerGeo = new THREE.ExtrudeGeometry(innerShape, { depth: .035, bevelEnabled: true, bevelThickness: .018, bevelSize: .018, bevelSegments: 2, curveSegments: 14 });
      ear.add(mesh(innerGeo, pink, s * .015, .02, .1));
      const tuft = ball(.09, cream, s * .04, .68, .02, .55, 1.25, .45); ear.add(tuft);
      ear.rotation.z = -s * .16;
      ears.push(ear);
    });

    scene.add(new THREE.AmbientLight(0xf2e8d5, .72));
    const key = new THREE.DirectionalLight(0xffe3b8, 2.7); key.position.set(4.5, 7, 6); scene.add(key);
    const rim = new THREE.PointLight(0x4fae9b, 13, 16); rim.position.set(-6, 3, 3); scene.add(rim);
    const fill = new THREE.PointLight(0xc2542a, 7, 15); fill.position.set(6, -1, 4); scene.add(fill);

    let tx = 0, ty = 0;               // pointer target, -1..1
    let eyeX = 0, eyeY = 0;           // eyes lead (fast damping)
    let headX = 0, headY = 0;         // head follows (slow damping)
    let bodyX = 0;
    let visible = true, raf = 0, timer = 0, pulse = 0;
    let lastPointer = performance.now();
    let nextBlink = 1.8 + Math.random() * 2.6, blinkStart = -10;
    let nextEar = 2.5 + Math.random() * 4, earStart = -10, earSide = 0;
    const clamp = (v: number, a: number) => Math.max(-a, Math.min(a, v));
    const damp = (cur: number, target: number, lambda: number, dt: number) =>
      cur + (target - cur) * (1 - Math.exp(-lambda * dt));

    const move = (e: PointerEvent) => {
      lastPointer = performance.now();
      if (scrollY > innerHeight * .95) { tx = 0; ty = 0; return; }
      tx = clamp((e.clientX / innerWidth - .5) * 2, 1);
      ty = clamp((e.clientY / innerHeight - .5) * 2, 1);
    };
    const down = (e: PointerEvent) => { move(e); pulse = 1; };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down, { passive: true });
    const onPulse = () => { pulse = 1; lastPointer = performance.now(); };
    addEventListener("gs-pulse", onPulse);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    const resize = () => {
      const w = cv.clientWidth || 320, h = cv.clientHeight || 320;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv);

    let firstFrame = true;
    const render = (t: number, dt: number) => {
      const idleFor = (performance.now() - lastPointer) / 1000;
      const sleeping = idleFor > 14 && !reduced;
      const sleepK = sleeping ? Math.min(1, (idleFor - 14) / 1.6) : 0;
      const gx = sleeping ? 0 : tx, gy = sleeping ? .25 : ty;

      eyeX = damp(eyeX, gx, 14, dt); eyeY = damp(eyeY, gy, 14, dt);
      headX = damp(headX, gx, 5.2, dt); headY = damp(headY, gy, 5.2, dt);
      bodyX = damp(bodyX, gx, 2.6, dt);

      const sp = Math.min(1, scrollY / Math.max(1, innerHeight));
      const breathe = Math.sin(t * 1.55) * .5 + .5;
      body.position.y = -1.95 + breathe * .028 - sp * .38;
      body.scale.set(1 + breathe * .008, 1 + breathe * .012, 1);
      body.rotation.y = bodyX * .1 + Math.sin(t * .38) * .018;
      cat.rotation.y = bodyX * .12 + sp * .26;
      cat.position.y = .14 + Math.sin(t * .85) * .032;
      cat.scale.setScalar((innerWidth < 640 ? .96 : 1.03) * (1 + pulse * .018));

      head.rotation.y = clamp(headX, 1) * .34;
      head.rotation.x = clamp(headY, 1) * .2 + Math.sin(t * 1.55) * .012 + sleepK * .22;
      head.rotation.z = headX * -.055 + sleepK * .06;
      head.position.y = 2.48 - sleepK * .07 + breathe * .012;

      /* blink scheduling: quick close, slower open */
      if (t > nextBlink && !sleeping) { blinkStart = t; nextBlink = t + 2.4 + Math.random() * 3.4; }
      const bt = (t - blinkStart) / .24;
      const blink = bt >= 0 && bt <= 1 ? Math.sin(bt * Math.PI) : 0;
      const lidK = Math.max(blink, sleepK);
      eyes.forEach((eye, i) => {
        eye.position.x = (i === 0 ? -.34 : .34) + clamp(eyeX, 1) * .055;
        eye.position.y = .08 - clamp(eyeY, 1) * .04;
        eye.scale.y = 1 - lidK * .88;
      });
      lids.forEach(lid => { lid.position.y = .24 - lidK * .2; lid.scale.y = .34 + lidK * .96; });

      /* ear twitches, one at a time */
      if (t > nextEar && !sleeping) { earStart = t; earSide = Math.random() < .5 ? 0 : 1; nextEar = t + 3 + Math.random() * 5; }
      const et = (t - earStart) / .42;
      const twitch = et >= 0 && et <= 1 ? Math.sin(et * Math.PI * 2) * (1 - et) * .16 : 0;
      ears[0].rotation.z = .16 + (earSide === 0 ? twitch : 0) + sleepK * .1;
      ears[1].rotation.z = -.16 - (earSide === 1 ? twitch : 0) - sleepK * .1;
      ears[0].rotation.x = ears[1].rotation.x = sleepK * .18;

      tailGroup.rotation.z = Math.sin(t * (sleeping ? .7 : 1.55)) * .045;
      tailGroup.rotation.x = Math.sin(t * 1.18 + .6) * .025;
      tailGroup.rotation.y = -.04 + Math.sin(t * 1.02) * .03;

      /* tap: right paw lifts and pats, head tilts */
      const sinceWave = performance.now() / 1000 - waveAt.current;
      const raise = sinceWave < .32 ? sinceWave / .32
        : sinceWave < 1.7 ? 1
        : sinceWave < 2.25 ? 1 - (sinceWave - 1.7) / .55 : 0;
      const waveK = raise * raise * (3 - 2 * raise);
      legR.rotation.z = waveK * .92;
      legR.rotation.x = -waveK * .5 + (waveK > .05 ? Math.sin(sinceWave * 8) * .14 * waveK : 0);
      legR.position.y = 1.02 + waveK * .34;
      legL.rotation.z = Math.sin(t * 1.55) * .015;
      head.rotation.z += waveK * Math.sin(sinceWave * 4.2) * .045;
      halo.rotation.z = t * .018;
      rim.position.set(-6 + headX * 2.4, 3 - headY * 1.6, 3);
      pulse *= Math.exp(-dt * 3.2);
      renderer.render(scene, camera);
      if (firstFrame) { firstFrame = false; setReady(true); }
    };
    const clock = new THREE.Clock();
    const draw = () => {
      if (!visible || document.hidden) { timer = window.setTimeout(draw, 280); clock.getDelta(); return; }
      raf = requestAnimationFrame(draw);
      const dt = Math.min(clock.getDelta(), .05);
      render(clock.elapsedTime, Math.max(dt, 1 / 240));
    };
    if (reduced) render(1.4, 1 / 60); else draw();

    return () => {
      cancelAnimationFrame(raf); clearTimeout(timer); io.disconnect(); ro.disconnect();
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("gs-pulse", onPulse);
      disposables.forEach(d => d.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <span className="rc-cat-canvas-wrap">
      {(!ready || failed) && (
        <svg className="rc-cat-poster" viewBox="0 0 200 200" aria-hidden>
          <circle cx="100" cy="96" r="78" fill="#211a13" stroke="#b34e28" strokeWidth="2" />
          <path d="M58 72 L48 30 L84 52 L116 52 L152 30 L142 72 a48 44 0 1 1 -84 0Z" fill="#3a2c20" />
          <path d="M62 62 L57 42 L76 54 Z M138 62 L143 42 L124 54 Z" fill="#c97a62" />
          <ellipse cx="100" cy="112" rx="30" ry="20" fill="#f2e3c6" />
          <circle cx="80" cy="88" r="8" fill="#d98a2b" /><circle cx="120" cy="88" r="8" fill="#d98a2b" />
          <circle cx="80" cy="88" r="3.5" fill="#140d08" /><circle cx="120" cy="88" r="3.5" fill="#140d08" />
          <path d="M94 106 h12 l-6 7 Z" fill="#c97a62" />
          <path d="M48 108 h28 M52 120 l24 -5 M152 108 h-28 M148 120 l-24 -5" stroke="#e6d2ac" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M62 166 q38 18 76 0 l-8 14 h-60 Z" fill="#b34e28" />
          <circle cx="100" cy="176" r="9" fill="#2f7d6d" />
        </svg>
      )}
      {!failed && <canvas ref={ref} className="rc-3d-canvas" aria-hidden />}
    </span>
  );
}
