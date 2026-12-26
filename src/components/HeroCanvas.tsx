"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export type NodeTarget = "about" | "stack" | "credentials" | "github";

const NODES: { id: NodeTarget; label: string; color: string; radius: number; speed: number; phase: number; tilt: number }[] = [
  { id: "about", label: "ABOUT", color: "#c25e2e", radius: 2.95, speed: 0.3, phase: 0.4, tilt: 0.4 },
  { id: "stack", label: "STACK", color: "#8a9455", radius: 3.65, speed: -0.21, phase: 2.4, tilt: -0.28 },
  { id: "credentials", label: "CREDENTIALS", color: "#e8a33d", radius: 4.3, speed: 0.15, phase: 4.2, tilt: 0.16 },
  { id: "github", label: "GITHUB", color: "#f2ead9", radius: 2.35, speed: -0.4, phase: 5.3, tilt: -0.52 },
];

function makeLabel(text: string, color: string) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  const font = "700 44px ui-monospace, monospace";
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 56;
  c.width = w; c.height = 84;
  const g = c.getContext("2d")!;
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(2, 2, w - 4, 80, 40);
  g.fill();
  g.font = font;
  g.fillStyle = color === "#f2ead9" ? "#171410" : "#f2ead9";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, w / 2, 45);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  const scale = 0.0042;
  sprite.scale.set(w * scale, 84 * scale, 1);
  return sprite;
}

/* The orbit machine: a GS core with tilted rings and labelled planets.
   Drag to spin it (with inertia), hover a planet, click to travel there.
   Scroll dollies the camera in and pulls the rings apart. */
