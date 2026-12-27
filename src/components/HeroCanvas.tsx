"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Hero 3D centrepiece — SWAPPABLE: the whole model lives in this one
   component behind a fixed contract (big, central, behind copy,
   slow idle turn, pointer parallax, capped scroll turn, fade into
   paper, click impulse + triple-click burst). To change the model
   style, replace buildSculpture() + SCULPTURE tuning below; nothing
   else in the hero needs to change. */
const SCULPTURE = {
  particleCount: { fine: 220, coarse: 110 },
  // placement per aspect: [baseX, baseY, baseScale]
  place: { wide: [0.75, 0.1, 0.66], mid: [0.55, 0.45, 0.54], tall: [0.1, 2.95, 0.32] },
} as const;

type SculptureModel = { animate: (t: number, dt: number) => void; onTap: () => void };

/* The engineer's desk diorama, built from primitives: desk, monitor
   with a live terminal screen, keyboard, mug, lamp, the house cat,
   and cloud/server cubes floating above with connecting lines —
   cloud-computing identity as a place, not an abstract blob. */
function buildSculpture(group: THREE.Group, coarse: boolean): SculptureModel {
  void coarse;
  const mat = (color: number, opacity = 0.95, rough = 0.75) =>
    new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.08, flatShading: true, transparent: true, opacity });
  const WOOD = mat(0x8a5a38), WOOD_D = mat(0x5f3d26), CHAR = mat(0x2b2620), CREAM = mat(0xf2ead9),
    RUST = mat(0xc25e2e), AMBER = mat(0xe8a33d), OLIVE = mat(0x6b7245), GREY = mat(0x8a8175);
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
    parent.add(mesh); return mesh;
  };
  const cyl = (rt: number, rb: number, h: number, seg: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    mesh.position.set(x, y, z); mesh.castShadow = true;
    parent.add(mesh); return mesh;
  };

  /* desk */
  box(4.7, 0.18, 2.1, WOOD, 0, -1.25, 0);
  box(4.7, 0.1, 2.1, WOOD_D, 0, -1.39, 0);
  [[-2.1, -0.85], [2.1, -0.85], [-2.1, 0.85], [2.1, 0.85]].forEach(([x, z]) => box(0.16, 1.5, 0.16, WOOD_D, x, -2.15, z));
  box(1.5, 0.55, 1.7, WOOD_D, -1.45, -1.75, 0); /* drawer block */
  box(0.5, 0.05, 0.05, AMBER, -1.45, -1.68, 0.88);

  /* monitor with live terminal screen (canvas texture) */
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 512; screenCanvas.height = 320;
  const sctx = screenCanvas.getContext("2d")!;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  const LINES = ["$ whoami", "gurkamalpreet — engineer", "$ deploy gym-platform", "✓ live · 3 regions", "$ cat status.txt", "available for work"];
  let typed = 0;
  const drawScreen = () => {
    sctx.fillStyle = "#1d2021"; sctx.fillRect(0, 0, 512, 320);
    sctx.fillStyle = "#282828"; sctx.fillRect(0, 0, 512, 34);
    ["#fb4934", "#fabd2f", "#b8bb26"].forEach((c, i) => { sctx.fillStyle = c; sctx.beginPath(); sctx.arc(24 + i * 26, 17, 7, 0, 7); sctx.fill(); });
    sctx.font = "600 24px monospace";
    const total = LINES.join("").length;
    let budget = typed % (total + 40);
    LINES.forEach((line, i) => {
      const show = line.slice(0, Math.max(0, Math.min(line.length, budget)));
      budget -= line.length;
      sctx.fillStyle = line.startsWith("$") ? "#8ec07c" : line.startsWith("✓") ? "#b8bb26" : "#ebdbb2";
      sctx.fillText(show, 26, 82 + i * 40);
      if (show.length < line.length && show.length > 0) { sctx.fillStyle = "#fe8019"; sctx.fillRect(30 + show.length * 12.6, 64 + i * 40, 11, 22); }
    });
    screenTex.needsUpdate = true;
  };
  drawScreen();
  const monitor = new THREE.Group(); monitor.position.set(-0.55, 0.05, -0.35); monitor.rotation.y = 0.1; group.add(monitor);
  box(2.5, 1.6, 0.12, CHAR, 0, 0, 0, monitor);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.42),
    new THREE.MeshBasicMaterial({ map: screenTex, transparent: true, opacity: 0.97, toneMapped: false }));
  screen.position.z = 0.07; monitor.add(screen);
  box(0.18, 0.62, 0.14, CHAR, 0, -1.08, -0.05, monitor);
  box(0.95, 0.08, 0.55, CHAR, 0, -1.38, 0.05, monitor);

  /* keyboard + mouse */
  const kb = new THREE.Group(); kb.position.set(-0.55, -1.08, 0.72); kb.rotation.x = -0.1; kb.rotation.y = 0.06; group.add(kb);
  box(2.05, 0.09, 0.68, CHAR, 0, 0, 0, kb);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++)
    box(0.125, 0.05, 0.1, (r + c) % 9 === 0 ? AMBER : GREY, -0.88 + c * 0.16, 0.07, -0.22 + r * 0.145, kb);
  box(0.72, 0.05, 0.1, CREAM, -0.1, 0.07, 0.27, kb);
  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), RUST);
  mouse.scale.set(1, 0.55, 1.45); mouse.position.set(0.95, -1.08, 0.75); mouse.castShadow = true; group.add(mouse);

  /* mug with steam handled in animate via scale pulse */
  cyl(0.17, 0.14, 0.34, 12, AMBER, 1.45, -0.99, 0.55);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 14, Math.PI), AMBER);
  handle.position.set(1.62, -0.99, 0.55); handle.rotation.z = -Math.PI / 2; group.add(handle);
  cyl(0.15, 0.15, 0.03, 12, mat(0x3a2a1c), 1.45, -0.83, 0.55);

  /* books + plant */
  box(0.62, 0.11, 0.46, RUST, -1.95, -1.1, 0.45).rotation.y = 0.16;
  box(0.56, 0.1, 0.42, OLIVE, -1.95, -0.99, 0.45).rotation.y = -0.08;
  box(0.5, 0.1, 0.38, CREAM, -1.95, -0.89, 0.45).rotation.y = 0.3;
  cyl(0.16, 0.12, 0.26, 10, RUST, 2.05, -1.03, -0.55);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), OLIVE);
  leaves.position.set(2.05, -0.62, -0.55); leaves.castShadow = true; group.add(leaves);

  /* desk lamp (far left, clear of books/cat/mug): round base,
     two angled arm segments with joints, amber cone shade pointing
     down at the desk, visible warm bulb inside; click toggles */
  cyl(0.34, 0.4, 0.1, 18, CHAR, -2.2, -1.11, -0.72);
  cyl(0.12, 0.16, 0.14, 12, RUST, -2.2, -1.0, -0.72);
  const armLow = cyl(0.05, 0.05, 1.55, 8, CHAR, -2.32, -0.28, -0.72); armLow.rotation.z = 0.16;
  const joint = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), RUST);
  joint.position.set(-2.44, 0.48, -0.72); joint.castShadow = true; group.add(joint);
  const armHigh = cyl(0.045, 0.045, 1.05, 8, CHAR, -2.12, 0.82, -0.7); armHigh.rotation.z = -0.72;
  const shadeMat = new THREE.MeshStandardMaterial({ color: 0xd9822b, roughness: 0.45, flatShading: true, transparent: true, opacity: 0.98, emissive: 0xfe8019, emissiveIntensity: 0.7, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.46, 0.58, 18, 1, true), shadeMat);
  shade.position.set(-1.78, 1.02, -0.68); shade.rotation.z = 0.5; shade.castShadow = true; group.add(shade);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.98, toneMapped: false });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), bulbMat);
  bulb.position.set(-1.68, 0.86, -0.66); group.add(bulb);
  const lampLight = new THREE.PointLight(0xffb45e, 14, 9);
  lampLight.position.set(-1.68, 0.82, -0.4); group.add(lampLight);
  let lampOn = true;

  /* the house cat, sitting on the desk right side */
  const cat = new THREE.Group(); cat.position.set(1.5, -1.16, 0.28); cat.rotation.y = -0.35; group.add(cat);
  const CAT = mat(0x3a332a), CAT_CREAM = mat(0xf2ead9);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), CAT);
  body.scale.set(1, 1.15, 0.92); body.position.y = 0.36; body.castShadow = true; cat.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), CAT_CREAM);
  belly.scale.set(0.85, 1.05, 0.6); belly.position.set(0, 0.32, 0.2); cat.add(belly);
  const head = new THREE.Group(); head.position.y = 0.86; cat.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), CAT);
  skull.castShadow = true; head.add(skull);
  [-0.16, 0.16].forEach((x) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), CAT);
    ear.position.set(x, 0.26, 0); ear.rotation.y = Math.PI / 4; head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mat(0xe8a33d, 1, 0.3));
    eye.position.set(x * 0.62, 0.03, 0.245); head.add(eye);
  });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.05, 4), RUST);
  nose.position.set(0, -0.05, 0.27); nose.rotation.x = Math.PI / 2; head.add(nose);
  [-0.17, 0.17].forEach((x) => {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), CAT_CREAM);
    paw.scale.set(1, 0.55, 1.3); paw.position.set(x, 0.05, 0.3); cat.add(paw);
  });
  const tail = new THREE.Group(); tail.position.set(0.3, 0.12, -0.1); cat.add(tail);
  const tailMesh = cyl(0.055, 0.075, 0.72, 8, CAT, 0.16, 0.3, 0, tail); tailMesh.rotation.z = -0.5;
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), RUST);
  tailTip.position.set(0.34, 0.62, 0); tail.add(tailTip);
  let catJump = 0, catVel = 0;

  /* cloud / server cubes floating above, wired to the monitor */
  const cloud = new THREE.Group(); group.add(cloud);
  const cubeDefs: [number, number, number, number, THREE.Material][] = [
    [-0.9, 2.0, -0.6, 0.34, CREAM], [-0.1, 2.4, -0.75, 0.44, AMBER], [0.85, 2.1, -0.6, 0.36, CREAM],
    [1.7, 2.45, -0.8, 0.4, RUST], [0.35, 1.7, -0.4, 0.25, OLIVE],
  ];
  const cubes = cubeDefs.map(([x, y, z, s, m], i) => {
    const c = box(s, s, s, m, x, y, z, cloud);
    c.rotation.set(0.4, 0.6, 0.15); c.userData = { y, phase: i * 1.3 };
    return c;
  });
  /* server stack */
  for (let i = 0; i < 3; i++) {
    box(0.72, 0.2, 0.5, CHAR, 2.0, 1.35 + i * 0.26, -0.7, cloud);
    box(0.08, 0.08, 0.03, i === 1 ? AMBER : OLIVE, 1.78, 1.35 + i * 0.26, -0.44, cloud);
  }
  const linePts: number[] = [];
  cubeDefs.forEach(([x, y, z]) => { linePts.push(x, y, z, -0.55, 0.85, -0.35); });
  linePts.push(2.0, 1.6, -0.7, -0.55, 0.85, -0.35);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(linePts), 3));
  const lines = new THREE.LineSegments(lineGeo,
    new THREE.LineBasicMaterial({ color: 0xe8a33d, transparent: true, opacity: 0.4 }));
  cloud.add(lines);


  /* ===== concept: desk -> server -> cloud -> live app =====
     Four islands, one story: code written at the desk ships to a
     server, scales in the cloud, lands as a live app on a phone.
     Glowing paths + travelling packets show the journey. */
  const island = (x: number, y: number, z: number, r: number) => {
    const g = new THREE.Group(); g.position.set(x, y, z); group.add(g);
    cyl(r, r * 0.92, 0.16, 28, mat(0x3a332a), 0, 0, 0, g);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 8, 40), AMBER);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.08; g.add(rim);
    const rock = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, r * 1.15, 7), mat(0x4a3a2a));
    rock.position.y = -r * 0.62; rock.rotation.x = Math.PI; rock.castShadow = true; g.add(rock);
    return g;
  };
  const label = (text: string, x: number, y: number, z: number) => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 96;
    const g2 = c.getContext("2d")!;
    g2.font = "700 52px monospace"; g2.textAlign = "center";
    g2.fillStyle = "rgba(16,14,11,0.55)"; g2.fillRect(66, 14, 380, 68);
    g2.strokeStyle = "rgba(232,163,61,0.8)"; g2.lineWidth = 3; g2.strokeRect(66, 14, 380, 68);
    g2.fillStyle = "#f2ead9"; g2.fillText(text, 256, 66);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.95, depthWrite: false }));
    sp.position.set(x, y, z); sp.scale.set(1.8, 0.34, 1); group.add(sp);
    return sp;
  };
  /* desk island ground (desk no longer floats alone) */
  island(0, -3.02, 0, 2.55);
  label("01 · DESK", -1.6, -2.55, 1.3);

  /* server island */
  const server = island(3.65, 0.95, -1.25, 1.05);
  box(0.95, 1.9, 0.8, CHAR, 0, 1.05, 0, server);
  const serverLights: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    box(0.78, 0.26, 0.04, mat(0x1d2021), 0, 0.38 + i * 0.35, 0.42, server);
    const dot = box(0.09, 0.09, 0.03, i % 2 ? AMBER : mat(0xb8bb26), -0.28, 0.38 + i * 0.35, 0.45, server);
    serverLights.push(dot);
    box(0.34, 0.05, 0.03, GREY, 0.12, 0.38 + i * 0.35, 0.45, server);
  }
  label("02 · SERVER", 3.65, 0.35, 0.4);

  /* cloud island: stylised cloud puffs around the cubes */
  const cloudIsle = island(1.15, 2.95, -1.5, 1.25);
  [[-0.55, 0.45, 0, 0.5], [0, 0.68, 0, 0.66], [0.58, 0.45, 0, 0.52], [0.1, 0.38, 0.3, 0.45]].forEach(([x, y, z, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(0xf2ead9, 0.92));
    puff.scale.y = 0.68; puff.position.set(x, y, z); puff.castShadow = true; cloudIsle.add(puff);
  });
  label("03 · CLOUD", 1.15, 2.3, 0.6);

  /* phone / live-app island */
  const phoneIsle = island(3.55, -2.15, -0.35, 1.0);
  const phone = new THREE.Group(); phone.position.set(0, 0.95, 0); phone.rotation.y = -0.28; phone.rotation.z = 0.06; phoneIsle.add(phone);
  box(0.92, 1.8, 0.12, CHAR, 0, 0, 0, phone);
  const appCanvas = document.createElement("canvas"); appCanvas.width = 256; appCanvas.height = 512;
  const actx = appCanvas.getContext("2d")!;
  actx.fillStyle = "#171410"; actx.fillRect(0, 0, 256, 512);
  actx.fillStyle = "#fe8019"; actx.fillRect(0, 0, 256, 74);
  actx.fillStyle = "#171410"; actx.font = "800 34px sans-serif"; actx.fillText("GYM · LIVE", 22, 50);
  actx.fillStyle = "#b8bb26"; actx.beginPath(); actx.arc(222, 38, 11, 0, 7); actx.fill();
  [0.85, 0.55, 0.7, 0.4].forEach((v, i) => {
    actx.fillStyle = "#2b2620"; actx.fillRect(22, 112 + i * 78, 212, 52);
    actx.fillStyle = i % 2 ? "#e8a33d" : "#c25e2e"; actx.fillRect(22, 112 + i * 78, 212 * v, 52);
  });
  actx.fillStyle = "#f2ead9"; actx.font = "700 26px monospace"; actx.fillText("members ↑", 22, 478);
  const appTex = new THREE.CanvasTexture(appCanvas); appTex.colorSpace = THREE.SRGBColorSpace;
  const appScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.66),
    new THREE.MeshBasicMaterial({ map: appTex, transparent: true, opacity: 0.98, toneMapped: false }));
  appScreen.position.z = 0.07; phone.add(appScreen);
  label("04 · LIVE APP", 3.55, -2.9, 1.0);

  /* glowing data paths + travelling packets */
  const pathMat = new THREE.MeshBasicMaterial({ color: 0xe8a33d, transparent: true, opacity: 0.5 });
  const mkPath = (pts: [number, number, number][]) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.028, 6), pathMat);
    group.add(tube);
    return curve;
  };
  const paths = [
    mkPath([[0.6, -0.4, -0.4], [2.0, 0.5, -1.1], [3.3, 1.3, -1.25]]),
    mkPath([[3.5, 2.4, -1.3], [2.5, 3.5, -1.5], [1.5, 3.6, -1.5]]),
    mkPath([[1.9, 3.1, -1.2], [3.4, 1.2, -0.7], [3.6, -0.9, -0.4]]),
  ];
  const packets: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; off: number }[] = [];
  paths.forEach((curve, ci) => {
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8),
        new THREE.MeshBasicMaterial({ color: ci === 1 ? 0xfe8019 : 0xffd9a0, transparent: true, opacity: 0.98, toneMapped: false }));
      group.add(m);
      packets.push({ mesh: m, curve, off: i / 3 + ci * 0.17 });
    }
  });
  let packetBoost = 0;

  let screenTimer = 0;
  return {
    animate: (t, dt) => {
      screenTimer += dt;
      if (screenTimer > 0.09) { screenTimer = 0; typed += 2; drawScreen(); }
      tail.rotation.y = Math.sin(t * 2.1) * 0.45;
      head.rotation.z = Math.sin(t * 0.7) * 0.09;
      head.rotation.y = Math.sin(t * 0.45) * 0.22;
      if (catJump > 0 || catVel > 0) {
        catVel -= dt * 6.5; catJump = Math.max(0, catJump + catVel * dt);
        if (catJump === 0) catVel = 0;
      }
      cat.position.y = -1.16 + catJump + Math.sin(t * 1.6) * 0.012;
      cubes.forEach((c) => {
        c.position.y = (c.userData.y as number) + Math.sin(t * 0.9 + (c.userData.phase as number)) * 0.09;
        c.rotation.y += dt * 0.35; c.rotation.x += dt * 0.12;
      });
      cloud.position.y = Math.sin(t * 0.55) * 0.05;
      lampLight.intensity = lampOn ? 13 + Math.sin(t * 13) * 0.5 : 0;
      shadeMat.emissiveIntensity = lampOn ? 0.7 : 0.02; bulbMat.opacity = lampOn ? 0.98 : 0.25;
      leaves.rotation.y = t * 0.15;
      /* concept chain motion */
      packetBoost *= Math.pow(0.3, dt);
      packets.forEach((pk) => {
        const u = (t * (0.14 + packetBoost * 0.5) + pk.off) % 1;
        pk.mesh.position.copy(pk.curve.getPointAt(u));
        const sc = 0.75 + Math.sin(u * Math.PI) * 0.6;
        pk.mesh.scale.setScalar(sc);
      });
      server.position.y = 0.95 + Math.sin(t * 0.7 + 1) * 0.07;
      cloudIsle.position.y = 2.95 + Math.sin(t * 0.55 + 2) * 0.09;
      phoneIsle.position.y = -2.15 + Math.sin(t * 0.65 + 3) * 0.07;
      phone.rotation.y = -0.28 + Math.sin(t * 0.6) * 0.14;
      serverLights.forEach((d, i) => { d.visible = Math.sin(t * 3 + i * 1.7) > -0.35; });

    },
    onTap: () => {
      lampOn = !lampOn;
      packetBoost = 1;
      if (catJump === 0) catVel = 2.1;
    },
  };
}

