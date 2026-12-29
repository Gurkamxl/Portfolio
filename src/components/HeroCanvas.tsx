"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Cute robo AI cat, polished product build: round machined shells,
   big glowing oval eyes, tiny nose and mouth, cheek lights, whisker
   sensors, paw pads and one smooth tapered tail tube. The halo is a
   flat backplate pinned behind the unit — it can never cross the
   face or chest. Head and eyes track the cursor readably; it blinks,
   breathes, flicks an ear and raises a paw to wave when clicked. */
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
    const camera = new THREE.PerspectiveCamera(31, 1, .1, 100);
    camera.position.set(0, .35, 9.4); camera.lookAt(0, -.05, 0);

    const disposables: { dispose: () => void }[] = [];
    const std = (color: number, roughness = .38, metalness = .6) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      disposables.push(m); return m;
    };
    const glow = (color: number, intensity = 1.6) => {
      const m = new THREE.MeshStandardMaterial({ color: 0x1a140d, emissive: color, emissiveIntensity: intensity, roughness: .3, metalness: .1 });
      disposables.push(m); return m;
    };
    const graphite = std(0x2b2723, .32, .68);
    const graphiteSoft = std(0x3d372f, .44, .55);
    const shellLight = std(0xcfc0a2, .42, .38);
    const copper = std(0xb34e28, .34, .65);
    const dark = std(0x100d0a, .18, .75);
    const seam = std(0x171310, .5, .4);
    const amberGlow = glow(0xe8a33d, 2.2);
    const tealGlow = glow(0x4fae9b, 1.8);
    const rustGlow = glow(0xc2542a, 1.6);
    const blush = glow(0xd97b5a, .85);
    const eyeShine = glow(0xfff6e0, 2.6);

    const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      disposables.push(geo);
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m;
    };
    /* rounded-rectangle shell, extruded with a machined bevel */
    const shell = (w: number, h: number, d: number, r: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      const s = new THREE.Shape(), hw = w / 2, hh = h / 2;
      s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
      s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
      s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
      s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
      const geo = new THREE.ExtrudeGeometry(s, { depth: Math.max(.02, d - .08), bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 2, curveSegments: 6 });
      geo.translate(0, 0, -d / 2 + .04);
      return mesh(geo, mat, x, y, z);
    };
    /* triangular ear plate */
    const earPlate = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
      const s = new THREE.Shape();
      s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w * .08, h); s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 1 });
      geo.translate(0, 0, -d / 2);
      return mesh(geo, mat, x, y, z);
    };
    const screw = (parent: THREE.Group, x: number, y: number, z: number) => {
      const s = mesh(new THREE.CylinderGeometry(.035, .035, .03, 12), copper, x, y, z);
      s.rotation.x = Math.PI / 2; parent.add(s);
      const slot = mesh(new THREE.BoxGeometry(.045, .01, .012), seam, x, y, z + .016);
      parent.add(slot);
    };
    const seamLine = (parent: THREE.Group, w: number, h: number, x: number, y: number, z: number) => {
      parent.add(mesh(new THREE.BoxGeometry(w, h, .015), seam, x, y, z));
    };

    /* smooth tapered tube along a curve: one continuous surface,
       radius easing from root to tip, no beads or bands */
    const taperedTube = (curve: THREE.CatmullRomCurve3, r0: number, r1: number, mat: THREE.Material) => {
      const segs = 72, radial = 16;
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

    /* platform: machined disc, fully inside the frame */
    const base = mesh(new THREE.CylinderGeometry(1.82, 1.96, .15, 56), graphiteSoft, 0, -1.98, 0);
    cat.add(base);
    const baseRing = mesh(new THREE.TorusGeometry(1.84, .032, 10, 80), copper, 0, -1.91, 0);
    baseRing.rotation.x = Math.PI / 2; cat.add(baseRing);
    const baseGlow = mesh(new THREE.TorusGeometry(1.42, .018, 8, 72), tealGlow, 0, -1.9, 0);
    baseGlow.rotation.x = Math.PI / 2; cat.add(baseGlow);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const tick = mesh(new THREE.BoxGeometry(.03, .02, i % 9 === 0 ? .16 : .08),
        i % 9 === 0 ? amberGlow : graphite, Math.cos(a) * 1.66, -1.9, Math.sin(a) * 1.66);
      tick.rotation.y = -a; cat.add(tick);
    }
    const plate = shell(.72, .16, .05, .04, graphite, 0, -1.97, 1.9);
    plate.rotation.x = -.12; cat.add(plate);
    const plateLight = mesh(new THREE.BoxGeometry(.5, .035, .02), amberGlow, 0, -1.97, 1.94);
    cat.add(plateLight);

    /* body: tapered shell torso, larger than the head */
    const body = new THREE.Group(); body.position.y = -1.9; cat.add(body);
    const torso = shell(1.74, 1.78, .98, .44, graphite, 0, 1.02, 0);
    body.add(torso);
    const belly = mesh(new THREE.SphereGeometry(.78, 28, 22), graphite, 0, .62, .18);
    belly.scale.set(1.08, .82, .72); body.add(belly);
    /* side shell panels */
    [-1, 1].forEach(s => {
      const side = shell(.16, 1.15, .78, .06, graphiteSoft, s * .8, 1.0, 0);
      side.rotation.z = s * .1; body.add(side);
      seamLine(body, .02, .95, s * .72, 1.02, .5);
    });
    /* chest plate: brushed light panel, seams, fasteners, core */
    const chest = shell(1.06, 1.24, .14, .3, shellLight, 0, 1.06, .47);
    body.add(chest);
    seamLine(body, .92, .018, 0, 1.44, .55);
    seamLine(body, .018, .5, 0, 1.18, .55);
    seamLine(body, .92, .018, 0, .68, .55);
    [[-.44, 1.56], [.44, 1.56], [-.44, .56], [.44, .56]].forEach(([x, y]) => screw(body, x, y, .55));
    const coreRing = mesh(new THREE.TorusGeometry(.21, .045, 12, 40), copper, 0, 1.18, .56);
    body.add(coreRing);
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -.15);
    heartShape.bezierCurveTo(-.2, .02, -.16, .18, -.07, .18);
    heartShape.bezierCurveTo(-.02, .18, 0, .12, 0, .08);
    heartShape.bezierCurveTo(0, .12, .02, .18, .07, .18);
    heartShape.bezierCurveTo(.16, .18, .2, .02, 0, -.15);
    const heartGeo = new THREE.ExtrudeGeometry(heartShape,
      { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2, curveSegments: 16 });
    const core = mesh(heartGeo, tealGlow, 0, 1.18, .54);
    body.add(core);
    [-.3, -.15, 0, .15, .3].forEach((x, i) => {
      body.add(mesh(new THREE.BoxGeometry(.07, .028, .02), i === 2 ? amberGlow : tealGlow, x, .84, .56));
    });
    /* lower vents */
    [-.24, -.08, .08, .24].forEach(x => seamLine(body, .09, .03, x, .34, .52));
    /* collar: segmented neck ring */
    const neck = mesh(new THREE.CylinderGeometry(.34, .4, .3, 24), graphiteSoft, 0, 1.98, 0);
    body.add(neck);
    const collar = mesh(new THREE.TorusGeometry(.46, .055, 10, 40), copper, 0, 1.9, 0);
    collar.rotation.x = Math.PI / 2; body.add(collar);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      body.add(mesh(new THREE.BoxGeometry(.07, .1, .05), graphite, Math.cos(a) * .47, 1.9, Math.sin(a) * .47));
    }
    const tag = mesh(new THREE.CylinderGeometry(.1, .1, .035, 6), amberGlow, 0, 1.72, .55);
    tag.rotation.x = Math.PI / 2; body.add(tag);

    /* seated legs: haunch shells, short shins, flat paws */
    [-1, 1].forEach(s => {
      const haunch = shell(.52, .78, .86, .16, graphite, s * .82, .42, .12);
      haunch.rotation.z = s * -.14; haunch.rotation.y = s * -.12; body.add(haunch);
      seamLine(body, .02, .5, s * .82, .46, .56);
      const knee = mesh(new THREE.CylinderGeometry(.15, .15, .12, 20), copper, s * .58, .52, .52);
      knee.rotation.z = Math.PI / 2; body.add(knee);
      const shin = mesh(new THREE.CapsuleGeometry(.145, .3, 6, 16), graphiteSoft, s * .46, .3, .6);
      shin.rotation.x = .18; body.add(shin);
      const paw = shell(.42, .18, .58, .09, graphiteSoft, s * .46, .1, .82);
      body.add(paw);
      const pad = mesh(new THREE.SphereGeometry(.11, 16, 12), blush, s * .46, .12, 1.1);
      pad.scale.set(1.15, .72, .32); body.add(pad);
      [-.12, 0, .12].forEach(dx => {
        const bean = mesh(new THREE.SphereGeometry(.042, 12, 10), blush, s * .46 + dx, .2, 1.09);
        bean.scale.set(1, .8, .4); body.add(bean);
      });
      const sidePaw = shell(.34, .15, .48, .06, graphiteSoft, s * .98, .09, .62);
      sidePaw.rotation.y = s * -.35; body.add(sidePaw);
    });

    /* arms: shoulder disc, upper arm, elbow ring, forearm, paw block */
    const makeArm = (s: number) => {
      const arm = new THREE.Group(); arm.position.set(s * .84, 1.58, .18); body.add(arm);
      const shoulder = mesh(new THREE.CylinderGeometry(.24, .24, .18, 24), graphiteSoft, 0, 0, 0);
      shoulder.rotation.z = Math.PI / 2; arm.add(shoulder);
      const shoulderCap = mesh(new THREE.CylinderGeometry(.13, .13, .2, 20), copper, s * .03, 0, 0);
      shoulderCap.rotation.z = Math.PI / 2; arm.add(shoulderCap);
      const upper = mesh(new THREE.CapsuleGeometry(.155, .34, 6, 16), graphite, s * .06, -.3, .04);
      arm.add(upper);
      const elbow = mesh(new THREE.TorusGeometry(.15, .04, 10, 24), copper, s * .08, -.56, .06);
      elbow.rotation.x = Math.PI / 2; arm.add(elbow);
      const fore = mesh(new THREE.CapsuleGeometry(.13, .3, 6, 16), graphiteSoft, s * .1, -.8, .1);
      arm.add(fore);
      seamLine(arm, .02, .3, s * .1, -.8, .24);
      const paw = shell(.36, .24, .42, .11, shellLight, s * .12, -1.08, .16);
      arm.add(paw);
      const palmPad = mesh(new THREE.SphereGeometry(.085, 16, 12), blush, s * .12, -1.12, .38);
      palmPad.scale.set(1.15, .85, .35); arm.add(palmPad);
      [-.1, 0, .1].forEach(dx => {
        const bean = mesh(new THREE.SphereGeometry(.034, 12, 10), blush, s * .12 + dx, -.98, .38);
        bean.scale.set(1, .85, .4); arm.add(bean);
      });
      return arm;
    };
    const armL = makeArm(-1); armL.rotation.z = -.3;
    const armR = makeArm(1); armR.rotation.z = .3;

    /* tail: ONE smooth tapered tube, root socketed into the body,
       curling up on the right with a small lit tip. A few flush
       copper rings sit in the surface — no beads, no bands. */
    const tailGroup = new THREE.Group();
    tailGroup.position.set(.76, .36, .22); body.add(tailGroup);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(.5, -.2, .34),
      new THREE.Vector3(.92, -.08, .62),
      new THREE.Vector3(1.0, .38, .78),
      new THREE.Vector3(.82, .82, .82),
      new THREE.Vector3(.56, 1.08, .76),
    ]);
    const tailMat = std(0x5a4d3d, .42, .55);
    tailGroup.add(taperedTube(tailCurve, .165, .052, tailMat));
    const tailRoot = mesh(new THREE.SphereGeometry(.19, 20, 16), copper, 0, 0, 0);
    tailRoot.scale.set(1, .92, 1); tailGroup.add(tailRoot);
    [.3, .55, .78].forEach(u => {
      const pt = tailCurve.getPointAt(u), tan = tailCurve.getTangentAt(u);
      const r = .165 + (.052 - .165) * (u * u * (3 - 2 * u));
      const ring = mesh(new THREE.TorusGeometry(r + .001, .015, 8, 28), copper, pt.x, pt.y, pt.z);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      tailGroup.add(ring);
    });
    const tailTipP = tailCurve.getPointAt(1);
    const tailTip = mesh(new THREE.SphereGeometry(.078, 16, 12), amberGlow, tailTipP.x, tailTipP.y, tailTipP.z);
    tailGroup.add(tailTip);

    /* head: smaller rounded-rect shell, visor face, no muzzle */
    const head = new THREE.Group(); head.position.set(0, 2.52, .02); body.add(head);
    const skull = shell(1.52, 1.1, .98, .4, graphite, 0, 0, 0);
    head.add(skull);
    /* top service panel + seam + fasteners */
    const topPanel = shell(.86, .1, .62, .05, graphiteSoft, 0, .52, -.02);
    head.add(topPanel);
    seamLine(head, 1.1, .018, 0, .34, .49);
    [[-.6, .42], [.6, .42], [-.6, -.42], [.6, -.42]].forEach(([x, y]) => screw(head, x, y, .48));
    /* cheek shells */
    [-1, 1].forEach(s => {
      const cheek = shell(.24, .68, .74, .12, graphiteSoft, s * .7, -.08, .05);
      cheek.rotation.z = s * .06; head.add(cheek);
      const vent = mesh(new THREE.BoxGeometry(.03, .3, .02), seam, s * .72, -.12, .42);
      head.add(vent);
      const cheekLight = mesh(new THREE.SphereGeometry(.11, 16, 12), blush, s * .52, -.3, .48);
      cheekLight.scale.set(1.35, .62, .3); head.add(cheekLight);
    });
    /* visor: copper frame, dark glass, segmented LED eyes */
    const visorFrame = shell(1.2, .56, .1, .24, copper, 0, .12, .44);
    head.add(visorFrame);
    const visor = shell(1.1, .48, .12, .22, dark, 0, .12, .47);
    head.add(visor);
    const eyes: THREE.Group[] = [];
    [-1, 1].forEach(s => {
      const eye = new THREE.Group(); eye.position.set(s * .3, .14, .55); head.add(eye);
      const ball = mesh(new THREE.SphereGeometry(.145, 24, 20), amberGlow, 0, 0, 0);
      ball.scale.set(.92, 1.22, .45); eye.add(ball);
      const pupil = mesh(new THREE.SphereGeometry(.055, 16, 12), dark, 0, -.01, .055);
      pupil.scale.set(.8, 1.25, .4); eye.add(pupil);
      const shine = mesh(new THREE.SphereGeometry(.038, 12, 10), eyeShine, -.045, .07, .07);
      eye.add(shine);
      const shine2 = mesh(new THREE.SphereGeometry(.018, 10, 8), eyeShine, .05, -.07, .07);
      eye.add(shine2);
      eyes.push(eye);
    });
    /* tiny nose and a small two-arc mouth under the visor */
    const nose = mesh(new THREE.SphereGeometry(.05, 16, 12), rustGlow, 0, -.2, .53);
    nose.scale.set(1.25, .78, .55); head.add(nose);
    [-1, 1].forEach(s => {
      const arc = mesh(new THREE.TorusGeometry(.075, .013, 8, 24, Math.PI), copper, s * .075, -.26, .52);
      arc.rotation.z = Math.PI; head.add(arc);
    });
    const chin = shell(.62, .12, .08, .05, graphiteSoft, 0, -.46, .4);
    head.add(chin);
    const chinLight = mesh(new THREE.BoxGeometry(.2, .03, .02), tealGlow, 0, -.46, .46);
    head.add(chinLight);
    /* whisker sensors: thin rods with lit tips */
    [-1, 1].forEach(s => {
      [-.09, 0, .09].forEach((dy, i) => {
        const w = mesh(new THREE.CylinderGeometry(.009, .009, .66, 6), copper, s * .96, -.24 + dy, .38);
        w.rotation.z = Math.PI / 2 + s * (i - 1) * -.14;
        w.rotation.y = -s * .3;
        head.add(w);
        const tip = mesh(new THREE.SphereGeometry(.028, 10, 8), i === 1 ? amberGlow : tealGlow,
          s * 1.27, -.24 + dy + (i - 1) * .09, .3);
        head.add(tip);
      });
    });
    /* ears: angular plates, copper inner, light tip */
    const ears: THREE.Group[] = [];
    [-1, 1].forEach(s => {
      const ear = new THREE.Group(); ear.position.set(s * .52, .48, -.04); head.add(ear);
      const outer = earPlate(.56, .74, .18, graphite, 0, 0, 0);
      ear.add(outer);
      const inner = earPlate(.36, .54, .06, blush, s * .02, .08, .11);
      ear.add(inner);
      const tip = mesh(new THREE.SphereGeometry(.05, 12, 10), s < 0 ? tealGlow : amberGlow, .045, .76, 0);
      ear.add(tip);
      ear.rotation.z = -s * .14;
      ears.push(ear);
    });
    /* antenna between the ears */
    const antenna = new THREE.Group(); antenna.position.set(0, .56, -.16); head.add(antenna);
    antenna.add(mesh(new THREE.CylinderGeometry(.02, .03, .42, 8), copper, 0, .2, 0));
    const antennaLight = mesh(new THREE.SphereGeometry(.07, 16, 12), rustGlow, 0, .46, 0);
    antenna.add(antennaLight);

    /* halo backplate: flat disc + ring pinned behind the unit at a
       constant depth, depth-occluded by the cat — no arc can ever
       cross the cheeks, shoulders or chest */
    const halo = new THREE.Group(); halo.position.set(0, .15, -1.4); cat.add(halo);
    const haloDisc = mesh(new THREE.CylinderGeometry(2.28, 2.28, .04, 72), std(0x211a14, .55, .35), 0, 0, -.06);
    haloDisc.rotation.x = Math.PI / 2; halo.add(haloDisc);
    halo.add(mesh(new THREE.TorusGeometry(2.28, .022, 8, 96), copper));
    halo.add(mesh(new THREE.TorusGeometry(2.02, .012, 8, 96), graphiteSoft, 0, 0, .01));
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const tick = mesh(new THREE.BoxGeometry(.026, i % 8 === 0 ? .17 : .09, .026),
        i % 8 === 0 ? amberGlow : graphiteSoft, Math.cos(a) * 2.15, Math.sin(a) * 2.15, .02);
      tick.rotation.z = a + Math.PI / 2;
      halo.add(tick);
    }
    [[-1.72, 1.2], [1.72, 1.2], [-1.72, -1.4], [1.72, -1.4]].forEach(([x, y]) => {
      halo.add(mesh(new THREE.BoxGeometry(.22, .02, .02), copper, x, y, .02));
      halo.add(mesh(new THREE.BoxGeometry(.02, .22, .02), copper, x, y, .02));
    });

    /* data chips at the shoulders */
    const chips: THREE.Group[] = [];
    [[-2.05, 1.35, -.95, tealGlow], [2.08, 1.8, -.95, amberGlow]].forEach(([x, y, z, m], i) => {
      const chip = new THREE.Group(); chip.position.set(x as number, y as number, z as number);
      const plateM = shell(.56, .36, .06, .05, graphiteSoft);
      chip.add(plateM);
      [-.14, 0, .14].forEach((dx, j) => {
        chip.add(mesh(new THREE.SphereGeometry(.035, 10, 8), j === i % 3 ? (m as THREE.Material) : shellLight, dx, .07, .06));
      });
      chip.add(mesh(new THREE.BoxGeometry(.36, .045, .02), m as THREE.Material, 0, -.09, .06));
      cat.add(chip); chips.push(chip);
    });

    /* faint dot field behind, like the blueprint underside */
    const dotPts: number[] = [];
    for (let x = -4.4; x <= 4.4; x += .8) for (let y = -2.6; y <= 3; y += .8) dotPts.push(x, y, -2.8);
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.Float32BufferAttribute(dotPts, 3));
    const dotMat = new THREE.PointsMaterial({ color: 0xe9dcc0, size: .03, transparent: true, opacity: .26 });
    disposables.push(dotGeo, dotMat);
    scene.add(new THREE.Points(dotGeo, dotMat));

    scene.add(new THREE.AmbientLight(0xf2e8d5, .8));
    const key = new THREE.DirectionalLight(0xfff1da, 2.5); key.position.set(5, 7, 6); scene.add(key);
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
      /* breathing + idle sway; scatter sink on scroll */
      body.position.y = -1.9 + Math.sin(t * 1.5) * .03 - sp * .4;
      body.rotation.y = px * .13 + Math.sin(t * .4) * .025;
      cat.rotation.y = px * .15 + sp * .3;
      cat.position.y = .16 + Math.sin(t * .9) * .04;
      cat.scale.setScalar((innerWidth < 640 ? .94 : 1.02) * (1 + pulse * .025));
      /* head + eyes follow the cursor, clamped mechanical */
      head.rotation.y = clamp(px, 1) * .4;
      head.rotation.x = clamp(py, 1) * .24 + Math.sin(t * 1.5) * .015;
      head.rotation.z = px * -.07;
      eyes.forEach((eye, i) => {
        eye.position.x = (i === 0 ? -.3 : .3) + clamp(px, 1) * .075;
        eye.position.y = .14 - clamp(py, 1) * .055;
      });
      /* blink: brief scaleY dip every ~3.4s */
      const blinkPhase = t % 3.4;
      const blink = blinkPhase > 3.22 ? Math.max(.1, Math.abs(blinkPhase - 3.31) / .09) : 1;
      eyes.forEach(eye => { eye.scale.y = blink; });
      /* ear flicks, alternating, small */
      ears[0].rotation.z = .14 + Math.max(0, Math.sin(t * .7)) ** 12 * .18;
      ears[1].rotation.z = -.14 - Math.max(0, Math.sin(t * .7 + 2.4)) ** 12 * .18;
      antenna.rotation.z = Math.sin(t * 1.8) * .09 + px * -.1;
      antennaLight.scale.setScalar(1 + Math.sin(t * 3.2) * .22 + pulse * .8);
      /* core heartbeat */
      const beat = 1 + Math.sin(t * 2.6) * .07 + pulse * .4;
      core.scale.set(beat, beat, 1);
      coreLight.position.set(0, -.7, 1.6);
      coreLight.intensity = 2.4 + Math.sin(t * 2.6) * .8 + pulse * 5;
      /* tail: smooth tube swaying from its root socket */
      tailGroup.rotation.z = Math.sin(t * 1.7) * .035;
      tailGroup.rotation.x = Math.sin(t * 1.25 + .6) * .02;
      tailGroup.rotation.y = -.06 + Math.sin(t * 1.1) * .02;
      tailTip.scale.setScalar(1 + Math.sin(t * 3) * .18 + pulse * .5);
      /* wave: right paw raised high, held and swinging ~2.6s */
      const sinceWave = performance.now() / 1000 - waveAt.current;
      const raise = sinceWave < .35 ? sinceWave / .35
        : sinceWave < 2.05 ? 1
        : sinceWave < 2.6 ? 1 - (sinceWave - 2.05) / .55 : 0;
      const waveK = raise * raise * (3 - 2 * raise);
      armR.rotation.z = .3 + waveK * 2.05 + (waveK > .05 ? Math.sin(sinceWave * 9) * .3 * waveK : 0);
      armR.rotation.x = -waveK * .18;
      armL.rotation.z = -.3 + Math.sin(t * 1.5) * .04;
      head.rotation.z += waveK * Math.sin(sinceWave * 4.5) * .05;
      /* halo backplate turns slowly in its own plane, always behind */
      halo.rotation.z = t * .05;
      chips.forEach((chip, i) => {
        chip.position.y += Math.sin(t * 1.1 + i * 2.1) * .0014;
        chip.rotation.y = px * .22 + Math.sin(t * .6 + i) * .12;
        chip.rotation.x = py * .12;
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
