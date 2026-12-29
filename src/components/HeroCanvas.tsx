"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Robo AI cat: an original product-like character built from
   primitives — graphite shell, cream face plate, dark visor with
   glowing eyes, chest core, segmented tail, orbit ticks and data
   chips. Head and eyes follow the cursor; it blinks, breathes,
   flicks its ears and waves when clicked. No logo, no mascot. */
export default function HeroCanvas({ wave }: { wave: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const waveRef = useRef(0);
  const waveAt = useRef(-10);
  useEffect(() => { if (wave !== waveRef.current) { waveRef.current = wave; waveAt.current = performance.now() / 1000; } }, [wave]);

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); }
    catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.25 : 1.6));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
    camera.position.set(0, .55, 8.6); camera.lookAt(0, .1, 0);

    const disposables: { dispose: () => void }[] = [];
    const std = (color: number, roughness = .38, metalness = .55) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      disposables.push(m); return m;
    };
    const glow = (color: number, intensity = 1.6) => {
      const m = new THREE.MeshStandardMaterial({ color: 0x1a140d, emissive: color, emissiveIntensity: intensity, roughness: .3, metalness: .1 });
      disposables.push(m); return m;
    };
    const graphite = std(0x2a2622, .34, .62);
    const graphiteSoft = std(0x3a342c, .46, .5);
    const cream = std(0xe9dcc0, .5, .18);
    const copper = std(0xc2542a, .36, .6);
    const dark = std(0x14100c, .22, .7);
    const amberGlow = glow(0xe8a33d, 2.1);
    const tealGlow = glow(0x4fae9b, 1.7);
    const rustGlow = glow(0xc2542a, 1.5);

    const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      disposables.push(geo);
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m;
    };

    const cat = new THREE.Group(); scene.add(cat);

    /* platform: machined disc the cat sits on */
    const base = mesh(new THREE.CylinderGeometry(1.95, 2.1, .16, 48), graphiteSoft, 0, -2.06, 0);
    cat.add(base);
    const baseRing = mesh(new THREE.TorusGeometry(1.98, .035, 10, 72), copper, 0, -1.98, 0);
    baseRing.rotation.x = Math.PI / 2; cat.add(baseRing);
    const baseGlow = mesh(new THREE.TorusGeometry(1.55, .02, 8, 64), tealGlow, 0, -1.97, 0);
    baseGlow.rotation.x = Math.PI / 2; cat.add(baseGlow);

    /* body: seated, tapered capsule with cream chest plate */
    const body = new THREE.Group(); body.position.y = -1.98; cat.add(body);
    const torso = mesh(new THREE.CapsuleGeometry(.92, .95, 8, 28), graphite, 0, 1.02, 0);
    torso.scale.set(1, 1, .86); body.add(torso);
    const chest = mesh(new THREE.SphereGeometry(.78, 28, 22), cream, 0, 1.02, .34);
    chest.scale.set(.82, 1.02, .62); body.add(chest);
    /* chest core: copper ring, teal heart */
    const coreRing = mesh(new THREE.TorusGeometry(.27, .055, 12, 40), copper, 0, 1.22, .78);
    body.add(coreRing);
    const core = mesh(new THREE.SphereGeometry(.19, 24, 18), tealGlow, 0, 1.22, .8);
    core.scale.z = .55; body.add(core);
    /* status dots under the core */
    [-.22, 0, .22].forEach((x, i) => {
      const d = mesh(new THREE.SphereGeometry(.045, 12, 10), i === 1 ? amberGlow : tealGlow, x, .78, .82);
      body.add(d);
    });
    /* collar */
    const collar = mesh(new THREE.TorusGeometry(.62, .09, 12, 44), copper, 0, 1.98, .06);
    collar.rotation.x = Math.PI / 2 - .18; body.add(collar);
    const tag = mesh(new THREE.CylinderGeometry(.13, .13, .04, 24), amberGlow, 0, 1.82, .66);
    tag.rotation.x = Math.PI / 2 - .25; body.add(tag);

    /* haunches + front legs + paws */
    [-1, 1].forEach(s => {
      const haunch = mesh(new THREE.SphereGeometry(.52, 24, 18), graphite, s * .88, .42, .18);
      haunch.scale.set(.8, 1, 1.15); body.add(haunch);
      const paw = mesh(new THREE.SphereGeometry(.3, 20, 16), graphiteSoft, s * .92, .14, .78);
      paw.scale.set(1, .55, 1.35); body.add(paw);
      [-.12, 0, .12].forEach(dx => {
        const toe = mesh(new THREE.BoxGeometry(.035, .03, .16), copper, s * .92 + dx, .3, 1.08);
        body.add(toe);
      });
      const leg = mesh(new THREE.CapsuleGeometry(.21, .62, 6, 18), graphite, s * .42, .52, .72);
      body.add(leg);
      const foot = mesh(new THREE.SphereGeometry(.26, 20, 16), cream, s * .42, .13, .92);
      foot.scale.set(1, .55, 1.3); body.add(foot);
    });

    /* arms: left rests, right waves on click */
    const armL = new THREE.Group(); armL.position.set(-.92, 1.55, .3); body.add(armL);
    const armLMesh = mesh(new THREE.CapsuleGeometry(.2, .66, 6, 18), graphite, -.12, -.42, .1);
    armL.add(armLMesh);
    const pawL = mesh(new THREE.SphereGeometry(.24, 18, 14), cream, -.16, -.92, .16);
    pawL.scale.set(1, .8, 1.1); armL.add(pawL);
    armL.rotation.z = .22;

    const armR = new THREE.Group(); armR.position.set(.92, 1.55, .3); body.add(armR);
    const armRMesh = mesh(new THREE.CapsuleGeometry(.2, .66, 6, 18), graphite, .12, -.42, .1);
    armR.add(armRMesh);
    const pawR = mesh(new THREE.SphereGeometry(.24, 18, 14), cream, .16, -.92, .16);
    pawR.scale.set(1, .8, 1.1); armR.add(pawR);
    [-.09, 0, .09].forEach(dx => {
      const toe = mesh(new THREE.BoxGeometry(.03, .14, .03), copper, .16 + dx, -1.06, .3);
      armR.add(toe);
    });
    armR.rotation.z = -.22;

    /* segmented tail curling around the base */
    const tailSegs: THREE.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const seg = mesh(new THREE.SphereGeometry(.19 - i * .011, 16, 12), i % 3 === 2 ? copper : graphite);
      body.add(seg); tailSegs.push(seg);
    }
    const tailTip = mesh(new THREE.SphereGeometry(.1, 14, 12), amberGlow);
    body.add(tailTip);

    /* head */
    const head = new THREE.Group(); head.position.set(0, 2.62, .05); body.add(head);
    const skull = mesh(new THREE.SphereGeometry(1.02, 36, 28), graphite, 0, 0, 0);
    skull.scale.set(1.04, .94, .92); head.add(skull);
    const face = mesh(new THREE.SphereGeometry(.9, 32, 24), cream, 0, -.08, .3);
    face.scale.set(.94, .84, .72); head.add(face);
    /* visor: dark glossy band the eyes live in */
    const visor = mesh(new THREE.SphereGeometry(.78, 32, 24), dark, 0, .1, .52);
    visor.scale.set(1.02, .52, .55); head.add(visor);
    const visorRim = mesh(new THREE.TorusGeometry(.72, .035, 10, 48), copper, 0, .1, .78);
    visorRim.scale.set(1.08, .58, 1); head.add(visorRim);
    /* eyes: rounded amber capsules, pupils track cursor */
    const eyes: THREE.Group[] = [];
    [-1, 1].forEach(s => {
      const eye = new THREE.Group(); eye.position.set(s * .34, .12, .92); head.add(eye);
      const iris = mesh(new THREE.CapsuleGeometry(.085, .12, 6, 16), amberGlow);
      eye.add(iris);
      const pupil = mesh(new THREE.CapsuleGeometry(.038, .07, 6, 12), dark, 0, 0, .07);
      eye.add(pupil);
      eyes.push(eye);
    });
    /* nose + mouth line */
    const nose = mesh(new THREE.ConeGeometry(.09, .1, 3), copper, 0, -.3, .94);
    nose.rotation.set(Math.PI / 2 + .5, 0, Math.PI); head.add(nose);
    const mouth = mesh(new THREE.TorusGeometry(.13, .022, 8, 24, Math.PI), graphiteSoft, 0, -.38, .9);
    mouth.rotation.z = Math.PI; head.add(mouth);
    /* whisker sensors */
    [-1, 1].forEach(s => {
      [-.06, .05].forEach((dy, i) => {
        const w = mesh(new THREE.CylinderGeometry(.012, .012, .62, 6), copper, s * .82, -.26 + dy, .72);
        w.rotation.z = Math.PI / 2 + s * (i ? -.16 : .1);
        w.rotation.y = -s * .35;
        head.add(w);
      });
      const cheek = mesh(new THREE.SphereGeometry(.05, 12, 10), tealGlow, s * .68, -.34, .72);
      head.add(cheek);
    });
    /* ears: machined cones, copper inners, light tips */
    const ears: THREE.Group[] = [];
    [-1, 1].forEach(s => {
      const ear = new THREE.Group(); ear.position.set(s * .62, .78, -.02); head.add(ear);
      const outer = mesh(new THREE.ConeGeometry(.34, .78, 4), graphite, 0, .3, 0);
      outer.scale.z = .55; outer.rotation.y = Math.PI / 4; ear.add(outer);
      const inner = mesh(new THREE.ConeGeometry(.2, .52, 4), copper, 0, .24, .1);
      inner.scale.z = .4; inner.rotation.y = Math.PI / 4; ear.add(inner);
      const tip = mesh(new THREE.SphereGeometry(.055, 12, 10), s < 0 ? tealGlow : amberGlow, 0, .72, 0);
      ear.add(tip);
      ear.rotation.z = -s * .18;
      ears.push(ear);
    });
    /* antenna between the ears */
    const antenna = new THREE.Group(); antenna.position.set(0, .92, -.1); head.add(antenna);
    antenna.add(mesh(new THREE.CylinderGeometry(.025, .035, .5, 8), copper, 0, .24, 0));
    const antennaLight = mesh(new THREE.SphereGeometry(.085, 16, 12), rustGlow, 0, .54, 0);
    antenna.add(antennaLight);

    /* orbit ring with ticks, tilted like a gyroscope */
    const orbit = new THREE.Group(); orbit.position.y = .35; cat.add(orbit);
    const ring = mesh(new THREE.TorusGeometry(2.55, .022, 8, 96), copper);
    orbit.add(ring);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const tick = mesh(new THREE.BoxGeometry(.035, i % 6 === 0 ? .22 : .11, .035),
        i % 6 === 0 ? amberGlow : graphiteSoft, Math.cos(a) * 2.55, Math.sin(a) * 2.55, 0);
      tick.rotation.z = a + Math.PI / 2;
      orbit.add(tick);
    }
    orbit.rotation.x = 1.18; orbit.rotation.y = -.25;

    /* data chips floating at the shoulders */
    const chips: THREE.Group[] = [];
    [[-2.15, 1.5, .4, tealGlow], [2.2, 1.95, .2, amberGlow], [2.05, -.6, .7, rustGlow]].forEach(([x, y, z, m], i) => {
      const chip = new THREE.Group(); chip.position.set(x as number, y as number, z as number);
      const plate = mesh(new THREE.BoxGeometry(.62, .4, .06), graphiteSoft);
      chip.add(plate);
      const edgeGeo = new THREE.EdgesGeometry(plate.geometry);
      const edgeMat = new THREE.LineBasicMaterial({ color: 0xe9dcc0, transparent: true, opacity: .5 });
      disposables.push(edgeGeo, edgeMat);
      chip.add(new THREE.LineSegments(edgeGeo, edgeMat));
      [-.16, 0, .16].forEach((dx, j) => {
        const dot = mesh(new THREE.SphereGeometry(.04, 10, 8), j === i % 3 ? (m as THREE.Material) : cream, dx, .08, .05);
        chip.add(dot);
      });
      const bar = mesh(new THREE.BoxGeometry(.4, .05, .02), m as THREE.Material, 0, -.1, .05);
      chip.add(bar);
      cat.add(chip); chips.push(chip);
    });

    /* faint dot field behind, like the blueprint underside */
    const dotPts: number[] = [];
    for (let x = -4.4; x <= 4.4; x += .8) for (let y = -2.6; y <= 3; y += .8) dotPts.push(x, y, -2.6);
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.Float32BufferAttribute(dotPts, 3));
    const dotMat = new THREE.PointsMaterial({ color: 0xe9dcc0, size: .03, transparent: true, opacity: .28 });
    disposables.push(dotGeo, dotMat);
    scene.add(new THREE.Points(dotGeo, dotMat));

    scene.add(new THREE.AmbientLight(0xf2e8d5, .75));
    const key = new THREE.DirectionalLight(0xfff1da, 2.4); key.position.set(5, 7, 6); scene.add(key);
    const rim = new THREE.PointLight(0x4fae9b, 16, 16); rim.position.set(-6, 3, 3); scene.add(rim);
    const fill = new THREE.PointLight(0xc2542a, 10, 15); fill.position.set(6, -1, 4); scene.add(fill);
    const coreLight = new THREE.PointLight(0x4fae9b, 3, 4); scene.add(coreLight);

    let px = 0, py = 0, tx = 0, ty = 0, visible = true, raf = 0, pulse = 0, timer = 0;
    const move = (e: PointerEvent) => {
      if (scrollY > innerHeight * .95) { tx = 0; ty = 0; return; }
      tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
    };
    addEventListener("pointermove", move, { passive: true });
    const onPulse = () => { pulse = 1; };
    addEventListener("gs-pulse", onPulse);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    const resize = () => {
      const w = cv.clientWidth || 320, h = cv.clientHeight || 320;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv);

    const render = (t: number) => {
      px += (tx - px) * .07; py += (ty - py) * .07;
      const sp = Math.min(1, scrollY / Math.max(1, innerHeight));
      /* breathing + idle sway; scatter sink on scroll */
      body.position.y = -1.98 + Math.sin(t * 1.5) * .035 - sp * .4;
      body.rotation.y = px * .16 + Math.sin(t * .4) * .04;
      cat.rotation.y = px * .22 + sp * .3;
      cat.position.y = Math.sin(t * .9) * .05;
      cat.scale.setScalar((innerWidth < 640 ? .86 : 1) * (1 + pulse * .03));
      /* head + eyes follow the cursor */
      head.rotation.y = px * .42;
      head.rotation.x = py * .26 + Math.sin(t * 1.5) * .02;
      head.rotation.z = px * -.06;
      eyes.forEach(eye => { eye.position.x += ((eye === eyes[0] ? -.34 : .34) + px * .07 - eye.position.x) * .2;
        eye.position.y += (.12 - py * .06 - eye.position.y) * .2; });
      /* blink: brief scaleY dip every ~3.4s */
      const blinkPhase = t % 3.4;
      const blink = blinkPhase > 3.22 ? Math.max(.08, Math.abs(blinkPhase - 3.31) / .09) : 1;
      eyes.forEach(eye => { eye.scale.y = blink; });
      /* ear flicks, alternating */
      ears[0].rotation.z = .18 + Math.max(0, Math.sin(t * .7)) ** 12 * .3;
      ears[1].rotation.z = -.18 - Math.max(0, Math.sin(t * .7 + 2.4)) ** 12 * .3;
      antenna.rotation.z = Math.sin(t * 1.8) * .12 + px * -.15;
      antennaLight.scale.setScalar(1 + Math.sin(t * 3.2) * .25 + pulse * .8);
      /* core heartbeat */
      const beat = 1 + Math.sin(t * 2.6) * .09 + pulse * .45;
      core.scale.set(beat, beat, .55 * beat);
      coreLight.position.set(0, -.75, 1.6);
      coreLight.intensity = 2.4 + Math.sin(t * 2.6) * .8 + pulse * 5;
      /* tail: segmented curl, tip swaying */
      tailSegs.forEach((seg, i) => {
        const a = .5 + i * .34 + Math.sin(t * 1.6 - i * .55) * .05;
        seg.position.set(Math.sin(a) * 1.28, .16 + Math.max(0, i - 5) * .16 + Math.sin(t * 2 - i * .6) * .03, Math.cos(a) * .95 + .35);
      });
      const tipA = .5 + 9 * .34 + Math.sin(t * 1.6 - 9 * .55) * .07;
      tailTip.position.set(Math.sin(tipA) * 1.28, .16 + 4 * .16 + Math.sin(t * 2.4) * .07, Math.cos(tipA) * .95 + .35);
      /* wave: right arm up and swinging for ~1.6s after a click */
      const sinceWave = performance.now() / 1000 - waveAt.current;
      const waveK = sinceWave < 1.7 ? Math.sin(Math.min(1, sinceWave / 1.7) * Math.PI) : 0;
      armR.rotation.z = -.22 - waveK * 2.25 + (waveK > 0 ? Math.sin(sinceWave * 11) * .38 * waveK : 0);
      armR.rotation.x = -waveK * .3;
      armL.rotation.z = .22 + Math.sin(t * 1.5) * .05;
      head.rotation.z += waveK * Math.sin(sinceWave * 5.5) * .08;
      /* orbit + chips drift */
      orbit.rotation.z = t * .16;
      orbit.rotation.x = 1.18 + Math.sin(t * .5) * .07 + py * .08;
      chips.forEach((chip, i) => {
        chip.position.y += Math.sin(t * 1.1 + i * 2.1) * .0016;
        chip.rotation.y = px * .3 + Math.sin(t * .6 + i) * .14;
        chip.rotation.x = py * .18;
      });
      rim.position.set(-6 + px * 3, 3 - py * 2, 3);
      pulse *= .94;
      renderer.render(scene, camera);
    };
    const clock = new THREE.Clock();
    const draw = () => {
      if (!visible || document.hidden) { timer = window.setTimeout(draw, 300); return; }
      raf = requestAnimationFrame(draw);
      render(clock.getElapsedTime());
    };
    if (reduced) render(1.4); else draw();

    return () => {
      cancelAnimationFrame(raf); clearTimeout(timer); io.disconnect(); ro.disconnect();
      removeEventListener("pointermove", move); removeEventListener("gs-pulse", onPulse);
      disposables.forEach(d => d.dispose());
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} className="rc-3d-canvas" aria-hidden />;
}