export default function HeroCanvas({ onNavigate }: { onNavigate: (t: NodeTarget) => void }) {
  const mount = useRef<HTMLDivElement>(null);
  const navRef = useRef(onNavigate);
  navRef.current = onNavigate;

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // no WebGL: typography and legend chips still carry the hero
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 2));
    el.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "pan-y";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.set(0, 0, 13.2);

    const machine = new THREE.Group();
    scene.add(machine);

    const INK = 0x2e2820, RUST = 0xc25e2e, OLIVE = 0x8a9455, AMBER = 0xe8a33d, PAPER = 0xf2ead9;

    // core: faceted ink sculpture, rust wireframe skin, amber heart
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.38, 0),
      new THREE.MeshStandardMaterial({ color: INK, flatShading: true, roughness: 0.38, metalness: 0.42 })
    );
    const coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.48, 1),
      new THREE.MeshBasicMaterial({ color: AMBER, wireframe: true, transparent: true, opacity: 0.32 })
    );
    const heart = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({ color: 0xfe8019, emissive: 0x7a2d00, flatShading: true, roughness: 0.3 })
    );
    core.userData.core = true;
    machine.add(core, coreWire, heart);

    scene.add(new THREE.AmbientLight(0xfff2dd, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.set(6, 8, 7);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xfe8019, 1.5);
    rim.position.set(-7, -3, -4);
    scene.add(rim);

    // tilted orbit rings (real torus geometry, not lines)
    const rings: THREE.Mesh[] = [];
    const ringDefs = [
      { r: 2.35, color: PAPER, tilt: -0.52, tube: 0.011 },
      { r: 2.95, color: RUST, tilt: 0.4, tube: 0.018 },
      { r: 3.65, color: OLIVE, tilt: -0.28, tube: 0.013 },
      { r: 4.3, color: AMBER, tilt: 0.16, tube: 0.011 },
    ];
    for (const d of ringDefs) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(d.r, d.tube, 10, 160),
        new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.45, metalness: 0.25 })
      );
      ring.rotation.x = Math.PI / 2 + d.tilt;
      ring.userData.baseTilt = ring.rotation.x;
      rings.push(ring);
      machine.add(ring);
    }

    // planets with labels
    type Planet = {
      def: (typeof NODES)[number];
      group: THREE.Group;
      ball: THREE.Mesh;
      label: THREE.Sprite;
      hoverScale: number;
    };
    const planets: Planet[] = [];
    const pickables: THREE.Object3D[] = [];
    for (const def of NODES) {
      const group = new THREE.Group();
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.21, 28, 28),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(def.color), roughness: 0.35, metalness: 0.2 })
      );
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.018, 8, 48),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(def.color), transparent: true, opacity: 0.65 })
      );
      halo.rotation.x = Math.PI / 2.4;
      const label = makeLabel(def.label, def.color);
      label.position.y = 0.52;
      ball.userData.target = def.id;
      label.userData.target = def.id;
      group.add(ball, halo, label);
      machine.add(group);
      planets.push({ def, group, ball, label, hoverScale: 1 });
      pickables.push(ball, label);
    }

    pickables.push(core);

    // HUD rings behind the machine — stage graphics, not dead space
    for (const [r, color, op] of [[5.1, AMBER, 0.22], [5.7, PAPER, 0.12], [4.55, RUST, 0.3]] as const) {
      const hud = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.008, 8, 180),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op })
      );
      hud.rotation.x = Math.PI / 2.6;
      hud.userData.hud = true;
      machine.add(hud);
      rings.push(hud as THREE.Mesh);
    }

    // small orbiting cubes — spare parts of the machine
    const cubes: THREE.Mesh[] = [];
    const cubeColors = [RUST, OLIVE, AMBER, INK, PAPER];
    for (let i = 0; i < 8; i++) {
      const s = 0.07 + Math.random() * 0.09;
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(s, s, s),
        new THREE.MeshStandardMaterial({ color: cubeColors[i % cubeColors.length], flatShading: true, roughness: 0.5 })
      );
      cube.userData = {
        radius: 1.9 + Math.random() * 3.1,
        speed: (0.12 + Math.random() * 0.3) * (Math.random() < 0.5 ? -1 : 1),
        phase: Math.random() * Math.PI * 2,
        tilt: (Math.random() - 0.5) * 1.1,
        spin: Math.random() * 2,
      };
      cubes.push(cube);
      machine.add(cube);
    }

    // particle shell
    const COUNT = coarse ? 420 : 1150;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const palette = [new THREE.Color("#f2ead9"), new THREE.Color("#fe8019"), new THREE.Color("#e8a33d")];
    for (let i = 0; i < COUNT; i++) {
      const r = 5.2 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.8;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = palette[Math.random() < 0.14 ? 1 : Math.random() < 0.24 ? 2 : 0];
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pgeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const points = new THREE.Points(pgeo, new THREE.PointsMaterial({
      size: 0.045, vertexColors: true, transparent: true, opacity: 0.65, depthWrite: false,
    }));
    machine.add(points);

    /* interaction state */
    let rotY = 0.4, rotX = 0.12, velY = 0.0016, velX = 0;
    let dragging = false, dragMoved = 0, lastX = 0, lastY = 0;
    let pointerNX = 0, pointerNY = 0, parX = 0, parY = 0;
    let scrollP = 0, scrollTarget = 0;
    let hovered: NodeTarget | null = null;
    let coreClicks = 0;
    let burst = 0;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const pick = (clientX: number, clientY: number): NodeTarget | "core" | null => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(pickables, false)[0];
      if (!hit) return null;
      return hit.object.userData.core ? "core" : (hit.object.userData.target as NodeTarget);
    };

    const dom = renderer.domElement;
    const onDown = (e: PointerEvent) => {
      dragging = true; dragMoved = 0; lastX = e.clientX; lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      pointerNX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerNY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (dragging) {
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        dragMoved += Math.abs(dx) + Math.abs(dy);
        velY = dx * 0.00045;
        velX = dy * 0.0003;
        rotY += dx * 0.0055;
        rotX = THREE.MathUtils.clamp(rotX + dy * 0.0035, -0.85, 0.85);
        lastX = e.clientX; lastY = e.clientY;
      } else if (e.pointerType === "mouse") {
        const picked = pick(e.clientX, e.clientY);
        hovered = picked && picked !== "core" ? picked : null;
        el.dataset.cursorLabel = picked === "core" ? "Poke" : hovered ? "Open" : "Drag";
      }
    };
    const onUp = (e: PointerEvent) => {
      const wasDrag = dragMoved > 7;
      dragging = false;
      if (!wasDrag) {
        const target = pick(e.clientX, e.clientY);
        if (target === "core") {
          coreClicks += 1;
          burst = Math.min(1, burst + 0.45);
          if (coreClicks >= 3) {
            coreClicks = 0;
            burst = 1.6;
            window.dispatchEvent(new CustomEvent("gs-core-burst"));
          }
        } else if (target) navRef.current(target);
      }
    };
    const onLeave = () => { hovered = null; delete el.dataset.cursorLabel; };
    dom.addEventListener("pointerleave", onLeave);
    dom.addEventListener("pointerdown", onDown);
    dom.addEventListener("pointermove", onMove);
    dom.addEventListener("pointerup", onUp);
    el.dataset.cursorLabel = "Drag";

    const onScroll = () => {
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 1.25)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const mobile = w < 1024;
      machine.position.x = mobile ? 0.9 : 0;
      machine.position.y = 0;
      /* fill the stage box: scale from the smaller dimension */
      machine.scale.setScalar(mobile ? 0.52 : Math.min(1.0, Math.max(0.74, Math.min(w, h) / 500)));
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 });
    io.observe(el);
    const clock = new THREE.Clock();

    const placeOnOrbit = (obj: THREE.Object3D, radius: number, angle: number, tilt: number) => {
      obj.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * Math.sin(tilt),
        Math.sin(angle) * radius * Math.cos(tilt)
      );
    };

    const tick = () => {
      const t = clock.getElapsedTime();
      scrollP += (scrollTarget - scrollP) * 0.055;
      parX += (pointerNX - parX) * 0.04;
      parY += (pointerNY - parY) * 0.04;

      if (!dragging && !reduced) {
        rotY += velY + 0.0016;
        rotX += velX;
        rotX = THREE.MathUtils.clamp(rotX, -0.85, 0.85);
        velY *= 0.95; velX *= 0.92;
        rotX += (0.12 - rotX) * 0.004;
      }
      machine.rotation.y = rotY + scrollP * 1.9;
      machine.rotation.x = rotX + scrollP * 0.35;
      machine.position.y = scrollP * 1.7 + Math.sin(t * 0.8) * 0.07;

      core.rotation.y = t * 0.25;
      core.rotation.x = Math.sin(t * 0.4) * 0.18;
      coreWire.rotation.y = -t * 0.16;
      coreWire.rotation.z = t * 0.08;
      heart.rotation.y = -t * 0.9;
      const pulse = 1 + Math.sin(t * 2.1) * 0.09;
      burst *= 0.94;
      core.scale.setScalar(1 + scrollP * 0.22 + burst * 0.35);
      coreWire.scale.setScalar(1 + burst * 0.5);
      heart.scale.setScalar(pulse + burst * 0.8);

      rings.forEach((ring, i) => {
        ring.rotation.z = t * (i % 2 ? -0.05 : 0.07) * (1 + scrollP * 2.2);
        ring.rotation.x = (ring.userData.baseTilt ?? Math.PI / 2.6) + scrollP * (i - 1.5) * 0.16;
        const spread = 1 + scrollP * 0.14 * (i + 1);
        ring.scale.setScalar(spread);
      });

      for (const p of planets) {
        const angle = p.def.phase + t * p.def.speed * (1 + scrollP * 0.7);
        placeOnOrbit(p.group, p.def.radius * (1 + scrollP * 0.1), angle, p.def.tilt);
        const target = hovered === p.def.id ? 1.45 : 1;
        p.hoverScale += (target - p.hoverScale) * 0.16;
        p.ball.scale.setScalar(p.hoverScale);
        p.label.scale.set(
          (p.def.label.length * 30 + 56) * 0.0042 * (0.9 + p.hoverScale * 0.18),
          84 * 0.0042 * (0.9 + p.hoverScale * 0.18),
          1
        );
        p.ball.rotation.y = t * 0.8;
      }

      for (const cube of cubes) {
        const u = cube.userData;
        placeOnOrbit(cube, u.radius, u.phase + t * u.speed, u.tilt);
        cube.rotation.x = t * u.spin;
        cube.rotation.y = t * u.spin * 0.7;
      }

      points.rotation.y = t * 0.03;
      camera.position.z = 13.2 - scrollP * 3.6;
      camera.position.x = parX * 0.55;
      camera.position.y = -parY * 0.4;
      camera.lookAt(machine.position.x * 0.55, machine.position.y * 0.4, 0);

      if (visible) renderer.render(scene, camera);
      if (!reduced) raf = requestAnimationFrame(tick);
      else if (visible) renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      dom.removeEventListener("pointerleave", onLeave);
      dom.removeEventListener("pointerdown", onDown);
      dom.removeEventListener("pointermove", onMove);
      dom.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const mat = (mesh as THREE.Mesh).material as THREE.Material | undefined;
        mat?.dispose?.();
      });
      renderer.dispose();
      if (dom.parentElement === el) el.removeChild(dom);
    };
  }, []);

  return <div ref={mount} className="absolute inset-0" aria-hidden />;
}
