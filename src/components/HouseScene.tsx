"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/** Architectural dusk house. Scroll flies a drone: gate -> door -> rooms along -z. */
export default function HouseScene() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x14100d);
    scene.fog = new THREE.Fog(0x14100d, 18, 52);
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 140);
    const disp: { dispose(): void }[] = [];
    const mat = (c: number, o: THREE.MeshStandardMaterialParameters = {}) => {
      const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.88, metalness: 0.04, ...o }); disp.push(m); return m;
    };
    const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, ry = 0, rz = 0) => {
      const g = new THREE.BoxGeometry(w, h, d); disp.push(g);
      const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.y = ry; q.rotation.z = rz; scene.add(q); return q;
    };
    const cyl = (r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, rz = 0) => {
      const g = new THREE.CylinderGeometry(r, r, h, 16); disp.push(g);
      const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.z = rz; scene.add(q); return q;
    };
    scene.add(new THREE.AmbientLight(0x9a8874, 0.85));
    const moonL = new THREE.DirectionalLight(0xd8e2f0, 1.15); moonL.position.set(-9, 13, 9); scene.add(moonL);
    const warm = new THREE.PointLight(0xffb45e, 70, 30, 1.7); warm.position.set(0, 3.2, 3); scene.add(warm);

    const stone = mat(0x4d443b), wood = mat(0x65492f), darkWood = mat(0x3a2c20), roofM = mat(0x29241f),
      wall = mat(0x8a7a66), inner = mat(0x6e5f4e), floorM = mat(0x4a3828), black = mat(0x171310),
      glass = mat(0xffc978, { emissive: 0xff9d3c, emissiveIntensity: 1.5, roughness: 0.25 }),
      glassCool = mat(0xbcd2d8, { emissive: 0x5f7f8a, emissiveIntensity: 0.7, roughness: 0.2 }),
      green = mat(0x44513a), rust = mat(0xa6542f), creamM = mat(0xd9c9a8), metal = mat(0x777777, { metalness: 0.65, roughness: 0.35 });

    // ground + path
    const groundG = new THREE.PlaneGeometry(90, 130); disp.push(groundG);
    const ground = new THREE.Mesh(groundG, mat(0x241e18)); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -28); scene.add(ground);
    box(2.2, 0.08, 15, stone, 0, 0.04, 7.5);
    for (let i = 0; i < 7; i++) box(1.7, 0.1, 0.9, mat(0x5d5348), (i % 2 ? 0.12 : -0.12), 0.09, 13 - i * 1.7);
    // gate posts (open on scroll)
    const gateL = box(0.14, 1.7, 0.14, black, -1.25, 0.85, 11.5);
    const gateR = box(0.14, 1.7, 0.14, black, 1.25, 0.85, 11.5);
    for (let i = 0; i < 5; i++) { box(0.05, 1.35, 0.05, black, -1.05 + i * 0.24, 0.75, 11.5); box(0.05, 1.35, 0.05, black, 0.15 + i * 0.24, 0.75, 11.5); }
    cyl(0.24, 2.0, stone, -3.8, 1.0, 10.5); cyl(0.24, 2.0, stone, 3.8, 1.0, 10.5);
    const lampM = mat(0xffd9a0, { emissive: 0xffb45e, emissiveIntensity: 2.4 });
    const lampG = new THREE.SphereGeometry(0.17, 14, 12); disp.push(lampG);
    [-3.8, 3.8].forEach(x => { const s = new THREE.Mesh(lampG, lampM); s.position.set(x, 2.3, 10.5); scene.add(s); });

    // house shell: front wall z=0 with door gap, side walls, roof
    box(3.4, 5.6, 0.35, wall, -3.3, 2.8, 0); box(3.4, 5.6, 0.35, wall, 3.3, 2.8, 0);
    box(3.2, 2.2, 0.35, wall, 0, 4.5, 0); // above door
    box(10.4, 0.5, 0.5, stone, 0, 0.25, 0.1);
    box(0.35, 5.6, 58, inner, -5, 2.8, -29); box(0.35, 5.6, 58, inner, 5, 2.8, -29);
    box(10.4, 0.3, 58, floorM, 0, 0.15, -29);
    box(10.4, 5.6, 0.35, inner, 0, 2.8, -58);
    // roof: two slabs + gable
    box(6.4, 0.22, 12, roofM, -2.75, 6.9, -3, 0, 0.62); box(6.4, 0.22, 12, roofM, 2.75, 6.9, -3, 0, -0.62);
    box(10.6, 0.25, 58, roofM, 0, 5.85, -32);
    box(0.9, 2.4, 0.9, stone, 3.4, 7.4, -4);
    // door (opens)
    const doorPivot = new THREE.Group(); doorPivot.position.set(-0.8, 0, 0); scene.add(doorPivot);
    const doorG = new THREE.BoxGeometry(1.6, 3.4, 0.12); disp.push(doorG);
    const door = new THREE.Mesh(doorG, darkWood); door.position.set(0.8, 1.7, 0); doorPivot.add(door);
    const knobG = new THREE.SphereGeometry(0.07, 10, 8); disp.push(knobG);
    const knob = new THREE.Mesh(knobG, metal); knob.position.set(1.42, 1.7, 0.12); doorPivot.add(knob);
    // lit windows front (rooms)
    const winPos: [number, number][] = [[-3.3, 3.6], [3.3, 3.6], [-3.3, 1.7], [3.3, 1.7], [0, 4.6]];
    winPos.forEach(([x, y], i) => {
      box(1.25, 1.5, 0.1, darkWood, x, y, 0.22);
      box(1.05, 1.3, 0.06, i === 4 ? glassCool : glass, x, y, 0.29);
      box(0.06, 1.3, 0.05, darkWood, x, y, 0.33); box(1.05, 0.06, 0.05, darkWood, x, y, 0.33);
    });
    // porch + steps + trees + moon
    box(4.4, 0.18, 2.2, wood, 0, 3.75, 1.1, 0, 0); box(3.4, 0.18, 1.1, stone, 0, 0.12, 1.4);
    const trunk = mat(0x3d2f22);
    [[-8, 6], [8.5, 4], [-10, -4], [10, -8], [-8, 13], [9, 13]].forEach(([x, z]) => {
      cyl(0.16, 2.6, trunk, x, 1.3, z);
      const cg = new THREE.ConeGeometry(1.5, 4.2, 10); disp.push(cg);
      const c = new THREE.Mesh(cg, green); c.position.set(x, 4.4, z); scene.add(c);
    });
    const moonG = new THREE.SphereGeometry(1.1, 20, 16); disp.push(moonG);
    const moonMesh = new THREE.Mesh(moonG, mat(0xe8e2d2, { emissive: 0xcfc6ae, emissiveIntensity: 0.9 }));
    moonMesh.position.set(-13, 11, -18); scene.add(moonMesh);
    // stars
    const starN = 420, starPos = new Float32Array(starN * 3);
    for (let i = 0; i < starN; i++) { starPos[i * 3] = (Math.random() - 0.5) * 90; starPos[i * 3 + 1] = 7 + Math.random() * 26; starPos[i * 3 + 2] = 16 - Math.random() * 80; }
    const starG = new THREE.BufferGeometry(); starG.setAttribute("position", new THREE.BufferAttribute(starPos, 3)); disp.push(starG);
    const starM = new THREE.PointsMaterial({ color: 0xd9c9a8, size: 0.07, transparent: true, opacity: 0.75 }); disp.push(starM);
    scene.add(new THREE.Points(starG, starM));

    // interior room dressing along -z (study -10, library -20, gym -31, arcade -42, lab -53)
    const roomLight = (z: number, c: number) => { const l = new THREE.PointLight(c, 42, 17, 1.7); l.position.set(0, 4.4, z); scene.add(l); };
    // study: desk + monitor
    box(3.4, 0.14, 1.3, wood, -2.6, 1.15, -10); box(0.14, 1.15, 1.1, darkWood, -4.1, 0.57, -10); box(0.14, 1.15, 1.1, darkWood, -1.1, 0.57, -10);
    box(1.7, 1.05, 0.08, black, -2.6, 1.95, -10.35); box(1.55, 0.9, 0.04, mat(0x2c3a2e, { emissive: 0x8ec07c, emissiveIntensity: 0.55 }), -2.6, 1.95, -10.29);
    box(1.5, 0.06, 0.5, black, -2.6, 1.26, -9.85);
    roomLight(-10, 0xffc978);
    // library: shelves both sides
    for (const sx of [-4.55, 4.55]) for (let s = 0; s < 3; s++) {
      box(0.5, 0.09, 6.4, wood, sx, 0.8 + s * 1.25, -20);
      for (let b = 0; b < 16; b++) box(0.34, 0.85 + (b % 3) * 0.12, 0.3, mat([0xa6542f, 0x7a7c4f, 0x51606e, 0x8a4a3a, 0xd9c9a8, 0x5d4630][b % 6]), sx, 1.28 + s * 1.25, -22.9 + b * 0.39);
    }
    roomLight(-20, 0xffe0b0);
    // gym: rack, bench, plates
    box(2.6, 0.14, 0.8, black, 2.8, 0.75, -31); box(0.14, 0.75, 0.7, metal, 1.7, 0.37, -31); box(0.14, 0.75, 0.7, metal, 3.9, 0.37, -31);
    cyl(0.05, 3.4, metal, 2.8, 1.75, -31, Math.PI / 2);
    [-1.35, -1.15, 1.15, 1.35].forEach(dx => { const g = new THREE.CylinderGeometry(0.52, 0.52, 0.13, 22); disp.push(g); const p = new THREE.Mesh(g, black); p.rotation.z = Math.PI / 2; p.position.set(2.8 + dx, 1.75, -31); scene.add(p); });
    box(0.16, 3.1, 0.16, metal, -3.6, 1.55, -31); box(0.16, 3.1, 0.16, metal, -1.8, 1.55, -31); box(2, 0.16, 0.16, metal, -2.7, 3.1, -31);
    roomLight(-31, 0xffb45e);
    // arcade: cabinets
    [-3.2, -1.1, 1.1, 3.2].forEach((x, i) => {
      box(1.25, 2.5, 0.95, mat([0x2e3440, 0x402e3a, 0x2e4038, 0x40382e][i]), x, 1.25, -43.5);
      box(0.95, 0.85, 0.06, mat(0x9fd8c9, { emissive: [0x54c8a8, 0xc8548a, 0x54a8c8, 0xc8a854][i], emissiveIntensity: 0.9 }), x, 1.85, -43.0);
      box(1.0, 0.3, 0.5, black, x, 1.05, -42.95);
    });
    roomLight(-42, 0x9fd8c9);
    // lab: bench, flasks, screen
    box(4.6, 0.14, 1.3, metal, 0, 1.15, -55.5); box(0.14, 1.15, 1.1, black, -2.1, 0.57, -55.5); box(0.14, 1.15, 1.1, black, 2.1, 0.57, -55.5);
    [-1.5, -0.7, 0.9, 1.7].forEach((x, i) => { cyl(0.17, 0.55, mat(0xa8c8c0, { emissive: [0x54c8a8, 0x83a598, 0xe0a458, 0xd3869b][i], emissiveIntensity: 0.65, transparent: true, opacity: 0.85 }), x, 1.5, -55.5); });
    box(1.9, 1.1, 0.08, black, 3.7, 3.0, -56.5); box(1.7, 0.92, 0.04, mat(0x24333a, { emissive: 0x83a598, emissiveIntensity: 0.6 }), 3.7, 3.0, -56.43);
    roomLight(-52, 0xbcd2d8);
    // hallway signs / frames
    for (let i = 0; i < 6; i++) { box(0.06, 1.1, 0.85, darkWood, i % 2 ? 4.78 : -4.78, 2.6, -6 - i * 8.4); box(0.04, 0.92, 0.68, i % 2 ? creamM : rust, i % 2 ? 4.74 : -4.74, 2.6, -6 - i * 8.4); }

    // guide cat silhouette (body, head, ears, tail)
    const cat = new THREE.Group(); scene.add(cat);
    const catM = mat(0x100d0b, { roughness: 0.95 });
    const bodyG = new THREE.SphereGeometry(0.34, 16, 12); disp.push(bodyG);
    const body = new THREE.Mesh(bodyG, catM); body.scale.set(1, 0.82, 1.35); body.position.y = 0.42; cat.add(body);
    const headG = new THREE.SphereGeometry(0.24, 16, 12); disp.push(headG);
    const head = new THREE.Mesh(headG, catM); head.position.set(0, 0.78, 0.42); cat.add(head);
    [-0.13, 0.13].forEach(x => { const eg = new THREE.ConeGeometry(0.09, 0.22, 8); disp.push(eg); const e = new THREE.Mesh(eg, catM); e.position.set(x, 1.02, 0.42); cat.add(e); });
    const tailG = new THREE.CylinderGeometry(0.045, 0.03, 0.85, 8); disp.push(tailG);
    const tail = new THREE.Mesh(tailG, catM); tail.position.set(0, 0.72, -0.52); tail.rotation.x = -0.8; cat.add(tail);
    const eyeM = mat(0xffc978, { emissive: 0xffb45e, emissiveIntensity: 2 });
    [-0.09, 0.09].forEach(x => { const eg = new THREE.SphereGeometry(0.028, 8, 8); disp.push(eg); const e = new THREE.Mesh(eg, eyeM); e.position.set(x, 0.82, 0.64); cat.add(e); });

    // camera keyframes: [progress, pos, look]
    const keys: [number, THREE.Vector3, THREE.Vector3][] = [
      [0, new THREE.Vector3(6.8, 3.1, 21.5), new THREE.Vector3(0.4, 2.7, 0)],
      [0.06, new THREE.Vector3(0, 2.1, 13.5), new THREE.Vector3(0, 2.2, 0)],
      [0.12, new THREE.Vector3(0, 2.0, 4.5), new THREE.Vector3(0, 2.0, -6)],
      [0.2, new THREE.Vector3(0.6, 2.1, -5.5), new THREE.Vector3(-2.4, 1.7, -10)],
      [0.34, new THREE.Vector3(0, 2.2, -15.5), new THREE.Vector3(0, 2.0, -22)],
      [0.5, new THREE.Vector3(-0.6, 2.1, -26.5), new THREE.Vector3(2.4, 1.5, -31)],
      [0.66, new THREE.Vector3(0, 2.1, -37.5), new THREE.Vector3(0, 1.7, -43.5)],
      [0.82, new THREE.Vector3(0, 2.2, -47.5), new THREE.Vector3(0, 2.0, -54)],
      [1, new THREE.Vector3(0, 2.4, -49.5), new THREE.Vector3(0, 2.2, -56)],
    ];
    const smooth = (t: number) => t * t * (3 - 2 * t);
    let mx = 0, my = 0, visible = true, raf = 0;
    const onMove = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", onMove, { passive: true });
    const io = new IntersectionObserver(en => { visible = en[0].isIntersecting; }); io.observe(canvas);
    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
    resize(); addEventListener("resize", resize);
    const pos = new THREE.Vector3(), look = new THREE.Vector3();
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      let a = keys[0], b = keys[keys.length - 1];
      for (let i = 0; i < keys.length - 1; i++) if (p >= keys[i][0] && p <= keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; break; }
      const span = Math.max(0.0001, b[0] - a[0]), f = smooth(Math.min(1, Math.max(0, (p - a[0]) / span)));
      pos.lerpVectors(a[1], b[1], f); look.lerpVectors(a[2], b[2], f);
      const sway = reduced ? 0 : Math.sin(t * 0.0006) * 0.14;
      camera.position.set(pos.x + mx * 0.9 + sway, pos.y - my * 0.55 + (reduced ? 0 : Math.sin(t * 0.0009) * 0.07), pos.z);
      camera.lookAt(look.x + mx * 1.4, look.y - my * 0.7, look.z);
      const open = smooth(Math.min(1, Math.max(0, (p - 0.045) / 0.06)));
      doorPivot.rotation.y = -open * 1.85;
      gateL.rotation.y = open * 0.9; gateR.rotation.y = -open * 0.9;
      // cat guides ahead of drone, sits at door at start
      const cz = p < 0.06 ? 2.6 : p > 0.9 ? -55.8 : pos.z - 5.2;
      cat.position.set(p < 0.06 ? 1.55 : Math.sin(p * 22) * 2.7, reduced ? 0 : Math.abs(Math.sin(t * 0.006)) * (p > 0.06 && p < 0.95 ? 0.09 : 0.015), cz);
      cat.scale.setScalar(0.82); cat.rotation.y = p < 0.06 ? 0.35 : Math.PI + Math.sin(p * 22) * 0.35;
      tail.rotation.z = reduced ? 0 : Math.sin(t * 0.004) * 0.35;
      warm.intensity = 62 + Math.sin(t * 0.002) * 8;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("pointermove", onMove); removeEventListener("resize", resize); disp.forEach(d => d.dispose()); renderer.dispose(); };
  }, []);
  return <canvas ref={ref} aria-hidden style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 0 }} />;
}
