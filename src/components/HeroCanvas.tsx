"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* The hero sculpture: one big slow-turning form living in the
   background, right of the name and partly behind the copy.
   A charcoal torus knot with an amber wireframe skin, a rust core
   glowing through its openings, two thin halo rings and a sparse
   particle shell. Idle rotation is slow; the pointer only parallaxes
   the camera gently; scroll turns it a capped half-radian and fades
   it into the paper world. Clicking it gives it a spin impulse —
   three clicks fire the core-burst easter egg. */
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    const group = new THREE.Group();
    scene.add(group);

    const CHARCOAL = 0x38312a, RUST = 0xc25e2e, AMBER = 0xe8a33d, PAPER = 0xf2ead9;

    /* main form */
    const knotGeo = new THREE.TorusKnotGeometry(1.9, 0.58, 260, 36, 2, 3);
    const knot = new THREE.Mesh(
      knotGeo,
      new THREE.MeshStandardMaterial({
        color: CHARCOAL, roughness: 0.3, metalness: 0.55, transparent: true,
      })
    );
    const skin = new THREE.Mesh(
      knotGeo,
      new THREE.MeshBasicMaterial({
        color: AMBER, wireframe: true, transparent: true, opacity: 0.13,
      })
    );
    skin.scale.setScalar(1.012);

    /* rust core visible through the knot's openings */
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.85, 0),
      new THREE.MeshStandardMaterial({
        color: RUST, emissive: 0x5a2405, flatShading: true,
        roughness: 0.35, metalness: 0.3, transparent: true,
      })
    );

    /* thin halo rings, tilted like a gyroscope at rest */
    const halo1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.014, 8, 220),
      new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0.5 })
    );
    halo1.rotation.set(Math.PI / 2.35, 0, 0.35);
    const halo2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.85, 0.009, 8, 220),
      new THREE.MeshBasicMaterial({ color: PAPER, transparent: true, opacity: 0.22 })
    );
    halo2.rotation.set(Math.PI / 1.85, 0.4, -0.2);

    group.add(knot, skin, core, halo1, halo2);

    /* sparse particle shell */
    const COUNT = coarse ? 260 : 520;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const palette = [new THREE.Color("#f2ead9"), new THREE.Color("#e8a33d"), new THREE.Color("#fe8019")];
    for (let i = 0; i < COUNT; i++) {
      const r = 3.6 + Math.random() * 2.4;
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
      size: 0.045, vertexColors: true, transparent: true, opacity: 0.65, depthWrite: false,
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
      if (aspect > 1.25) { baseX = 3.15; baseY = 0.3; baseScale = 1.02; }
      else if (aspect > 0.85) { baseX = 2.1; baseY = 0.7; baseScale = 0.88; }
      else { baseX = 1.05; baseY = 2.0; baseScale = 0.66; }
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
      if (raycaster.intersectObjects([knot, core], false).length) {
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

      core.rotation.y = -t * 0.22;
      core.rotation.x = t * 0.13;
      core.scale.setScalar(1 + Math.sin(t * 1.6) * 0.05 + burst * 0.45);
      halo1.rotation.z = 0.35 + t * 0.03;
      halo2.rotation.z = -0.2 - t * 0.02;
      points.rotation.y = t * 0.016;

      const fade = 1 - THREE.MathUtils.smoothstep(scrollP, 0.55, 0.92);
      for (const { mat, base } of fadeMats) mat.opacity = base * fade;

      camera.position.x = parX * 0.5;
      camera.position.y = -parY * 0.35;
      camera.lookAt(baseX * 0.45, baseY * 0.5, 0);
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
