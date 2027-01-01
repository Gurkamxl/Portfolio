"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/* The Engineer's Machine — the hero's 3D concept, tied to the work:
   an INTERFACE terminal talks to an API core, which reads a DATABASE
   cylinder and ships to a CLOUD node. Light pulses travel the lines
   in request order. Drag to rotate (inertia), click a node (raycast)
   or use the HTML chips beside it; the cursor carries a warm light.
   No box, no grid: the machine floats on its own plinth in the
   stage's negative space. Pauses off-screen / hidden tab, DPR-capped,
   reduced motion = one composed static frame, CSS poster fallback. */

export type MachineNode = "interface" | "api" | "database" | "cloud";

export default function EngineerMachine({ active, onSelect, pulse }: {
  active: MachineNode;
  onSelect: (n: MachineNode) => void;
  pulse: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const selectRef = useRef(onSelect);
  const pulseRef = useRef(pulse);
  const pulseAt = useRef(-10);
  const [ready, setReady] = useState(false);
  activeRef.current = active;
  selectRef.current = onSelect;

  useEffect(() => {
    if (pulse !== pulseRef.current) {
      pulseRef.current = pulse;
      pulseAt.current = performance.now() / 1000;
    }
  }, [pulse]);

  useEffect(() => {
    const wrap = wrapRef.current, cv = canvasRef.current;
    if (!wrap || !cv) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = matchMedia("(pointer: coarse)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch { return; /* poster stays */ }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse || innerWidth < 760 ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.shadowMap.enabled = !coarse;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, .1, 60);
    camera.position.set(0, 2.5, 9.6);
    camera.lookAt(0, .1, 0);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => { disposables.push(d); return d; };
    const std = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));

    scene.add(new THREE.AmbientLight(0xf2e8d5, .5));
    const key = new THREE.DirectionalLight(0xfff1d6, 2.6);
    key.position.set(4.5, 6, 5);
    key.castShadow = !coarse;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -4; key.shadow.camera.right = 4;
    key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xe8a33d, 1.4); rim.position.set(-5, 2, -4); scene.add(rim);
    const cursorLight = new THREE.PointLight(0xf0b95e, 10, 12, 1.9);
    cursorLight.position.set(2.5, 2.5, 3.5); scene.add(cursorLight);
    const coreLight = new THREE.PointLight(0xe8a33d, 9, 7, 1.9); scene.add(coreLight);

    const root = new THREE.Group(); scene.add(root);
    const spin = new THREE.Group(); root.add(spin);       // drag yaw
    const tilt = new THREE.Group(); spin.add(tilt);       // drag pitch + cursor lean

    const ink = std({ color: 0x2a2118, roughness: .42, metalness: .55 });
    const brass = std({ color: 0xc9973f, roughness: .3, metalness: .8, emissive: 0x4a2c05, emissiveIntensity: .35 });
    const cream = std({ color: 0xf2e8d5, roughness: .5, metalness: .12 });
    const rust = std({ color: 0xc2542a, roughness: .42, metalness: .35, emissive: 0x571f08, emissiveIntensity: .5 });
    const teal = std({ color: 0x4fae9b, roughness: .38, metalness: .3, emissive: 0x0e3a30, emissiveIntensity: .55 });

    const pickables: THREE.Object3D[] = [];
    const tag = (o: THREE.Object3D, node: MachineNode) => {
      o.traverse(c => { c.userData.node = node; if ((c as THREE.Mesh).isMesh) pickables.push(c); });
    };

    /* plinth: two stacked discs + brass rim, catches the shadow */
    const plinth = new THREE.Mesh(track(new THREE.CylinderGeometry(2.55, 2.75, .22, 56)), ink);
    plinth.position.y = -1.72; plinth.receiveShadow = true; tilt.add(plinth);
    const plinthTop = new THREE.Mesh(track(new THREE.CylinderGeometry(2.2, 2.35, .14, 56)),
      std({ color: 0x3a2d1e, roughness: .5, metalness: .45 }));
    plinthTop.position.y = -1.55; plinthTop.receiveShadow = true; tilt.add(plinthTop);
    const rimRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.55, .028, 10, 96)), brass);
    rimRing.rotation.x = Math.PI / 2; rimRing.position.y = -1.61; tilt.add(rimRing);

    /* ---- INTERFACE: terminal slab, screen with code lines, prompt ---- */
    const iface = new THREE.Group(); iface.position.set(-1.72, -.35, .72); iface.rotation.y = .5;
    const slab = new THREE.Mesh(track(new THREE.BoxGeometry(1.34, 1.62, .14)), ink);
    slab.castShadow = true; iface.add(slab);
    const screenMat = std({ color: 0x171310, roughness: .25, metalness: .2, emissive: 0x241608, emissiveIntensity: .8 });
    const screen = new THREE.Mesh(track(new THREE.BoxGeometry(1.14, 1.34, .03)), screenMat);
    screen.position.z = .085; iface.add(screen);
    const lineCols = [0xe8a33d, 0xf2e8d5, 0x4fae9b, 0xf2e8d5, 0xc2542a, 0xf2e8d5];
    const codeLines: THREE.Mesh[] = [];
    lineCols.forEach((c, i) => {
      const w = [.62, .86, .5, .78, .42, .66][i];
      const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, .055, .012)),
        std({ color: c, roughness: .4, emissive: c, emissiveIntensity: .85 }));
      m.position.set(-.48 + w / 2, .48 - i * .17, .11);
      iface.add(m); codeLines.push(m);
    });
    const prompt = new THREE.Mesh(track(new THREE.BoxGeometry(.16, .07, .012)),
      std({ color: 0xf7ead2, emissive: 0xf7ead2, emissiveIntensity: 1.4 }));
    prompt.position.set(-.4, -.56, .11); iface.add(prompt);
    const stand = new THREE.Mesh(track(new THREE.CylinderGeometry(.07, .16, .62, 20)), brass);
    stand.position.set(0, -1.12, -.05); iface.add(stand);
    tilt.add(iface); tag(iface, "interface");

    /* ---- API core: faceted amber heart in a brass instrument ring ---- */
    const api = new THREE.Group(); api.position.set(0, .28, 0);
    const coreMat = std({ color: 0xe8a33d, roughness: .28, metalness: .25, emissive: 0xc2542a, emissiveIntensity: 1.1, flatShading: true });
    const core = new THREE.Mesh(track(new THREE.IcosahedronGeometry(.58, 0)), coreMat);
    core.castShadow = true; api.add(core);
    const coreEdges = new THREE.LineSegments(track(new THREE.EdgesGeometry(core.geometry)),
      track(new THREE.LineBasicMaterial({ color: 0xfff3da, transparent: true, opacity: .85 })));
    api.add(coreEdges);
    const ring1 = new THREE.Mesh(track(new THREE.TorusGeometry(.98, .035, 12, 96)), brass);
    ring1.rotation.x = 1.25; ring1.rotation.z = .3; api.add(ring1);
    const ring2 = new THREE.Mesh(track(new THREE.TorusGeometry(1.14, .02, 10, 96)), rust);
    ring2.rotation.x = 1.85; ring2.rotation.z = -.5; api.add(ring2);
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(.06, .1, 1.05, 16)), ink);
    post.position.y = -1.15; api.add(post);
    tilt.add(api); tag(api, "api");
    coreLight.position.copy(api.position);

    /* ---- DATABASE: stacked cylinder discs with brass bands ---- */
    const db = new THREE.Group(); db.position.set(1.78, -.62, .55);
    const dbMat = std({ color: 0x8a4a2a, roughness: .38, metalness: .45, emissive: 0x3a1806, emissiveIntensity: .45 });
    for (let i = 0; i < 3; i++) {
      const disc = new THREE.Mesh(track(new THREE.CylinderGeometry(.62, .62, .34, 40)), i === 1 ? rust : dbMat);
      disc.position.y = i * .4; disc.castShadow = true; db.add(disc);
      const band = new THREE.Mesh(track(new THREE.TorusGeometry(.62, .022, 8, 56)), brass);
      band.rotation.x = Math.PI / 2; band.position.y = i * .4 + .17; db.add(band);
    }
    const dbTop = new THREE.Mesh(track(new THREE.CylinderGeometry(.4, .5, .12, 32)), cream);
    dbTop.position.y = 1.02; db.add(dbTop);
    tilt.add(db); tag(db, "database");

    /* ---- CLOUD: soft merged spheres on a brass stem, teal signal ---- */
    const cloud = new THREE.Group(); cloud.position.set(1.15, 1.72, -.72);
    const cloudMat = std({ color: 0xf7efdb, roughness: .55, metalness: .05, emissive: 0x4fae9b, emissiveIntensity: .16 });
    [[0, 0, 0, .52], [-.48, -.1, .05, .38], [.48, -.08, -.02, .42], [.08, .3, -.08, .4], [-.15, -.22, .22, .34]]
      .forEach(([x, y, z, r]) => {
        const s = new THREE.Mesh(track(new THREE.SphereGeometry(r, 28, 22)), cloudMat);
        s.position.set(x, y, z); s.scale.y = .78; s.castShadow = true; cloud.add(s);
      });
    const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(.09, 18, 14)),
      std({ color: 0x4fae9b, emissive: 0x4fae9b, emissiveIntensity: 1.6, roughness: .3 }));
    beacon.position.set(.08, .62, -.08); cloud.add(beacon);
    tilt.add(cloud); tag(cloud, "cloud");

    /* ---- light lines: interface -> api -> database, api -> cloud ---- */
    const anchors: Record<MachineNode, THREE.Vector3> = {
      interface: new THREE.Vector3(-1.35, .15, .72),
      api: new THREE.Vector3(0, .28, 0),
      database: new THREE.Vector3(1.62, .05, .55),
      cloud: new THREE.Vector3(1.15, 1.45, -.72),
    };
    const links: { from: MachineNode; to: MachineNode; curve: THREE.QuadraticBezierCurve3;
      mat: THREE.LineBasicMaterial; pulses: THREE.Mesh[] }[] = [];
    const linkDefs: [MachineNode, MachineNode, number][] = [
      ["interface", "api", .55], ["api", "database", .4], ["api", "cloud", .5],
    ];
    linkDefs.forEach(([from, to, lift]) => {
      const a = anchors[from], b = anchors[to];
      const mid = a.clone().add(b).multiplyScalar(.5); mid.y += lift;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const geo = track(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)));
      const mat = track(new THREE.LineBasicMaterial({ color: 0xe8a33d, transparent: true, opacity: .4 }));
      tilt.add(new THREE.Line(geo, mat));
      const pulses: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const p = new THREE.Mesh(track(new THREE.SphereGeometry(.045, 12, 10)),
          std({ color: 0xf7ead2, emissive: 0xe8a33d, emissiveIntensity: 1.8, roughness: .3 }));
        tilt.add(p); pulses.push(p);
      }
      links.push({ from, to, curve, mat, pulses });
    });

    /* sparse dust */
    const dustN = 90, pos = new Float32Array(dustN * 3);
    for (let i = 0; i < dustN; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(2.9 + Math.random() * 1.1);
      pos.set([v.x, v.y * .7, v.z - .4], i * 3);
    }
    const dustGeo = track(new THREE.BufferGeometry());
    dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(dustGeo, track(new THREE.PointsMaterial({
      color: 0xe8a33d, size: .035, transparent: true, opacity: .5, depthWrite: false })));
    tilt.add(dust);

    /* click shock ring on the plinth */
    const shockMat = track(new THREE.MeshBasicMaterial({ color: 0xf7ead2, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    const shock = new THREE.Mesh(track(new THREE.RingGeometry(.96, 1, 72)), shockMat);
    shock.rotation.x = -Math.PI / 2; shock.position.y = -1.46; tilt.add(shock);

    const nodeGroups: Record<MachineNode, THREE.Group> = { interface: iface, api, database: db, cloud };
    const nodeBaseY: Record<MachineNode, number> = {
      interface: iface.position.y, api: api.position.y, database: db.position.y, cloud: cloud.position.y };

    const resize = () => {
      const w = wrap.clientWidth || 320, h = wrap.clientHeight || w;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      if (reduced) renderer.render(scene, camera);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(wrap);

    /* interaction: drag rotate w/ inertia, click = raycast select,
       cursor carries the warm light + a gentle lean */
    let yaw = -.32, pitch = .06, yawV = 0, dragging = false, dragDist = 0;
    let lastPX = 0, lastPY = 0, downX = 0, downY = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const onDown = (e: PointerEvent) => {
      dragging = true; dragDist = 0; lastPX = downX = e.clientX; lastPY = downY = e.clientY;
      wrap.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      tx = Math.max(-1, Math.min(1, (e.clientX / innerWidth) * 2 - 1));
      ty = Math.max(-1, Math.min(1, (e.clientY / innerHeight) * 2 - 1));
      if (!dragging) return;
      const dx = e.clientX - lastPX, dy = e.clientY - lastPY;
      lastPX = e.clientX; lastPY = e.clientY;
      dragDist += Math.abs(dx) + Math.abs(dy);
      yaw += dx * .008; yawV = dx * .008;
      pitch = Math.max(-.28, Math.min(.42, pitch + dy * .004));
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (dragDist < 7) {
        const r = wrap.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(pickables, false)[0];
        const node = hit?.object.userData.node as MachineNode | undefined;
        if (node) { selectRef.current(node); pulseAt.current = performance.now() / 1000; }
      }
    };
    if (!reduced) {
      wrap.addEventListener("pointerdown", onDown);
      addEventListener("pointermove", onMove, { passive: true });
      addEventListener("pointerup", onUp);
    }
    const onPulse = () => { pulseAt.current = performance.now() / 1000; };
    addEventListener("gs-pulse", onPulse);

    let raf = 0, running = false, visible = true, lastT = performance.now(), t = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const now = performance.now();
      const dt = Math.min(.05, Math.max(1 / 240, (now - lastT) / 1000)); lastT = now;
      t += dt;
      const a = 1 - Math.exp(-6.5 * dt);
      cx += (tx - cx) * a; cy += (ty - cy) * a;
      if (!dragging) { yaw += yawV; yawV *= Math.exp(-2.6 * dt); yaw += dt * .07; }
      spin.rotation.y = yaw;
      tilt.rotation.x = pitch + cy * .07;
      tilt.rotation.z = cx * -.025;
      root.position.y = Math.sin(t * .85) * .05;
      cursorLight.position.set(cx * 4.2, 2.6 - cy * 2.4, 3.6);
      /* node life */
      const act = activeRef.current;
      (Object.keys(nodeGroups) as MachineNode[]).forEach((n, i) => {
        const g = nodeGroups[n], on = n === act;
        const target = on ? 1.09 : 1;
        const s = g.scale.x + (target - g.scale.x) * (1 - Math.exp(-9 * dt));
        g.scale.setScalar(s);
        g.position.y = nodeBaseY[n] + Math.sin(t * 1.15 + i * 1.7) * .035 + (on ? .07 : 0);
      });
      core.rotation.y = t * .55; core.rotation.z = Math.sin(t * .4) * .22;
      coreEdges.rotation.copy(core.rotation);
      ring1.rotation.z = .3 + t * .34; ring2.rotation.z = -.5 - t * .24;
      const breathe = 1 + Math.sin(t * 1.8) * .05;
      core.scale.setScalar(breathe); coreEdges.scale.setScalar(breathe);
      coreLight.intensity = (act === "api" ? 14 : 9) + Math.sin(t * 1.8) * 2.2;
      screenMat.emissiveIntensity = act === "interface" ? 1.5 : .8;
      prompt.visible = Math.floor(t * 1.6) % 2 === 0;
      beacon.scale.setScalar(1 + Math.sin(t * 3.2) * .3);
      cloud.rotation.y = Math.sin(t * .3) * .14;
      db.rotation.y = t * (act === "database" ? .5 : .14);
      dust.rotation.y = t * .03;
      links.forEach((l, li) => {
        const hot = l.from === act || l.to === act;
        l.mat.opacity += ((hot ? .95 : .34) - l.mat.opacity) * (1 - Math.exp(-8 * dt));
        const speed = hot ? .34 : .15;
        l.pulses.forEach((p, pi) => {
          const u = (t * speed + pi / 3 + li * .19) % 1;
          p.position.copy(l.curve.getPoint(u));
          const s = (hot ? 1.5 : 1) * (0.55 + Math.sin(u * Math.PI) * .7);
          p.scale.setScalar(s);
        });
      });
      const pk = (now / 1000 - pulseAt.current) / .85;
      if (pk >= 0 && pk < 1) {
        const e = 1 - Math.pow(1 - pk, 3);
        shock.scale.setScalar(.8 + e * 2.1);
        shockMat.opacity = (1 - pk) * .7;
      } else shockMat.opacity = 0;
      renderer.render(scene, camera);
    };
    const start = () => {
      if (running || reduced) return;
      running = true; lastT = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const io = new IntersectionObserver(es => {
      visible = es[0]?.isIntersecting ?? true;
      if (visible && !document.hidden) start(); else stop();
    }, { rootMargin: "80px" });
    io.observe(wrap);
    const onVis = () => { if (document.hidden) stop(); else if (visible) start(); };
    document.addEventListener("visibilitychange", onVis);

    if (reduced) { spin.rotation.y = -.32; tilt.rotation.x = .06; renderer.render(scene, camera); }
    setReady(true);

    return () => {
      stop(); io.disconnect(); ro.disconnect();
      wrap.removeEventListener("pointerdown", onDown);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      removeEventListener("gs-pulse", onPulse);
      document.removeEventListener("visibilitychange", onVis);
      disposables.forEach(d => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, []);

  return (
    <span ref={wrapRef} className={`em-wrap${ready ? " em-ready" : ""}`} aria-hidden>
      <span className="em-poster" />
      <canvas ref={canvasRef} className="em-canvas" />
    </span>
  );
}
