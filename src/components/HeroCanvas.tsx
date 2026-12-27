"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* One big soft core behind the centred name: faceted charcoal sphere,
   amber wire skin, two slow rings, sparse dust. Lazy, DPR-capped,
   pauses off-screen/hidden, disposed on unmount. */
export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 100); camera.position.set(0, 0, 11);
    const group = new THREE.Group(); scene.add(group);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.32, 3),
      new THREE.MeshStandardMaterial({ color: 0x2b241c, roughness: .42, metalness: .55, flatShading: true, transparent: true, opacity: .92 }));
    const skin = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.4, 2),
      new THREE.MeshBasicMaterial({ color: 0xe8a33d, wireframe: true, transparent: true, opacity: .2 }));
    const heart = new THREE.Mesh(
      new THREE.IcosahedronGeometry(.85, 1),
      new THREE.MeshStandardMaterial({ color: 0xc2542a, emissive: 0x7a2c12, roughness: .35, flatShading: true }));
    group.add(core, skin, heart);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf2e8d5, transparent: true, opacity: .13 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.15, .014, 8, 160), ringMat);
    ring1.rotation.set(1.25, 0, .35);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.6, .011, 8, 160),
      new THREE.MeshBasicMaterial({ color: 0xc2542a, transparent: true, opacity: .18 }));
    ring2.rotation.set(1.65, .4, -.2);
    group.add(ring1, ring2);

    const sats = [0xe8a33d, 0xc2542a, 0xf2e8d5].map((c, i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.11 - i * .02, 1),
        new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .55, flatShading: true }));
      group.add(m); return m; });
    const N = innerWidth < 640 ? 160 : 320, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const r = 4.6 + Math.random() * 3.4, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th); pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * .62; pos[i * 3 + 2] = r * Math.cos(ph) - 1; }
    const pgeo = new THREE.BufferGeometry(); pgeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(pgeo, new THREE.PointsMaterial({ color: 0xe8a33d, size: .035, transparent: true, opacity: .55 }));
    scene.add(dust);

    scene.add(new THREE.AmbientLight(0xf2e8d5, .75));
    const key = new THREE.PointLight(0xe8a33d, 60, 30); key.position.set(5, 4, 6); scene.add(key);
    const rim = new THREE.PointLight(0xc2542a, 36, 30); rim.position.set(-6, -3, 4); scene.add(rim);

    let px = 0, py = 0, tx = 0, ty = 0, visible = true, raf = 0;
    const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth - .5) * .55; ty = (e.clientY / innerHeight - .5) * .4; };
    addEventListener("pointermove", move, { passive: true });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);
    const resize = () => { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      const s = w < 640 ? .78 : 1; group.scale.setScalar(s); };
    resize(); addEventListener("resize", resize);

    const clock = new THREE.Clock();
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden) return;
      const t = clock.getElapsedTime(), sp = Math.min(1, scrollY / Math.max(1, innerHeight));
      px += (tx - px) * .045; py += (ty - py) * .045;
      group.rotation.y = (reduced ? .3 : t * .17) + px + sp * .55;
      group.rotation.x = py * .6 + sp * .18;
      group.position.y = -.18 + Math.sin(t * .8) * .13 + sp * 1.15;
      heart.rotation.y = -t * .45; heart.scale.setScalar(1 + Math.sin(t * 2.4) * .13);
      (skin.material as THREE.MeshBasicMaterial).opacity = .16 + Math.sin(t * 1.8) * .07;
      ring1.rotation.z = .35 + t * .14; ring1.rotation.x = 1.25 + Math.sin(t * .6) * .22;
      ring2.rotation.z = -.2 - t * .1; ring2.rotation.y = .4 + Math.cos(t * .5) * .3;
      sats.forEach((m, i) => { const a = t * (.55 + i * .22) + i * 2.1, r = 3.15 + i * .28;
        m.position.set(Math.cos(a) * r, Math.sin(a * 1.3) * .85, Math.sin(a) * r * .45);
        m.rotation.x = t * 1.4; m.rotation.y = t * 1.1; });
      dust.rotation.y = t * .045; dust.rotation.x = Math.sin(t*.3)*.05;
      (core.material as THREE.Material).opacity = .92 - sp * .45;
      renderer.render(scene, camera);
      if (reduced) cancelAnimationFrame(raf);
    };
    draw();
    return () => { cancelAnimationFrame(raf); io.disconnect();
      removeEventListener("pointermove", move); removeEventListener("resize", resize);
      scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach(x => x.dispose()); else mat?.dispose?.(); });
      renderer.dispose(); };
  }, []);
  return <canvas ref={ref} className="h-canvas" aria-hidden />;
}
