"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/* GS-01 orbit core — the engineer's instrument.
   A glass icosahedron shell around a hot amber core, three thin
   instrument rings with satellite nodes, sparse dust. No box, no
   frame: it floats in the stage's negative space.
   Cursor tilts it (damped, no setState per frame), idle rotation
   never stops while visible, click / gs-pulse sends a shock ring.
   Pauses off-screen (IntersectionObserver) and when the tab hides;
   reduced motion renders one static frame; the CSS poster behind
   the canvas is the fallback if WebGL is unavailable. */
export default function OrbitCore({ pulse }: { pulse: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pulseRef = useRef(pulse);
  const pulseAt = useRef(-10);
  const [ready, setReady] = useState(false);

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
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 60);
    camera.position.set(0, .35, 8.4);
    camera.lookAt(0, 0, 0);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => { disposables.push(d); return d; };

    scene.add(new THREE.AmbientLight(0xf2e8d5, .55));
    const key = new THREE.DirectionalLight(0xfff1d6, 2.4); key.position.set(4, 5, 6); scene.add(key);
    const rim = new THREE.DirectionalLight(0xe8a33d, 1.5); rim.position.set(-5, -2, -4); scene.add(rim);
    const coreLight = new THREE.PointLight(0xe8a33d, 14, 9, 1.8); scene.add(coreLight);
    const tealKiss = new THREE.PointLight(0x4fae9b, 4, 10, 2); tealKiss.position.set(-3.4, 2.2, 2.6); scene.add(tealKiss);

    const root = new THREE.Group(); scene.add(root);
    const tilt = new THREE.Group(); root.add(tilt);

    /* glass shell — physical material, amber-tinted, faceted */
    const glass = track(new THREE.MeshPhysicalMaterial({
      color: 0xf5c877, metalness: 0, roughness: .12,
      transparent: true, opacity: .58, flatShading: true,
      clearcoat: .8, clearcoatRoughness: .25,
      emissive: 0x3a1c04, emissiveIntensity: .35,
    }));
    const shell = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.18, 1)), glass);
    tilt.add(shell);
    /* facet edges so the glass reads as a cut instrument, not a blob */
    const edges = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(shell.geometry, 12)),
      track(new THREE.LineBasicMaterial({ color: 0xf7ead2, transparent: true, opacity: .34 })));
    tilt.add(edges);

    /* hot core */
    const coreMat = track(new THREE.MeshStandardMaterial({
      color: 0xe8a33d, roughness: .3, metalness: .1,
      emissive: 0xc2542a, emissiveIntensity: 1.15, flatShading: true,
    }));
    const core = new THREE.Mesh(track(new THREE.IcosahedronGeometry(.52, 0)), coreMat);
    tilt.add(core);
    const coreWire = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(core.geometry)),
      track(new THREE.LineBasicMaterial({ color: 0xfff3da, transparent: true, opacity: .8 })));
    tilt.add(coreWire);

    /* instrument rings + satellites (database / api / interface) */
    const ringDefs = [
      { r: 1.72, tube: .016, color: 0xe8a33d, rx: 1.18, rz: .32, speed: .34, sat: 0xf7ead2, satR: .075 },
      { r: 1.95, tube: .011, color: 0xc2542a, rx: 1.62, rz: -.55, speed: -.24, sat: 0xe8a33d, satR: .06 },
      { r: 1.52, tube: .009, color: 0xf2e8d5, rx: .72, rz: 1.05, speed: .18, sat: 0x4fae9b, satR: .05 },
    ];
    const rings = ringDefs.map(d => {
      const g = new THREE.Group();
      g.rotation.set(d.rx, 0, d.rz);
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(d.r, d.tube, 10, 160)),
        track(new THREE.MeshStandardMaterial({ color: d.color, roughness: .32, metalness: .65, emissive: d.color, emissiveIntensity: .18 })));
      g.add(ring);
      const sat = new THREE.Mesh(
        track(new THREE.SphereGeometry(d.satR, 20, 16)),
        track(new THREE.MeshStandardMaterial({ color: d.sat, roughness: .25, metalness: .2, emissive: d.sat, emissiveIntensity: .55 })));
      sat.position.set(d.r, 0, 0);
      const arm = new THREE.Group(); arm.add(sat); g.add(arm);
      tilt.add(g);
      return { g, arm, speed: d.speed, phase: Math.random() * Math.PI * 2 };
    });

    /* sparse dust in a shell around the instrument */
    const dustN = 130, pos = new Float32Array(dustN * 3);
    for (let i = 0; i < dustN; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(2.15 + Math.random() * .95);
      pos.set([v.x, v.y * .82, v.z], i * 3);
    }
    const dustGeo = track(new THREE.BufferGeometry());
    dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(dustGeo, track(new THREE.PointsMaterial({
      color: 0xe8a33d, size: .035, transparent: true, opacity: .55, depthWrite: false })));
    tilt.add(dust);

    /* click shock ring */
    const shockMat = track(new THREE.MeshBasicMaterial({ color: 0xf7ead2, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    const shock = new THREE.Mesh(track(new THREE.RingGeometry(.96, 1, 72)), shockMat);
    shock.rotation.x = -Math.PI / 2.6;
    root.add(shock);

    /* sizing */
    const resize = () => {
      const w = wrap.clientWidth || 320, h = wrap.clientHeight || w;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      if (reduced) renderer.render(scene, camera);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(wrap);

    /* cursor tilt targets — refs only, never state per frame */
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const move = (e: PointerEvent) => {
      tx = Math.max(-1, Math.min(1, (e.clientX / innerWidth) * 2 - 1));
      ty = Math.max(-1, Math.min(1, (e.clientY / innerHeight) * 2 - 1));
    };
    if (!reduced) addEventListener("pointermove", move, { passive: true });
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
      tilt.rotation.y = cx * .55 + Math.sin(t * .22) * .12;
      tilt.rotation.x = cy * .34 + Math.cos(t * .18) * .05;
      root.position.y = Math.sin(t * .9) * .09;
      shell.rotation.y = t * .16; shell.rotation.x = Math.sin(t * .13) * .14;
      edges.rotation.copy(shell.rotation);
      core.rotation.y = -t * .42; core.rotation.z = t * .21;
      coreWire.rotation.copy(core.rotation);
      const breathe = 1 + Math.sin(t * 1.7) * .045;
      core.scale.setScalar(breathe); coreWire.scale.setScalar(breathe);
      coreLight.intensity = 13 + Math.sin(t * 1.7) * 2.6;
      rings.forEach(r => { r.arm.rotation.z = r.phase + t * r.speed; });
      dust.rotation.y = t * .045;
      const pk = (now / 1000 - pulseAt.current) / .85;
      if (pk >= 0 && pk < 1) {
        const e = 1 - Math.pow(1 - pk, 3);
        shock.scale.setScalar(.7 + e * 2.5);
        shockMat.opacity = (1 - pk) * .75;
        core.scale.multiplyScalar(1 + Math.sin(pk * Math.PI) * .16);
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

    if (reduced) { tilt.rotation.set(.18, -.5, 0); renderer.render(scene, camera); }
    setReady(true);

    return () => {
      stop(); io.disconnect(); ro.disconnect();
      removeEventListener("pointermove", move);
      removeEventListener("gs-pulse", onPulse);
      document.removeEventListener("visibilitychange", onVis);
      disposables.forEach(d => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, []);

  return (
    <span ref={wrapRef} className={`oc-wrap${ready ? " oc-ready" : ""}`} aria-hidden>
      <span className="oc-poster" />
      <canvas ref={canvasRef} className="oc-canvas" />
    </span>
  );
}
