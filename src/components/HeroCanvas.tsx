"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Hero 3D signature — "One engineer, four worlds".
   A clean solar system: the engineer (warm GS core) at the centre,
   the portfolio's four worlds orbiting on thin elegant rings —
   01 About (paper planet), 02 Projects (phone / gym app),
   03 Retro (arcade cabinet), 04 Contact (signal satellite).
   Hover a planet: it grows and names itself. Click: travel there.
   The canvas lives in its own centre column, so the system can
   never cross the type or the index. */

const WORLDS_3D = [
  { index: "01", name: "About", radius: 1.18, speed: 0.16, phase: 2.35 },
  { index: "02", name: "Projects", radius: 1.58, speed: 0.115, phase: 0.45 },
  { index: "03", name: "Retro", radius: 1.98, speed: 0.085, phase: 3.75 },
  { index: "04", name: "Contact", radius: 2.38, speed: 0.062, phase: 5.35 },
] as const;

const TILT = 1.08; /* orbit plane tilt: ellipses, not circles */

function makeLabelTexture(text: string) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const g = c.getContext("2d")!;
  g.font = "800 84px Archivo, Arial, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#2b1c0e";
  g.fillText(text, 256, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildSystem(group: THREE.Group) {
  const mat = (color: number, opacity = 1, rough = 0.65) =>
    new THREE.MeshStandardMaterial({
      color, roughness: rough, metalness: 0.06, flatShading: true,
      transparent: true, opacity,
    });
  const CREAM = mat(0xf2ead9), RUST = mat(0xc25e2e), AMBER = mat(0xe8a33d),
    OLIVE = mat(0x6b7245), CHAR = mat(0x2b2620), PLUM = mat(0x4a2c4a),
    PAPER = mat(0xe9dfc9), GREY = mat(0x8a8175);
  const box = (w: number, h: number, d: number, m: THREE.Material,
    x = 0, y = 0, z = 0, parent: THREE.Object3D) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  /* ---- the engineer: warm core with GS monogram ---- */
  const core = new THREE.Group();
  group.add(core);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xd9822b, roughness: 0.38, metalness: 0.1, flatShading: true,
    transparent: true, emissive: 0xfe8019, emissiveIntensity: 0.34,
  });
  const coreBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 2), coreMat);
  core.add(coreBall);
  /* thin latitude ring around the core, like a held orbit */
  const coreRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.78, 0.012, 8, 72),
    new THREE.MeshBasicMaterial({ color: 0xe8a33d, transparent: true, opacity: 0.55 }),
  );
  coreRing.rotation.x = TILT;
  core.add(coreRing);
  const gsPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 0.255),
    new THREE.MeshBasicMaterial({
      map: makeLabelTexture("GS"), transparent: true, opacity: 0.96,
      depthWrite: false, toneMapped: false,
    }),
  );
  gsPlane.position.z = 0.62;
  core.add(gsPlane);
  const coreLight = new THREE.PointLight(0xffb45e, 10, 9);
  core.add(coreLight);

  /* ---- orbit rings: thin, quiet ---- */
  const ringMats: THREE.MeshBasicMaterial[] = [];
  WORLDS_3D.forEach((w, i) => {
    const m = new THREE.MeshBasicMaterial({
      color: i === 1 ? 0xe8a33d : 0xf2ead9,
      transparent: true, opacity: i === 1 ? 0.4 : 0.2, depthWrite: false,
    });
    ringMats.push(m);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(w.radius, 0.008, 6, 128), m);
    ring.rotation.x = TILT;
    group.add(ring);
  });

  /* ---- the four worlds ---- */
  const planets: THREE.Group[] = [];

  /* 01 About — paper planet with a rust equator band */
  const about = new THREE.Group();
  const aboutBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.27, 1), PAPER);
  about.add(aboutBall);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.035, 8, 32), RUST);
  band.rotation.x = Math.PI / 2 - 0.35;
  about.add(band);
  const cap = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), OLIVE);
  cap.position.set(0.14, 0.2, 0.12);
  about.add(cap);
  planets.push(about);

  /* 02 Projects — phone running the gym app */
  const phone = new THREE.Group();
  box(0.36, 0.66, 0.07, CHAR, 0, 0, 0, phone);
  const appC = document.createElement("canvas");
  appC.width = 128; appC.height = 256;
  const a = appC.getContext("2d")!;
  a.fillStyle = "#171410"; a.fillRect(0, 0, 128, 256);
  a.fillStyle = "#fe8019"; a.fillRect(0, 0, 128, 40);
  a.fillStyle = "#171410"; a.font = "800 19px sans-serif"; a.fillText("GYM·LIVE", 10, 27);
  [0.85, 0.55, 0.7].forEach((v, i) => {
    a.fillStyle = "#2b2620"; a.fillRect(10, 58 + i * 46, 108, 30);
    a.fillStyle = i % 2 ? "#e8a33d" : "#c25e2e"; a.fillRect(10, 58 + i * 46, 108 * v, 30);
  });
  a.fillStyle = "#b8bb26"; a.beginPath(); a.arc(112, 20, 6, 0, 7); a.fill();
  const appTex = new THREE.CanvasTexture(appC);
  appTex.colorSpace = THREE.SRGBColorSpace;
  const appScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.31, 0.6),
    new THREE.MeshBasicMaterial({ map: appTex, transparent: true, toneMapped: false }),
  );
  appScreen.position.z = 0.04;
  phone.add(appScreen);
  planets.push(phone);

  /* 03 Retro — tiny arcade cabinet */
  const arcade = new THREE.Group();
  box(0.44, 0.62, 0.4, PLUM, 0, 0, 0, arcade);
  box(0.46, 0.1, 0.42, AMBER, 0, 0.34, 0, arcade); /* marquee */
  const arcScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.3),
    new THREE.MeshBasicMaterial({ color: 0x8ec07c, transparent: true, toneMapped: false }),
  );
  arcScreen.position.set(0, 0.1, 0.205);
  arcScreen.rotation.x = -0.12;
  arcade.add(arcScreen);
  box(0.4, 0.07, 0.16, CHAR, 0, -0.16, 0.24, arcade); /* control deck */
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), GREY);
  stick.position.set(-0.1, -0.06, 0.26);
  arcade.add(stick);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), RUST);
  ball.position.set(-0.1, 0.03, 0.26);
  arcade.add(ball);
  [0.06, 0.16].forEach((x, i) => {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), i ? AMBER : CREAM);
    btn.position.set(x, -0.12, 0.28);
    arcade.add(btn);
  });
  planets.push(arcade);

  /* 04 Contact — signal satellite */
  const sat = new THREE.Group();
  box(0.3, 0.3, 0.3, CREAM, 0, 0, 0, sat);
  box(0.32, 0.1, 0.32, RUST, 0, 0, 0, sat);
  [-1, 1].forEach((s) => {
    const wing = box(0.52, 0.3, 0.03, OLIVE, s * 0.46, 0, 0, sat);
    wing.rotation.z = s * 0.08;
    box(0.16, 0.04, 0.04, GREY, s * 0.2, 0, 0, sat);
  });
  const dish = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.05, 0.14, 16, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xf2ead9, roughness: 0.5, flatShading: true,
      transparent: true, side: THREE.DoubleSide,
    }),
  );
  dish.position.set(0, -0.26, 0.08);
  dish.rotation.x = 0.7;
  sat.add(dish);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfe8019, transparent: true, toneMapped: false });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), beaconMat);
  beacon.position.y = 0.24;
  sat.add(beacon);
  planets.push(sat);

  /* invisible hit spheres: generous hover targets */
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  planets.forEach((p, i) => {
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), hitMat);
    hit.userData.world = i;
    p.add(hit);
    p.userData.hit = hit;
    group.add(p);
  });

  return { core, coreBall, coreMat, coreLight, planets, ringMats, beaconMat };
}

