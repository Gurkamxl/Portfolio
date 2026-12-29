"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Conceptual 3D, no logo: a product orbit. One glowing core (the
   product) with three tilted rings around it — database, interface,
   motion — nodes travelling each ring, lines tying them to the core.
   Cursor tilts the whole system; scroll scatters it away. */
export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); }
    catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, .1, 100); camera.position.set(0, 0, 13);
    const group = new THREE.Group(); scene.add(group);

    const mats: THREE.Material[] = [];
    const mat = (color: number, opacity: number, wire = false) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness: .38, metalness: .55, transparent: true, opacity, wireframe: wire });
      mats.push(m); return m;
    };
    /* core: solid amber heart inside a cream wireframe shell */
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(.62, 1), mat(0xe8a33d, .92));
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 1), mat(0xf2e8d5, .5, true));
    group.add(core, shell);

    /* three rings, each with travelling nodes */
    const RINGS = [
      { r: 2.05, color: 0xc2542a, tilt: [1.15, 0, .35], nodes: 3, speed: .55 },
      { r: 2.75, color: 0xf2e8d5, tilt: [1.45, .4, -.5], nodes: 4, speed: -.38 },
      { r: 3.45, color: 0x8ec07c, tilt: [.95, -.5, .9], nodes: 3, speed: .26 },
    ];
    const ringGroups: { g: THREE.Group; nodes: THREE.Mesh[]; r: number; speed: number; phase: number }[] = [];
    const linePts: number[] = [];
    RINGS.forEach((ring, ri) => {
      const g = new THREE.Group();
      g.rotation.set(ring.tilt[0], ring.tilt[1], ring.tilt[2]);
      const torus = new THREE.Mesh(new THREE.TorusGeometry(ring.r, .022, 10, 140), mat(ring.color, .75));
      g.add(torus);
      const nodes: THREE.Mesh[] = [];
      for (let i = 0; i < ring.nodes; i++) {
        const node = i % 2
          ? new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .3), mat(ring.color, .95))
          : new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 16), mat(ring.color, .95));
        nodes.push(node); g.add(node);
      }
      group.add(g);
      ringGroups.push({ g, nodes, r: ring.r, speed: ring.speed, phase: ri * 2.1 });
      linePts.push(0, 0, 0, ring.r, 0, 0, 0, 0, 0, -ring.r * .7, ring.r * .7, 0);
    });
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
    const lineMat = new THREE.LineBasicMaterial({ color: 0xe8a33d, transparent: true, opacity: .28 });
    mats.push(lineMat);
    group.add(new THREE.LineSegments(lineGeo, lineMat));

    scene.add(new THREE.AmbientLight(0xf2e8d5, .6));
    const key = new THREE.DirectionalLight(0xf5d9a8, 2.4); key.position.set(6, 5, 7); scene.add(key);
    const fill = new THREE.DirectionalLight(0xc2542a, .8); fill.position.set(-7, -3, 5); scene.add(fill);

    let px = 0, py = 0, tx = 0, ty = 0, visible = true, raf = 0, pulse = 0;
    const move = (e: PointerEvent) => { if (scrollY > innerHeight * .9) { tx = 0; ty = 0; return; }
      tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; };
    addEventListener("pointermove", move, { passive: true });
    const onPulse = () => { pulse = 1; };
    addEventListener("gs-pulse", onPulse);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);
    const resize = () => { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize(); addEventListener("resize", resize);

    const clock = new THREE.Clock();
    const draw = () => {
      if (!visible || document.hidden) { raf = window.setTimeout(draw, 300) as unknown as number; return; }
      raf = requestAnimationFrame(draw);
      const t = reduced ? 2.4 : clock.getElapsedTime();
      const sp = Math.min(1, scrollY / Math.max(1, innerHeight * .85));
      px += (tx - px) * .07; py += (ty - py) * .07;
      const base = innerWidth < 760 ? .72 : 1.02;
      group.scale.setScalar(base * (1 + pulse * .1 + Math.sin(t * .7) * .012) * (1 - sp * .25));
      group.rotation.y = -.25 + Math.sin(t * .18) * .22 + px * 1.05 + sp * .5;
      group.rotation.x = .18 + py * .7 + sp * .15;
      group.rotation.z = -.06 - px * .18 - sp * .2;
      group.position.y = (innerWidth < 760 ? .5 : .38) + Math.sin(t * .55) * .06 - py * .55 - sp * .8;
      group.position.x = px * .85 + sp * .5;
      core.rotation.y = t * .5; core.rotation.x = t * .32;
      shell.rotation.y = -t * .28; shell.rotation.z = t * .18;
      ringGroups.forEach(({ g, nodes, r, speed, phase }) => {
        g.rotation.z += speed * .0035;
        nodes.forEach((node, i) => {
          const a = phase + t * speed + (i / nodes.length) * Math.PI * 2;
          node.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
          node.rotation.x = t * .8 + i; node.rotation.y = t * .6;
        });
      });
      const fade = 1 - sp * .85;
      mats.forEach(m => { const mm = m as THREE.MeshStandardMaterial;
        mm.opacity = Math.min(mm.opacity, .95) * 1; });
      group.traverse(o => { const mesh = o as THREE.Mesh;
        const mm = mesh.material as THREE.MeshStandardMaterial | undefined;
        if (mm && "opacity" in mm) mm.opacity = Math.max(0, (mm.userData.base ?? (mm.userData.base = mm.opacity)) * fade); });
      pulse *= .94;
      key.position.set(6 + px * 7, 5 - py * 6, 7);
      renderer.render(scene, camera);
      if (reduced) cancelAnimationFrame(raf);
    };
    draw();
    return () => { cancelAnimationFrame(raf); clearTimeout(raf); io.disconnect();
      removeEventListener("pointermove", move); removeEventListener("gs-pulse", onPulse); removeEventListener("resize", resize);
      scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose?.();
        const mm = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mm)) mm.forEach(x => x.dispose()); else mm?.dispose?.(); });
      renderer.dispose(); };
  }, []);
  return <canvas ref={ref} className="h2-canvas" aria-hidden />;
}