export default function HeroCanvas() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; /* no WebGL: typography and water stage still carry the hero */
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    const group = new THREE.Group();
    scene.add(group);

    
    const model = buildSculpture(group, coarse);


    /* sparse particle shell */
    const COUNT = coarse ? SCULPTURE.particleCount.coarse : SCULPTURE.particleCount.fine;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const palette = [new THREE.Color("#f2ead9"), new THREE.Color("#e8a33d"), new THREE.Color("#fe8019")];
    for (let i = 0; i < COUNT; i++) {
      const r = 3.0 + Math.random() * 1.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.85;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = palette[Math.random() < 0.16 ? 1 : Math.random() < 0.22 ? 2 : 0];
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pgeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const points = new THREE.Points(pgeo, new THREE.PointsMaterial({
      size: 0.045, vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false,
    }));
    group.add(points);

    scene.add(new THREE.AmbientLight(0xfff2dd, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(6, 8, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xfe8019, 1.7);
    rim.position.set(-7, -3, -4);
    scene.add(rim);
    const glow = new THREE.PointLight(0xe8a33d, 18, 16);
    glow.position.set(2.5, 1.5, 3.5);
    scene.add(glow);

    /* fade bookkeeping: remember each material's resting opacity */
    const fadeMats: { mat: THREE.Material & { opacity: number }; base: number }[] = [];
    group.traverse((o) => {
      const mat = (o as THREE.Mesh).material as (THREE.Material & { opacity: number }) | undefined;
      if (mat) { mat.transparent = true; fadeMats.push({ mat, base: mat.opacity }); }
    });

    let baseX = 3.1, baseY = 0.25, baseScale = 1;
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const aspect = w / h;
      /* BIG and in the MIDDLE: centre-right of the hero, behind the
         copy (z-order), filling the gap between name and index */
      if (aspect > 1.25) { [baseX, baseY, baseScale] = SCULPTURE.place.wide; }
      else if (aspect > 0.85) { [baseX, baseY, baseScale] = SCULPTURE.place.mid; }
      else { [baseX, baseY, baseScale] = SCULPTURE.place.tall; }
      if (reduced) renderOnce();
    };

    let pointerNX = 0, pointerNY = 0, parX = 0, parY = 0;
    let scrollP = 0, scrollTarget = 0;
    let spinVel = 0, spinExtra = 0, coreClicks = 0, burst = 0;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const onMove = (e: PointerEvent) => {
      pointerNX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerNY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onClick = (e: MouseEvent) => {
      if (window.scrollY > window.innerHeight * 1.1) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("a, button, input, [role='button']")) return;
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.intersectObjects(group.children, true).length) {
        model.onTap();
        spinVel += 0.35;
        burst = Math.min(1.4, burst + 0.55);
        coreClicks += 1;
        if (coreClicks >= 3) {
          coreClicks = 0;
          burst = 1.7;
          window.dispatchEvent(new CustomEvent("gs-core-burst"));
        }
      }
    };
    const onScroll = () => {
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.92)));
    };
    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 });
    io.observe(el);
    const clock = new THREE.Clock();

    const frame = (t: number, dt: number) => {
      scrollP += (scrollTarget - scrollP) * 0.06;
      parX += (pointerNX - parX) * 0.035;
      parY += (pointerNY - parY) * 0.035;
      spinVel *= Math.pow(0.35, dt); /* impulse decays over ~a second */
      spinExtra += spinVel * dt;
      burst *= Math.pow(0.25, dt);

      group.position.set(baseX, baseY + scrollP * 1.15 + Math.sin(t * 0.45) * 0.07, 0);
      group.scale.setScalar(baseScale * (1 - scrollP * 0.14));
      /* slow idle turn + capped scroll turn (half a radian, total) */
      group.rotation.y = -0.2 + Math.sin(t * 0.16) * 0.15 + spinExtra * 0.25 + scrollP * 0.3;
      group.rotation.x = 0.1 + Math.sin(t * 0.11) * 0.03 + parY * 0.06;
      group.rotation.z = 0.14 + parX * 0.04;

      points.rotation.y = t * 0.016;
      model.animate(t, dt);

      const fade = 1 - THREE.MathUtils.smoothstep(scrollP, 0.55, 0.92);
      for (const { mat, base } of fadeMats) mat.opacity = base * fade;

      camera.position.x = parX * 0.5;
      camera.position.y = -parY * 0.35;
      camera.lookAt(0.35, 0.1, 0);
      renderer.render(scene, camera);
    };
    const renderOnce = () => frame(2.4, 0);
    resize();

    if (reduced) {
      renderOnce();
    } else {
      const tick = () => {
        const dt = Math.min(0.05, clock.getDelta());
        if (visible && !document.hidden) frame(clock.elapsedTime, dt);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const mat = mesh.material as THREE.Material | undefined;
        mat?.dispose?.();
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mount} className="pointer-events-none absolute inset-0" aria-hidden />;
}
