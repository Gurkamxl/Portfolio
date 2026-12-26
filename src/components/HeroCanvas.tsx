"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

// Restrained particle field + orbit rings, mouse parallax. Solid colours only.
export default function HeroCanvas() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // no WebGL: hero typography still stands on its own
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    const group = new THREE.Group();
    group.position.x = 3.4;
    scene.add(group);

    // particles on a loose sphere shell
    const COUNT = 900;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const ink = new THREE.Color("#23201b");
    const rust = new THREE.Color("#c25e2e");
    const olive = new THREE.Color("#6b7245");
    for (let i = 0; i < COUNT; i++) {
      const r = 3.6 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.82;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = Math.random() < 0.14 ? rust : Math.random() < 0.22 ? olive : ink;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pgeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const points = new THREE.Points(pgeo, new THREE.PointsMaterial({
      size: 0.05, vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false,
    }));
    group.add(points);

    // orbit rings
    const ringMat = new THREE.LineBasicMaterial({ color: 0xc25e2e, transparent: true, opacity: 0.55 });
    const ringMat2 = new THREE.LineBasicMaterial({ color: 0x6b7245, transparent: true, opacity: 0.4 });
    const makeRing = (radius: number, mat: THREE.Material, tilt: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
      line.rotation.x = tilt;
      return line;
    };
    const ring1 = makeRing(4.9, ringMat, Math.PI / 2.6);
    const ring2 = makeRing(5.6, ringMat2, Math.PI / 1.9);
    group.add(ring1, ring2);

    // small amber satellite on ring1
    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), new THREE.MeshBasicMaterial({ color: 0xc25e2e }));
    group.add(sat);

    let mx = 0, my = 0, tx = 0, ty = 0, scrollP = 0, scrollTarget = 0;
    const onScroll = () => {
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 1.25)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onMouse = (e: MouseEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouse, { passive: true });

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      group.position.x = w < 768 ? 0 : 3.6;
      group.position.y = w < 768 ? 3.4 : 0;
      const s = w < 768 ? 0.52 : 1;
      group.scale.setScalar(s);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 });
    io.observe(el);
    const clock = new THREE.Clock();
    const tick = () => {
      const t = clock.getElapsedTime();
      mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      points.rotation.y = t * 0.045;
      points.rotation.x = Math.sin(t * 0.12) * 0.08;
      ring1.rotation.z = t * 0.07;
      ring2.rotation.z = -t * 0.05;
      const a = t * 0.35;
      sat.position.set(Math.cos(a) * 4.9, Math.sin(a) * 4.9 * Math.cos(Math.PI / 2.6), Math.sin(a) * 4.9 * Math.sin(Math.PI / 2.6));
      scrollP += (scrollTarget - scrollP) * 0.06;
      group.rotation.y = mx * 0.22 + scrollP * 1.5;
      group.rotation.x = my * 0.14 + scrollP * 0.45;
      group.position.y = (el.clientWidth < 768 ? 3.4 : 0) + scrollP * 1.6;
      camera.position.z = 14 - scrollP * 3.6;
      camera.position.x = mx * 0.5;
      camera.position.y = -my * 0.35;
      camera.lookAt(0, 0, 0);
      if (visible) renderer.render(scene, camera);
      if (!reduced) raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      pgeo.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mount} aria-hidden className="absolute inset-0" />;
}
