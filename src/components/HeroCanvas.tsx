"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* GS monogram sculpture centred behind the name: brass G arc +
   cream S tube. Slow sway, pointer parallax, scroll drift. Lazy,
   DPR-capped, pauses off-screen/hidden, disposed on unmount. */
export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); }
    catch { return; } /* no WebGL: contours + ghost word still carry the hero */
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, .1, 100); camera.position.set(0, 0, 12);
    const group = new THREE.Group(); scene.add(group);

    // GS monogram sculpture: G = open brass arc + crossbar,
    // S = cream tube swept along an S curve, interlocked centre.
    const brass = new THREE.MeshStandardMaterial({ color: 0xc98f3d, roughness: .32, metalness: .85, transparent: true, opacity: .8 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xe9dcc2, roughness: .45, metalness: .25, transparent: true, opacity: .74 });
    const gArc = new THREE.Mesh(new THREE.TorusGeometry(1.55, .17, 20, 90, Math.PI * 1.55), brass);
    gArc.rotation.z = Math.PI * .72;
    const gBar = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 1.15, 16), brass);
    gBar.rotation.z = Math.PI / 2; gBar.position.set(.85, -.08, 0);
    const sCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(.62, 1.05, .35), new THREE.Vector3(-.15, 1.28, .42),
      new THREE.Vector3(-.68, .72, .3), new THREE.Vector3(-.1, .12, .48),
      new THREE.Vector3(.62, -.28, .3), new THREE.Vector3(.55, -.95, .42),
      new THREE.Vector3(-.35, -1.22, .35), new THREE.Vector3(-.78, -.82, .3)]);
    const sTube = new THREE.Mesh(new THREE.TubeGeometry(sCurve, 90, .145, 14, false), cream);
    group.add(gArc, gBar, sTube);

    scene.add(new THREE.AmbientLight(0xf2e8d5, .55));
    const key = new THREE.DirectionalLight(0xf5d9a8, 2.4); key.position.set(6, 5, 7); scene.add(key);
    const fill = new THREE.DirectionalLight(0x8a97a8, .7); fill.position.set(-7, -2, 5); scene.add(fill);

    let px = 0, py = 0, tx = 0, ty = 0, visible = true, raf = 0, boost = 0, pulse = 0, lastX = 0;
    /* cursor drives the sculpture: full -1..1 across the hero, only while hero is on screen */
    const move = (e: PointerEvent) => { if (scrollY > innerHeight * .9) { tx = 0; ty = 0; return; }
      tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
      boost = Math.min(2.2, boost + Math.abs(e.clientX - lastX) / 900); lastX = e.clientX; };
    addEventListener("pointermove", move, { passive: true });
    const onPulse = () => { pulse = 1; };
    addEventListener("gs-pulse", onPulse);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);
    const resize = () => { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      const mobile = w < 760;
      group.scale.setScalar(mobile ? .82 : 1.18);
      group.position.x = 0; // big, centred behind the name
      group.position.y = mobile ? .55 : .42; };
    resize(); addEventListener("resize", resize);

    const clock = new THREE.Clock();
    const draw = () => {
      if (!visible || document.hidden) { raf = window.setTimeout(draw, 300) as unknown as number; return; }
      raf = requestAnimationFrame(draw);
      const t = clock.getElapsedTime(), sp = Math.min(1, scrollY / Math.max(1, innerHeight * .85));
      px += (tx - px) * .14; py += (ty - py) * .14;
      group.rotation.y = (reduced ? -.18 : -.18 + Math.sin(t * .34) * .16) + px * 1.5 + sp * .3 + boost * .35;
      const sc = (innerWidth < 760 ? .82 : 1.18) * (1 + pulse * .12 + Math.sin(t * .6) * .015); group.scale.setScalar(sc);
      boost *= .96; pulse *= .94;
      group.rotation.x = .12 + py * .95 + sp * .08;
      group.rotation.z = -.14 + Math.sin(t * .22) * .03 - px * .3 - sp * .22;
      const baseY = innerWidth < 760 ? .55 : .42;
      group.position.y = baseY + Math.sin(t * .5) * .045 - py * .7 - sp * .6;
      group.position.x = px * 1.05 + sp * .4;
      brass.opacity = .8 - sp * .62; cream.opacity = .74 - sp * .58;
      key.intensity = 2.4 + Math.sin(t * .8) * .55; key.position.set(6 + px * 7, 5 - py * 6, 7);
      renderer.render(scene, camera);
      if (reduced) cancelAnimationFrame(raf);
    };
    draw();
    return () => { cancelAnimationFrame(raf); clearTimeout(raf); io.disconnect();
      removeEventListener("pointermove", move); removeEventListener("gs-pulse", onPulse); removeEventListener("resize", resize);
      scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach(x => x.dispose()); else mat?.dispose?.(); });
      renderer.dispose(); };
  }, []);
  return <canvas ref={ref} className="h2-canvas" aria-hidden />;
}
