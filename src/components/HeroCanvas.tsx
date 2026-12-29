"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Conceptual 3D for the shipping log: the product stack itself.
   Four slabs — database, api, interface, motion — each split
   light-top / dark-side like the hero zones. A packet cube travels
   through the stack; cursor tilts it; hovering a log row lifts the
   matching slab. No logo, no orbit rings. */
const SLABS = [
  { accent: 0x2b4bff },
  { accent: 0xc8f169 },
  { accent: 0xf6f1e7 },
  { accent: 0x2b4bff },
];

export default function HeroCanvas({ active }: { active: number | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef<number | null>(active);
  activeRef.current = active;

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); }
    catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.25 : 1.5));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
    camera.position.set(0, 2.6, 9.2); camera.lookAt(0, 0, 0);
    const group = new THREE.Group(); scene.add(group);

    const disposables: { dispose: () => void }[] = [];
    const std = (color: number, roughness = .42, metalness = .18) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      disposables.push(m); return m;
    };
    const ink = std(0x1b1f28, .5, .25);
    const paper = std(0xf6f1e7, .62, .05);
    const darkBase = std(0x0d0f14, .55, .2);

    const slabs: THREE.Group[] = [];
    SLABS.forEach((s, i) => {
      const g = new THREE.Group();
      const geo = new THREE.BoxGeometry(3.55 - i * .16, .4, 2.25 - i * .1);
      disposables.push(geo);
      /* light top, dark sides: the dark/light duality in one object */
      const slab = new THREE.Mesh(geo, [ink, ink, paper, darkBase, ink, ink]);
      g.add(slab);
      const edgeGeo = new THREE.EdgesGeometry(geo);
      const edgeMat = new THREE.LineBasicMaterial({ color: 0xf6f1e7, transparent: true, opacity: .38 });
      disposables.push(edgeGeo, edgeMat);
      g.add(new THREE.LineSegments(edgeGeo, edgeMat));
      const stripGeo = new THREE.BoxGeometry(3.55 - i * .16, .09, .05);
      disposables.push(stripGeo);
      const strip = new THREE.Mesh(stripGeo, std(s.accent, .3, .1));
      strip.position.set(0, -.08, (2.25 - i * .1) / 2 + .01);
      g.add(strip);
      /* corner posts tying the stack together */
      [-1.62, 1.62].forEach(x => {
        const postGeo = new THREE.BoxGeometry(.07, .62, .07);
        disposables.push(postGeo);
        const post = new THREE.Mesh(postGeo, std(0x8a8f9a, .35, .6));
        post.position.set(x * (1 - i * .045), .28, .92 - i * .05);
        g.add(post);
      });
      g.position.y = -1.08 + i * .72;
      g.rotation.y = (i % 2 ? -1 : 1) * .07;
      group.add(g); slabs.push(g);
    });

    /* packet: one glowing cube travelling up through the stack */
    const packetGeo = new THREE.BoxGeometry(.3, .3, .3);
    disposables.push(packetGeo);
    const packet = new THREE.Mesh(packetGeo, std(0xc8f169, .25, .1));
    group.add(packet);
    const packetLight = new THREE.PointLight(0xc8f169, 6, 5);
    group.add(packetLight);

    /* faint dot grid behind, like the terminal blueprint */
    const dotPts: number[] = [];
    for (let x = -4; x <= 4; x += .8) for (let y = -2.2; y <= 2.2; y += .8) dotPts.push(x, y, -2.4);
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.Float32BufferAttribute(dotPts, 3));
    const dotMat = new THREE.PointsMaterial({ color: 0xf6f1e7, size: .035, transparent: true, opacity: .35 });
    disposables.push(dotGeo, dotMat);
    group.add(new THREE.Points(dotGeo, dotMat));

    scene.add(new THREE.AmbientLight(0xf6f1e7, .85));
    const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(5, 7, 6); scene.add(key);
    const cobalt = new THREE.PointLight(0x2b4bff, 14, 14); cobalt.position.set(-6, 2, 4); scene.add(cobalt);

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
      const w = cv.clientWidth || 320, h = cv.clientHeight || 160;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv);

    const clock = new THREE.Clock();
    const render = (t: number) => {
      px += (tx - px) * .07; py += (ty - py) * .07;
      const sp = Math.min(1, scrollY / Math.max(1, innerHeight));
      group.rotation.y = -.42 + Math.sin(t * .35) * .14 + px * .55 + sp * .35;
      group.rotation.x = .12 + py * .3;
      group.position.y = Math.sin(t * .8) * .05 - sp * .5;
      group.scale.setScalar((innerWidth < 640 ? .82 : 1) * (1 + pulse * .06));
      slabs.forEach((g, i) => {
        const lift = activeRef.current === i ? .22 : 0;
        g.position.y = -1.08 + i * .72 + Math.sin(t * 1.15 + i * .9) * .045 + lift;
        g.position.x = Math.sin(t * .6 + i * 1.3) * .07 + (activeRef.current === i ? .18 : 0);
        g.rotation.y = (i % 2 ? -1 : 1) * .07 + Math.sin(t * .45 + i) * .05 + px * .12;
      });
      const pt = (t % 3.2) / 3.2;
      packet.position.set(Math.sin(pt * Math.PI * 2) * 1.15, -1.55 + pt * 3.3, 1.05);
      packet.rotation.set(t * 2.2, t * 1.7, 0);
      packet.scale.setScalar(.75 + Math.sin(pt * Math.PI) * .55 + pulse * .4);
      packetLight.position.copy(packet.position);
      cobalt.position.set(-6 + px * 4, 2 - py * 3, 4);
      pulse *= .94;
      renderer.render(scene, camera);
    };
    const draw = () => {
      if (!visible || document.hidden) { timer = window.setTimeout(draw, 300); return; }
      raf = requestAnimationFrame(draw);
      render(clock.getElapsedTime());
    };
    if (reduced) render(1.6); else draw();

    return () => {
      cancelAnimationFrame(raf); clearTimeout(timer); io.disconnect(); ro.disconnect();
      removeEventListener("pointermove", move); removeEventListener("gs-pulse", onPulse);
      disposables.forEach(d => d.dispose());
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} className="nh-3d-canvas" aria-hidden />;
}