export default function HeroCanvas({ onNavigate }: { onNavigate?: (world: number) => void }) {
  const mount = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const navRef = useRef(onNavigate);
  navRef.current = onNavigate;

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.domElement.style.display = "block";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    const group = new THREE.Group();
    group.rotation.z = -0.14;
    scene.add(group);
    const model = buildSystem(group);

    scene.add(new THREE.AmbientLight(0xfff2dd, 0.75));
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(5, 7, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xfe8019, 1.1);
    rim.position.set(-6, -3, -4);
    scene.add(rim);

    const fadeMats: { mat: THREE.Material & { opacity: number }; base: number }[] = [];
    group.traverse((o) => {
      const m = (o as THREE.Mesh).material as (THREE.Material & { opacity: number }) | undefined;
      if (m && m.opacity !== 0) { m.transparent = true; fadeMats.push({ mat: m, base: m.opacity }); }
    });

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      /* fit the outer orbit (r 2.38 + planet) inside the box */
      const fitH = 2.35, fitW = 2.78;
      const distH = fitH / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distW = fitW / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
      camera.position.z = Math.max(distH, distW);
      camera.updateProjectionMatrix();
      if (reduced) frame(3.2, 0);
    };

    let pointerNX = 0, pointerNY = 0, parX = 0, parY = 0;
    let scrollP = 0, scrollTarget = 0;
    let hovered = -1;
    const scales = [1, 1, 1, 1];
    let coreClicks = 0, burst = 0;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hitMeshes = model.planets.map((p) => p.userData.hit as THREE.Mesh);

    const pick = (clientX: number, clientY: number): number => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      return hits.length ? (hits[0].object.userData.world as number) : -1;
    };

    const onMove = (e: PointerEvent) => {
      pointerNX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerNY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (e.target === renderer.domElement) {
        hovered = pick(e.clientX, e.clientY);
        renderer.domElement.style.cursor = hovered >= 0 ? "pointer" : "";
      } else if (hovered >= 0) {
        hovered = -1;
        renderer.domElement.style.cursor = "";
      }
    };
    const onLeave = () => { hovered = -1; };
    const onClick = (e: MouseEvent) => {
      if (window.scrollY > window.innerHeight * 1.1) return;
      const w = pick(e.clientX, e.clientY);
      if (w >= 0) { navRef.current?.(w); return; }
      /* core triple-click burst egg */
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.intersectObject(model.coreBall, false).length) {
        burst = Math.min(1.6, burst + 0.7);
        coreClicks += 1;
        if (coreClicks >= 3) {
          coreClicks = 0;
          burst = 1.8;
          window.dispatchEvent(new CustomEvent("gs-core-burst"));
        }
      }
    };
    const onScroll = () => {
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.92)));
    };
    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    renderer.domElement.addEventListener("pointerleave", onLeave);
    renderer.domElement.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 });
    io.observe(el);
    const clock = new THREE.Clock();
    let orbitT = 0;
    const proj = new THREE.Vector3();

    const frame = (t: number, dt: number) => {
      scrollP += (scrollTarget - scrollP) * 0.06;
      parX += (pointerNX - parX) * 0.04;
      parY += (pointerNY - parY) * 0.04;
      burst *= Math.pow(0.25, dt);

      group.position.y = scrollP * 0.9 + Math.sin(t * 0.5) * 0.045;
      group.rotation.y = parX * 0.14;
      group.rotation.x = parY * 0.07;
      const s = (1 - scrollP * 0.12) * (1 + burst * 0.05);
      group.scale.setScalar(s);

      model.coreBall.rotation.y = t * 0.12;
      model.coreBall.rotation.x = Math.sin(t * 0.3) * 0.08;
      const pulse = 1 + Math.sin(t * 1.6) * 0.018 + burst * 0.1;
      model.core.scale.setScalar(pulse);
      model.coreMat.emissiveIntensity = 0.34 + Math.sin(t * 1.6) * 0.07 + burst * 0.5;
      model.coreLight.intensity = 10 + Math.sin(t * 1.6) * 1.6 + burst * 14;
      model.beaconMat.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.6));

      orbitT += dt * (hovered >= 0 ? 0.25 : 1);
      WORLDS_3D.forEach((w, i) => {
        const ang = w.phase + orbitT * w.speed;
        const p = model.planets[i];
        p.position.set(
          Math.cos(ang) * w.radius,
          Math.sin(ang) * w.radius * Math.cos(TILT),
          Math.sin(ang) * w.radius * Math.sin(TILT),
        );
        p.rotation.y = Math.sin(t * 0.5 + i * 1.7) * 0.22;
        p.rotation.z = 0.14; /* counter the system tilt: worlds stay upright */
        const target = hovered === i ? 1.32 : 1;
        scales[i] += (target - scales[i]) * Math.min(1, dt * 10);
        p.scale.setScalar(scales[i]);
        model.ringMats[i].opacity =
          (i === 1 ? 0.4 : 0.2) + (hovered === i ? 0.45 : 0);
      });

      /* hover label follows the planet */
      const label = labelRef.current;
      if (label) {
        if (hovered >= 0) {
          model.planets[hovered].getWorldPosition(proj);
          proj.project(camera);
          const r = el.getBoundingClientRect();
          label.style.left = `${((proj.x + 1) / 2) * r.width}px`;
          label.style.top = `${((1 - proj.y) / 2) * r.height}px`;
          label.textContent = `${WORLDS_3D[hovered].index} · ${WORLDS_3D[hovered].name}`;
          label.style.opacity = "1";
        } else {
          label.style.opacity = "0";
        }
      }

      const fade = 1 - THREE.MathUtils.smoothstep(scrollP, 0.55, 0.92);
      for (const { mat, base } of fadeMats) mat.opacity = base * fade;
      if (label && fade < 0.4) label.style.opacity = "0";

      camera.position.x = parX * 0.35;
      camera.position.y = -parY * 0.25;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    resize();
    if (reduced) {
      frame(3.2, 0);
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
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      renderer.domElement.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const m = mesh.material as THREE.Material | undefined;
        m?.dispose?.();
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="hero-system" aria-label="Four worlds orbiting the engineer — hover a planet, click to travel">
      <div ref={mount} className="absolute inset-0" />
      <div ref={labelRef} className="planet-label" aria-hidden />
    </div>
  );
}
