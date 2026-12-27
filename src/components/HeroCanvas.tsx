"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* The hero sculpture: a supporting background form, shrunk and
   pushed to the upper right behind the index rail so it never covers
   the nav, name or ghost word. Charcoal torus knot, faint amber
   wireframe skin, sparse particles, lowered opacity. Slow idle turn,
   gentle pointer parallax, capped scroll turn, fades into paper.
   Click = spin impulse; three clicks = burst easter egg. */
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
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    const group = new THREE.Group();
    scene.add(group);

    const CHARCOAL = 0x38312a, AMBER = 0xe8a33d, PAPER = 0xf2ead9;

    /* main form */
    const knotGeo = new THREE.TorusKnotGeometry(1.9, 0.58, 200, 28, 2, 3);
    const knot = new THREE.Mesh(
      knotGeo,
      new THREE.MeshStandardMaterial({
        color: CHARCOAL, roughness: 0.42, metalness: 0.4, transparent: true, opacity: 0.82,
      })
    );
    const skin = new THREE.Mesh(
      knotGeo,
      new THREE.MeshBasicMaterial({
        color: AMBER, wireframe: true, transparent: true, opacity: 0.1,
      })
    );
    skin.scale.setScalar(1.012);

    group.add(knot, skin);

    /* small orbiting accents so the form reads as a machine, not a blob */
    const orbiters: THREE.Mesh[] = [];
    const orbGeo = new THREE.IcosahedronGeometry(0.11, 0);
    [0xfe8019, 0xe8a33d, 0xf2ead9].forEach((c, i) => {
      const m = new THREE.Mesh(orbGeo, new THREE.MeshStandardMaterial({
        color: c, roughness: 0.35, metalness: 0.3, transparent: true, opacity: 0.825,
        emissive: c, emissiveIntensity: 0.25,
      }));
      m.userData.phase = (i / 3) * Math.PI * 2;
      orbiters.push(m); group.add(m);
    });

    /* sparse particle shell */
    const COUNT = coarse ? 160 : 340;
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

    scene.add(new THREE.AmbientLight(0xfff2dd, 0.75));
    const key = new THREE.DirectionalLight(0xffffff, 2.6);
    key.position.set(6, 8, 7);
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
      if (aspect > 1.25) { baseX = 1.0; baseY = 0.18; baseScale = 0.8; }
      else if (aspect > 0.85) { baseX = 0.9; baseY = 0.8; baseScale = 0.66; }
      else { baseX = 0.7; baseY = 2.45; baseScale = 0.46; }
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
      if (raycaster.intersectObjects([knot], false).length) {
        spinVel += 0.85;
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
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 1.25)));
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
      group.rotation.y = t * 0.07 + spinExtra + scrollP * 0.55;
      group.rotation.x = 0.34 + Math.sin(t * 0.11) * 0.07 + parY * 0.1;
      group.rotation.z = 0.14 + parX * 0.04;

      points.rotation.y = t * 0.016;
      for (const m of orbiters) {
        const a = t * 0.32 + (m.userData.phase as number);
        m.position.set(Math.cos(a) * 2.6, Math.sin(a * 1.3) * 1.15, Math.sin(a) * 2.6);
        m.rotation.x = t * 0.6; m.rotation.y = t * 0.45;
      }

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
