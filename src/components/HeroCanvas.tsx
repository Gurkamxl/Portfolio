"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Robo AI cat, adult product build: elongated seated feline in 3/4,
   small angular head on a long neck, narrow slit-LED visor (no big
   round eyes, no muzzle), slender articulated front legs, panel
   seams and fasteners, copper/teal machine lights, thin whisker
   sensors, and a continuous tapered segmented tail. The halo is a
   flat backplate pinned behind the unit — it can never cross the
   face or chest. Head tracking is clamped; it blinks, breathes,
   flicks an ear and raises a paw to wave when clicked. */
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
    const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
    camera.position.set(.55, .3, 9.6); camera.lookAt(0, -.1, 0);

    const disposables: { dispose: () => void }[] = [];
    const std = (color: number, roughness = .38, metalness = .6) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      disposables.push(m); return m;
    };
    const glow = (color: number, intensity = 1.6) => {
      const m = new THREE.MeshStandardMaterial({ color: 0x1a140d, emissive: color, emissiveIntensity: intensity, roughness: .3, metalness: .1 });
      disposables.push(m); return m;
    };
    const graphite = std(0x2b2723, .3, .7);
    const graphiteSoft = std(0x3d372f, .44, .55);
    const shellLight = std(0xcfc0a2, .4, .4);
    const copper = std(0xb34e28, .32, .68);
    const dark = std(0x100d0a, .16, .78);
    const seam = std(0x171310, .5, .4);
    const amberGlow = glow(0xe8a33d, 2.4);
    const tealGlow = glow(0x4fae9b, 1.9);
    const rustGlow = glow(0xc2542a, 1.7);

    const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      disposables.push(geo);
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m;
    };
    const extrude = (s: THREE.Shape, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, bevel = .035) => {
      const geo = new THREE.ExtrudeGeometry(s, { depth: Math.max(.02, d - bevel * 2), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 });
      geo.translate(0, 0, -d / 2 + bevel);
      return mesh(geo, mat, x, y, z);
    };
    /* rounded-rectangle shell, extruded with a machined bevel */
    const shell = (w: number, h: number, d: number, r: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      const s = new THREE.Shape(), hw = w / 2, hh = h / 2;
      s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
      s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
      s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
      s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
      return extrude(s, d, mat, x, y, z, .04);
    };
    /* tapered shell: wide base, narrow top (torso, haunches) */
    const trapezoid = (wBot: number, wTop: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      const s = new THREE.Shape();
      s.moveTo(-wBot / 2, -h / 2); s.lineTo(wBot / 2, -h / 2); s.lineTo(wTop / 2, h / 2); s.lineTo(-wTop / 2, h / 2); s.closePath();
      return extrude(s, d, mat, x, y, z, .05);
    };
    /* angular feline skull: broad brow, narrow jaw, flat facets */
    const skullPlate = (mat: THREE.Material) => {
      const s = new THREE.Shape();
      s.moveTo(-.3, .34); s.lineTo(.3, .34); s.lineTo(.47, .12); s.lineTo(.4, -.16);
      s.lineTo(.17, -.38); s.lineTo(-.17, -.38); s.lineTo(-.4, -.16); s.lineTo(-.47, .12); s.closePath();
      return extrude(s, .66, mat, 0, 0, 0, .045);
    };
    /* tall narrow ear plate */
    const earPlate = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      const s = new THREE.Shape();
      s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w * .06, h); s.closePath();
      return extrude(s, d, mat, x, y, z, .02);
    };
    const screw = (parent: THREE.Group, x: number, y: number, z: number) => {
      const s = mesh(new THREE.CylinderGeometry(.028, .028, .025, 12), copper, x, y, z);
      s.rotation.x = Math.PI / 2; parent.add(s);
      parent.add(mesh(new THREE.BoxGeometry(.036, .008, .01), seam, x, y, z + .014));
    };
    const seamLine = (parent: THREE.Group, w: number, h: number, x: number, y: number, z: number) => {
      parent.add(mesh(new THREE.BoxGeometry(w, h, .014), seam, x, y, z));
    };
    /* limb segment between two points */
    const limb = (parent: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => {
      const dir = b.clone().sub(a), len = dir.length();
      const m = mesh(new THREE.CapsuleGeometry(r, Math.max(.01, len - r * 1.2), 6, 14), mat);
      m.position.copy(a).add(b).multiplyScalar(.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      parent.add(m); return m;
    };
    const joint = (parent: THREE.Group, p: THREE.Vector3, r: number, mat: THREE.Material) => {
      const j = mesh(new THREE.SphereGeometry(r, 18, 14), mat, p.x, p.y, p.z);
      parent.add(j); return j;
    };

    const cat = new THREE.Group(); scene.add(cat);

    /* ---- backplate halo: flat, pinned behind, depth-occluded ---- */
    const halo = new THREE.Group(); halo.position.set(0, .18, -1.35); cat.add(halo);
    const haloDisc = mesh(new THREE.CylinderGeometry(2.02, 2.02, .04, 72), std(0x211a14, .55, .35), 0, 0, -.06);
    haloDisc.rotation.x = Math.PI / 2; halo.add(haloDisc);
    const haloRing = mesh(new THREE.TorusGeometry(2.02, .022, 8, 96), copper);
    halo.add(haloRing);
    const haloRing2 = mesh(new THREE.TorusGeometry(1.78, .012, 8, 96), graphiteSoft, 0, 0, .01);
    halo.add(haloRing2);
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const tick = mesh(new THREE.BoxGeometry(.026, i % 8 === 0 ? .17 : .09, .026),
        i % 8 === 0 ? amberGlow : graphiteSoft, Math.cos(a) * 1.9, Math.sin(a) * 1.9, .02);
      tick.rotation.z = a + Math.PI / 2;
      halo.add(tick);
    }
    /* crosshair marks on the plate, engineering-drawing feel */
    [[-1.55, 1.05], [1.55, 1.05], [-1.55, -1.25], [1.55, -1.25]].forEach(([x, y]) => {
      halo.add(mesh(new THREE.BoxGeometry(.22, .02, .02), copper, x, y, .02));
      halo.add(mesh(new THREE.BoxGeometry(.02, .22, .02), copper, x, y, .02));
    });

    /* ---- platform: machined disc, fully inside the frame ---- */
    const base = mesh(new THREE.CylinderGeometry(1.72, 1.86, .15, 56), graphiteSoft, 0, -1.98, 0);
    cat.add(base);
    const baseRing = mesh(new THREE.TorusGeometry(1.74, .03, 10, 80), copper, 0, -1.91, 0);
    baseRing.rotation.x = Math.PI / 2; cat.add(baseRing);
    const baseGlow = mesh(new THREE.TorusGeometry(1.34, .016, 8, 72), tealGlow, 0, -1.9, 0);
    baseGlow.rotation.x = Math.PI / 2; cat.add(baseGlow);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const tick = mesh(new THREE.BoxGeometry(.028, .02, i % 9 === 0 ? .15 : .075),
        i % 9 === 0 ? amberGlow : graphite, Math.cos(a) * 1.56, -1.9, Math.sin(a) * 1.56);
      tick.rotation.y = -a; cat.add(tick);
    }
    const plate = shell(.66, .15, .05, .04, graphite, 0, -1.97, 1.8);
    plate.rotation.x = -.12; cat.add(plate);
    cat.add(mesh(new THREE.BoxGeometry(.46, .032, .02), amberGlow, 0, -1.97, 1.84));

    /* ---- body: elongated seated torso, 3/4 turn ---- */
    const body = new THREE.Group(); body.position.y = -1.9; cat.add(body);
    const torso = trapezoid(1.28, .88, 2.1, .82, graphite, 0, 1.16, -.05);
    body.add(torso);
    /* flank shell panels following the taper */
    [-1, 1].forEach(s => {
      const side = shell(.13, 1.5, .62, .05, graphiteSoft, s * .56, 1.12, -.02);
      side.rotation.z = s * .09; body.add(side);
      seamLine(body, .016, 1.3, s * .5, 1.14, .38);
      const rib = mesh(new THREE.TorusGeometry(.34, .022, 8, 28, Math.PI * .8), copper, s * .58, 1.52, .1);
      rib.rotation.set(0, s * Math.PI / 2, s * .5); body.add(rib);
    });
    /* chest plate: narrow brushed panel, seams, fasteners, core */
    const chest = shell(.68, 1.42, .12, .08, shellLight, 0, 1.24, .36);
    body.add(chest);
    seamLine(body, .56, .016, 0, 1.78, .43);
    seamLine(body, .016, .62, 0, 1.44, .43);
    seamLine(body, .56, .016, 0, .78, .43);
    [[-.27, 1.86], [.27, 1.86], [-.27, .66], [.27, .66]].forEach(([x, y]) => screw(body, x, y, .43));
    const coreRing = mesh(new THREE.TorusGeometry(.16, .038, 12, 40), copper, 0, 1.46, .44);
    body.add(coreRing);
    const core = mesh(new THREE.CylinderGeometry(.11, .11, .05, 28), tealGlow, 0, 1.46, .44);
    core.rotation.x = Math.PI / 2; body.add(core);
    [-.2, -.1, 0, .1, .2].forEach((x, i) => {
      body.add(mesh(new THREE.BoxGeometry(.055, .024, .018), i === 2 ? amberGlow : tealGlow, x, 1.08, .44));
    });
    [-.16, -.055, .055, .16].forEach(x => seamLine(body, .07, .026, x, .42, .4));
    /* long neck: stacked actuator rings up to the small head */
    const neck = mesh(new THREE.CylinderGeometry(.17, .23, .52, 20), graphiteSoft, 0, 2.38, .02);
    body.add(neck);
    [2.2, 2.36, 2.52].forEach((y, i) => {
      const r = mesh(new THREE.TorusGeometry(.21 - i * .015, .032, 10, 32), i === 1 ? copper : graphite, 0, y, .02);
      r.rotation.x = Math.PI / 2; body.add(r);
    });
    const collar = mesh(new THREE.TorusGeometry(.3, .045, 10, 36), copper, 0, 2.14, .02);
    collar.rotation.x = Math.PI / 2; body.add(collar);
    const tag = mesh(new THREE.CylinderGeometry(.075, .075, .03, 6), amberGlow, 0, 1.98, .42);
    tag.rotation.x = Math.PI / 2; body.add(tag);

    /* ---- hind legs: long haunches folded at the sides, flat paws ---- */
    [-1, 1].forEach(s => {
      const haunch = trapezoid(.34, .5, 1.05, .68, graphite, s * .66, .56, .02);
      haunch.rotation.z = s * -.16; haunch.rotation.y = s * -.1; body.add(haunch);
      seamLine(body, .016, .72, s * .66, .58, .38);
      joint(body, new THREE.Vector3(s * .6, .98, .3), .11, copper);
      const hindPaw = shell(.26, .13, .58, .06, graphiteSoft, s * .82, .08, .48);
      hindPaw.rotation.y = s * -.22; body.add(hindPaw);
      [-.07, .07].forEach(dx => seamLine(body, .02, .018, s * .82 + dx, .15, .72));
    });

    /* ---- front legs: slender, articulated, standing columns ---- */
    const makeLeg = (s: number) => {
      const leg = new THREE.Group(); leg.position.set(s * .4, 1.92, .34); body.add(leg);
      const shoulder = mesh(new THREE.CylinderGeometry(.15, .15, .14, 22), graphiteSoft);
      shoulder.rotation.z = Math.PI / 2; leg.add(shoulder);
      const cap = mesh(new THREE.CylinderGeometry(.08, .08, .16, 18), copper, s * .02, 0, 0);
      cap.rotation.z = Math.PI / 2; leg.add(cap);
      limb(leg, new THREE.Vector3(0, -.04, 0), new THREE.Vector3(s * .05, -.78, .1), .088, graphite);
      joint(leg, new THREE.Vector3(s * .05, -.8, .1), .095, copper);
      const elbowRing = mesh(new THREE.TorusGeometry(.1, .026, 8, 22), graphiteSoft, s * .05, -.8, .1);
      elbowRing.rotation.x = Math.PI / 2; leg.add(elbowRing);
      limb(leg, new THREE.Vector3(s * .05, -.84, .1), new THREE.Vector3(s * .03, -1.62, .16), .072, graphiteSoft);
      seamLine(leg, .014, .5, s * .04, -1.24, .24);
      joint(leg, new THREE.Vector3(s * .03, -1.66, .16), .075, copper);
      const paw = shell(.24, .13, .46, .055, shellLight, s * .03, -1.8, .3);
      leg.add(paw);
      [-.06, .06].forEach(dx => seamLine(leg, .02, .1, s * .03 + dx, -1.8, .54));
      return leg;
    };
    const legL = makeLeg(-1); legL.rotation.z = -.05;
    const legR = makeLeg(1); legR.rotation.z = .05;

    /* ---- tail: continuous tapered segmented curve, visibly attached ---- */
    const tail = new THREE.Group(); body.add(tail);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(.42, .34, -.34),
      new THREE.Vector3(.92, .2, -.3),
      new THREE.Vector3(1.34, .16, .02),
      new THREE.Vector3(1.58, .38, .34),
      new THREE.Vector3(1.56, .82, .46),
      new THREE.Vector3(1.36, 1.22, .42),
      new THREE.Vector3(1.12, 1.44, .3),
    ]);
    /* solid core tube guarantees one unbroken tail, never loose balls */
    const tailCore = mesh(new THREE.TubeGeometry(tailCurve, 64, .052, 10, false), graphiteSoft);
    tail.add(tailCore);
    joint(tail, new THREE.Vector3(.42, .34, -.34), .13, copper); /* root socket on the body */
    const tailSegs: THREE.Mesh[] = [];
    const SEG = 26;
    for (let i = 0; i < SEG; i++) {
      const u = i / (SEG - 1);
      const r = .105 - u * .062; /* taper .105 -> .043 */
      const seg = mesh(new THREE.SphereGeometry(r, 16, 12), i % 4 === 3 ? copper : graphite);
      seg.scale.set(1, .92, 1);
      tail.add(seg); tailSegs.push(seg);
    }
    const tailTip = mesh(new THREE.SphereGeometry(.062, 14, 12), amberGlow);
    tail.add(tailTip);

    /* ---- head: small, angular, narrow slit visor ---- */
    const head = new THREE.Group(); head.position.set(0, 2.92, .06); body.add(head);
    head.add(skullPlate(graphite));
    /* brow plate + service seam + fasteners */
    const brow = shell(.72, .1, .5, .04, graphiteSoft, 0, .36, -.02);
    head.add(brow);
    seamLine(head, .68, .015, 0, .24, .35);
    [[-.34, .28], [.34, .28]].forEach(([x, y]) => screw(head, x, y, .34));
    /* cheek actuators */
    [-1, 1].forEach(s => {
      const cheek = shell(.11, .4, .46, .04, graphiteSoft, s * .42, -.08, .02);
      cheek.rotation.z = s * .1; head.add(cheek);
      const disc = mesh(new THREE.CylinderGeometry(.07, .07, .05, 18), copper, s * .46, -.02, .12);
      disc.rotation.z = Math.PI / 2; head.add(disc);
      const cheekLight = mesh(new THREE.SphereGeometry(.026, 10, 8), tealGlow, s * .34, -.3, .3);
      head.add(cheekLight);
    });
    /* visor: slim copper frame, dark glass, narrow slit LED eyes */
    const visorFrame = shell(.8, .24, .08, .09, copper, 0, .06, .32);
    head.add(visorFrame);
    const visor = shell(.74, .18, .09, .07, dark, 0, .06, .34);
    head.add(visor);
    const eyes: THREE.Group[] = [];
    [-1, 1].forEach(s => {
      const eye = new THREE.Group(); eye.position.set(s * .19, .06, .4); head.add(eye);
      /* one angled slit per eye — adult, predatory, mechanical */
      const slit = shell(.24, .038, .03, .018, amberGlow, 0, 0, 0);
      slit.rotation.z = s * -.14;
      eye.add(slit);
      const under = shell(.15, .02, .025, .01, tealGlow, s * .02, -.055, 0);
      under.rotation.z = s * -.14;
      eye.add(under);
      eyes.push(eye);
    });
    /* sensor vents under the visor — no nose, no mouth */
    [-.18, -.09, 0, .09, .18].forEach(x => seamLine(head, .05, .022, x, -.24, .34));
    const chin = shell(.4, .09, .07, .04, graphiteSoft, 0, -.38, .26);
    head.add(chin);
    head.add(mesh(new THREE.BoxGeometry(.14, .024, .018), tealGlow, 0, -.38, .31));
    /* whisker sensors: long thin rods, lit tips */
    [-1, 1].forEach(s => {
      [-.04, .05].forEach((dy, i) => {
        const w = mesh(new THREE.CylinderGeometry(.008, .008, .62, 6), copper, s * .66, -.18 + dy, .26);
        w.rotation.z = Math.PI / 2 + s * (i ? -.12 : .07);
        w.rotation.y = -s * .28;
        head.add(w);
        const tip = mesh(new THREE.SphereGeometry(.024, 10, 8), i ? amberGlow : tealGlow,
          s * .95, -.18 + dy + (i ? .07 : -.04), .18);
        head.add(tip);
      });
    });
    /* ears: tall, narrow, angular plates */
    const ears: THREE.Group[] = [];
    [-1, 1].forEach(s => {
      const ear = new THREE.Group(); ear.position.set(s * .3, .36, -.05); head.add(ear);
      ear.add(earPlate(.3, .66, .11, graphite));
      ear.add(earPlate(.17, .48, .04, copper, s * .015, .07, .07));
      const tip = mesh(new THREE.SphereGeometry(.034, 12, 10), s < 0 ? tealGlow : amberGlow, .02, .68, 0);
      ear.add(tip);
      ear.rotation.z = -s * .12;
      ears.push(ear);
    });
    /* slim antenna behind the brow */
    const antenna = new THREE.Group(); antenna.position.set(0, .42, -.2); head.add(antenna);
    antenna.add(mesh(new THREE.CylinderGeometry(.013, .02, .4, 8), copper, 0, .18, 0));
    const antennaLight = mesh(new THREE.SphereGeometry(.05, 16, 12), rustGlow, 0, .42, 0);
    antenna.add(antennaLight);

    /* faint dot field behind, like the blueprint underside */
    const dotPts: number[] = [];
    for (let x = -4.4; x <= 4.4; x += .8) for (let y = -2.6; y <= 3; y += .8) dotPts.push(x, y, -3.1);
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.Float32BufferAttribute(dotPts, 3));
    const dotMat = new THREE.PointsMaterial({ color: 0xe9dcc0, size: .03, transparent: true, opacity: .22 });
    disposables.push(dotGeo, dotMat);
    scene.add(new THREE.Points(dotGeo, dotMat));

    scene.add(new THREE.AmbientLight(0xf2e8d5, .8));
    const key = new THREE.DirectionalLight(0xfff1da, 2.6); key.position.set(5, 7, 6); scene.add(key);
    const rim = new THREE.PointLight(0x4fae9b, 15, 16); rim.position.set(-6, 3, 3); scene.add(rim);
    const fill = new THREE.PointLight(0xc2542a, 9, 15); fill.position.set(6, -1, 4); scene.add(fill);
    const coreLight = new THREE.PointLight(0x4fae9b, 3, 4); scene.add(coreLight);

    let px = 0, py = 0, tx = 0, ty = 0, visible = true, raf = 0, pulse = 0, timer = 0;
    const clamp = (v: number, a: number) => Math.max(-a, Math.min(a, v));
    const move = (e: PointerEvent) => {
      if (scrollY > innerHeight * .95) { tx = 0; ty = 0; return; }
      tx = clamp((e.clientX / innerWidth - .5) * 2, 1);
      ty = clamp((e.clientY / innerHeight - .5) * 2, 1);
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
      /* breathing + idle sway; scatter sink on scroll. Base 3/4 turn. */
      body.position.y = -1.9 + Math.sin(t * 1.5) * .025 - sp * .4;
      body.rotation.y = -.16 + px * .06 + Math.sin(t * .4) * .02;
      cat.rotation.y = px * .08 + sp * .3;
      cat.position.y = .12 + Math.sin(t * .9) * .035;
      cat.scale.setScalar((innerWidth < 640 ? .92 : 1.0) * (1 + pulse * .025));
      /* head + slit eyes follow the cursor, clamped mechanical */
      head.rotation.y = .1 + clamp(px, 1) * .2;
      head.rotation.x = clamp(py, 1) * .11 + Math.sin(t * 1.5) * .013;
      head.rotation.z = px * -.03;
      eyes.forEach((eye, i) => {
        eye.position.x = (i === 0 ? -.19 : .19) + clamp(px, 1) * .028;
        eye.position.y = .06 - clamp(py, 1) * .02;
      });
      /* blink: slit collapses briefly every ~3.4s */
      const blinkPhase = t % 3.4;
      const blink = blinkPhase > 3.22 ? Math.max(.08, Math.abs(blinkPhase - 3.31) / .09) : 1;
      eyes.forEach(eye => { eye.scale.y = blink; });
      /* ear flicks, alternating, small */
      ears[0].rotation.z = .12 + Math.max(0, Math.sin(t * .7)) ** 12 * .16;
      ears[1].rotation.z = -.12 - Math.max(0, Math.sin(t * .7 + 2.4)) ** 12 * .16;
      antenna.rotation.z = Math.sin(t * 1.8) * .08 + px * -.09;
      antennaLight.scale.setScalar(1 + Math.sin(t * 3.2) * .22 + pulse * .8);
      /* core heartbeat */
      const beat = 1 + Math.sin(t * 2.6) * .07 + pulse * .4;
      core.scale.set(beat, beat, 1);
      coreLight.position.set(0, -.45, 1.5);
      coreLight.intensity = 2.4 + Math.sin(t * 2.6) * .8 + pulse * 5;
      /* tail: segments ride the solid core, sway grows toward the tip */
      tailSegs.forEach((seg, i) => {
        const u = i / (tailSegs.length - 1);
        const p = tailCurve.getPoint(u);
        seg.position.set(
          p.x + Math.sin(t * 1.7 - i * .32) * .03 * u,
          p.y + Math.sin(t * 2.1 - i * .36) * .026 * u,
          p.z);
      });
      const tipP = tailCurve.getPoint(1);
      tailTip.position.set(tipP.x + Math.sin(t * 2.2) * .05, tipP.y + .05 + Math.sin(t * 2.6) * .04, tipP.z);
      tail.rotation.y = Math.sin(t * .9) * .03;
      /* halo backplate: slow tick rotation, always flat behind */
      halo.rotation.z = t * .05;
      /* wave: right front leg raised high, held and swinging ~2.6s */
      const sinceWave = performance.now() / 1000 - waveAt.current;
      const raise = sinceWave < .35 ? sinceWave / .35
        : sinceWave < 2.05 ? 1
        : sinceWave < 2.6 ? 1 - (sinceWave - 2.05) / .55 : 0;
      const waveK = raise * raise * (3 - 2 * raise);
      legR.rotation.z = .05 + waveK * 2.15 + (waveK > .05 ? Math.sin(sinceWave * 9) * .28 * waveK : 0);
      legR.rotation.x = -waveK * .16;
      legL.rotation.z = -.05 + Math.sin(t * 1.5) * .03;
      head.rotation.z += waveK * Math.sin(sinceWave * 4.5) * .045;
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
