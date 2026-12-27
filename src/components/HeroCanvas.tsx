"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* One sculptural form, offset behind the name: a hand-distorted stone
   shard with a few brass edge lines. No sphere, rings, stars or dust.
   Slow turn, pointer parallax, scroll drift. Lazy, DPR-capped,
   pauses off-screen/hidden, disposed on unmount. */
export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, .1, 100); camera.position.set(0, 0, 12);
    const group = new THREE.Group(); scene.add(group);

    // Distort an icosahedron's vertices with smooth noise -> carved stone
    const geo = new THREE.IcosahedronGeometry(2.5, 5);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = Math.sin(v.x * 1.7 + v.y * .8) * .16 + Math.cos(v.y * 2.1 - v.z * 1.2) * .13 + Math.sin(v.z * 2.6 + v.x) * .09;
      v.multiplyScalar(1 + n);
      v.x *= .78; v.y *= 1.28; v.z *= .72; // tall, asymmetric shard
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const stone = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: 0x33291e, roughness: .88, metalness: .08, flatShading: true, transparent: true, opacity: .96 }));
    group.add(stone);
    // sparse brass seams along a coarse wireframe of the same form
    const seams = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.52, 1)),
      new THREE.LineBasicMaterial({ color: 0xc98f3d, transparent: true, opacity: .22 }));
    seams.scale.set(.78, 1.28, .72);
    group.add(seams);

    scene.add(new THREE.AmbientLight(0xf2e8d5, .55));
    const key = new THREE.DirectionalLight(0xf5d9a8, 2.4); key.position.set(6, 5, 7); scene.add(key);
    const fill = new THREE.DirectionalLight(0x8a97a8, .7); fill.position.set(-7, -2, 5); scene.add(fill);

    let px = 0, py = 0, tx = 0, ty = 0, visible = true, raf = 0;
    const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth - .5) * .5; ty = (e.clientY / innerHeight - .5) * .34; };
    addEventListener("pointermove", move, { passive: true });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);
    const resize = () => { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      const mobile = w < 760;
      group.scale.setScalar(mobile ? .62 : .92);
      group.position.x = mobile ? 1.5 : 3.35; // offset right, behind SINGH
      group.position.y = mobile ? 1.1 : -.25; };
    resize(); addEventListener("resize", resize);

    const clock = new THREE.Clock();
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden) return;
      const t = clock.getElapsedTime(), sp = Math.min(1, scrollY / Math.max(1, innerHeight));
      px += (tx - px) * .04; py += (ty - py) * .04;
      group.rotation.y = (reduced ? .5 : .5 + t * .07) + px + sp * .5;
      group.rotation.x = .12 + py * .55 + sp * .15;
      group.rotation.z = -.14 + Math.sin(t * .22) * .03;
      const baseY = innerWidth < 760 ? 1.1 : -.25;
      group.position.y = baseY + Math.sin(t * .5) * .09 + sp * 1.2;
      (stone.material as THREE.Material).opacity = .96 - sp * .5;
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
