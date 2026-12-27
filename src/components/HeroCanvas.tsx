"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
/* The Engineer's House: clean low-poly house at night. Lit windows
   are rooms (Study/Library/Gym Room/Arcade/Lab) — hover glows +
   names, click walks there. Scroll pushes camera to the door,
   door opens, warm light spills into the Library. */
export const ROOM_IDS = ["study", "library", "gym", "arcade", "lab"] as const;
export type RoomId = (typeof ROOM_IDS)[number];
const WINDOWS: { id: RoomId; label: string; x: number; y: number; color: number }[] = [
  { id: "study", label: "STUDY", x: -1.55, y: 1.5, color: 0xb8bb26 },
  { id: "library", label: "LIBRARY", x: 1.55, y: 1.5, color: 0xfabd2f },
  { id: "gym", label: "GYM ROOM", x: -1.55, y: -0.25, color: 0xfe8019 },
  { id: "arcade", label: "ARCADE", x: 1.55, y: -0.25, color: 0xd3869b },
  { id: "lab", label: "LAB", x: 0, y: 2.62, color: 0x83a598 },
];
function labelSprite(text: string) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 110;
  const g = c.getContext("2d")!;
  g.font = "700 52px Archivo, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  const w = g.measureText(text).width + 56;
  g.fillStyle = "rgba(23,20,16,0.85)"; g.beginPath(); g.roundRect(256 - w / 2, 18, w, 74, 37); g.fill();
  g.strokeStyle = "rgba(232,163,61,0.85)"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#f2ead9"; g.fillText(text, 256, 58);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false }));
  sp.scale.set(1.9, 0.41, 1); return sp;
}
export default function HeroCanvas({ onNavigate }: { onNavigate: (room: RoomId) => void }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const navRef = useRef(onNavigate); navRef.current = onNavigate;
  useEffect(() => {
    const mount = mountRef.current; if (!mount) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, { display: "block", width: "100%", height: "100%", touchAction: "pan-y" });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    camera.position.set(0, 1.1, 13.5);
    scene.add(new THREE.AmbientLight(0xf2ead9, 0.6));
    const moonLight = new THREE.DirectionalLight(0xffe3b3, 1.7);
    moonLight.position.set(-6, 9, 7); moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024); scene.add(moonLight);
    const fill = new THREE.PointLight(0xfe8019, 14, 24); fill.position.set(4, 2, 6); scene.add(fill);
    const mat = (color: number, rough = 0.8) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.04, flatShading: true });
    const WALL = mat(0x40362b), WALL2 = mat(0x332b22), ROOF = mat(0x8a4520), TRIM = mat(0xf2ead9),
      WOOD = mat(0x6e4a2a), DARK = mat(0x1d1a16), OLIVE = mat(0x55603a), STONE = mat(0x8a8175);
    const house = new THREE.Group(); scene.add(house);
    const geoCache = new Map<string, THREE.BoxGeometry>();
    const boxGeo = (w: number, h: number, d: number) => {
      const k = `${w}|${h}|${d}`;
      let g = geoCache.get(k);
      if (!g) { g = new THREE.BoxGeometry(w, h, d); geoCache.set(k, g); }
      return g;
    };
    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = house) => {
      const mesh = new THREE.Mesh(boxGeo(w, h, d), m);
      mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    };
    const ground = new THREE.Mesh(new THREE.CircleGeometry(5.4, 40), mat(0x27211a, 1));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -2.35; ground.receiveShadow = true; house.add(ground);
    for (let i = 0; i < 4; i++) box(1.15 - i * 0.08, 0.07, 0.62, STONE, i % 2 ? 0.09 : -0.09, -2.32, 2.2 + i * 0.78);
    box(1.7, 0.22, 0.9, STONE, 0, -2.2, 1.6);
    box(4.9, 3.9, 2.6, WALL, 0, 0.15, 0);
    box(1.15, 2.7, 2.2, WALL2, -3.0, -0.45, -0.1);
    box(1.15, 2.7, 2.2, WALL2, 3.0, -0.45, -0.1);
    [-2.42, 2.42].forEach((x) => box(0.14, 3.9, 0.14, TRIM, x, 0.15, 1.32));
    box(5.0, 0.12, 2.72, TRIM, 0, 0.68, 0);
    const roofL = box(3.3, 0.18, 3.3, ROOF, -1.42, 2.82, 0); roofL.rotation.z = 0.52;
    const roofR = box(3.3, 0.18, 3.3, ROOF, 1.42, 2.82, 0); roofR.rotation.z = -0.52;
    const gable = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.9, 1.35, 3, 1), WALL);
    gable.rotation.y = Math.PI; gable.scale.set(1.35, 1, 0.72); gable.position.set(0, 2.74, 0.55);
    gable.castShadow = true; house.add(gable);
    box(0.5, 1.15, 0.5, mat(0x7a4a34), 1.85, 3.4, -0.4);
    box(0.66, 0.16, 0.66, STONE, 1.85, 4.0, -0.4);
    [-3.0, 3.0].forEach((x) => { const r = box(1.65, 0.14, 2.7, ROOF, x, 1.2, -0.1); r.rotation.z = x < 0 ? 0.34 : -0.34; });
    const winMeshes: THREE.Mesh[] = []; const labels: THREE.Sprite[] = [];
    WINDOWS.forEach((w) => {
      const small = w.id === "lab";
      box(small ? 0.78 : 1.02, small ? 0.78 : 1.12, 0.1, TRIM, w.x, w.y, 1.32).castShadow = false;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(small ? 0.62 : 0.86, small ? 0.62 : 0.96, 0.08),
        new THREE.MeshStandardMaterial({ color: w.color, emissive: w.color, emissiveIntensity: 0.85, roughness: 0.35, flatShading: true }));
      glass.position.set(w.x, w.y, 1.38); glass.userData.room = w.id;
      house.add(glass); winMeshes.push(glass);
      box(0.06, small ? 0.62 : 0.96, 0.05, DARK, w.x, w.y, 1.44);
      box(small ? 0.62 : 0.86, 0.06, 0.05, DARK, w.x, w.y, 1.44);
      const sp = labelSprite(w.label); sp.position.set(w.x, w.y + (small ? 0.8 : 0.94), 1.75);
      house.add(sp); labels.push(sp);
      const glow = new THREE.PointLight(w.color, 2.2, 3.4); glow.position.set(w.x, w.y, 1.95); house.add(glow);
    });
    box(1.24, 2.24, 0.12, TRIM, 0, -1.02, 1.32);
    const doorway = box(1.02, 2.04, 0.06,
      new THREE.MeshStandardMaterial({ color: 0xffc46b, emissive: 0xffa63d, emissiveIntensity: 0.25 }), 0, -1.02, 1.34);
    const hinge = new THREE.Group(); hinge.position.set(-0.51, -1.02, 1.42); house.add(hinge);
    const door = box(1.02, 2.04, 0.09, mat(0x9a4f24, 0.6), 0.51, 0, 0, hinge);
    door.userData.room = "library"; winMeshes.push(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), mat(0xe8a33d, 0.3));
    knob.position.set(0.88, 0, 0.1); hinge.add(knob);
    const spill = new THREE.PointLight(0xffb45e, 0, 7); spill.position.set(0, -0.9, 2.4); house.add(spill);
    const lampBall = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb45e, emissiveIntensity: 2.2 }));
    lampBall.position.set(0.95, 0.32, 1.55); house.add(lampBall);
    const lampLight = new THREE.PointLight(0xffc46b, 7, 8); lampLight.position.copy(lampBall.position); house.add(lampLight);
    const moonBall = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), new THREE.MeshBasicMaterial({ color: 0xf6ead2 }));
    moonBall.position.set(-4.6, 4.3, -3); scene.add(moonBall);
    [[-4.15, -1.2], [4.25, -1.0], [-3.7, 0.6]].forEach(([x, z]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.9, 7), WOOD);
      trunk.position.set(x, -1.9, z); trunk.castShadow = true; house.add(trunk);
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.9, 8), OLIVE);
      top.position.set(x, -0.6, z); top.castShadow = true; house.add(top);
    });
    const cat = new THREE.Group(); cat.position.set(1.05, -2.05, 2.2); house.add(cat);
    const catMat = mat(0x2b2620, 0.7);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 14), catMat);
    body.scale.set(1, 1.15, 0.9); body.position.y = 0.3; body.castShadow = true; cat.add(body);
    const head = new THREE.Group(); head.position.y = 0.78; cat.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), catMat);
    skull.castShadow = true; head.add(skull);
    [-0.14, 0.14].forEach((x) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 4), catMat);
      ear.position.set(x, 0.24, 0); head.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfabd2f }));
      eye.position.set(x * 0.62, 0.03, 0.21); head.add(eye);
    });
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.055, 8, 18, 2.1), mat(0xc25e2e, 0.7));
    tail.position.set(-0.3, 0.18, -0.05); tail.rotation.z = 0.7; cat.add(tail);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), mat(0xe8a33d, 0.3));
    bell.position.set(0, 0.52, 0.26); cat.add(bell);
    const ray = new THREE.Raycaster(); const pointer = new THREE.Vector2(-9, -9);
    let px = 0, py = 0; const greeted = new Set<string>();
    const WINDOW_LINES: Record<string, string> = { study: "The Study. First rule: we do talk about the Study.", library: "The Library. There is no place like home — this is mine.", gym: "Gym Room. Do you even lift? The flagship does.", arcade: "Arcade. Insert coin. Game over is not an option.", lab: "The Lab. May the Force be with whoever finds all five keys." };
    const setPointer = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      px = pointer.x; py = pointer.y;
    };
    const onClick = (e: PointerEvent) => {
      setPointer(e); ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(winMeshes, false)[0];
      if (hit) navRef.current(hit.object.userData.room as RoomId);
    };
    renderer.domElement.addEventListener("pointermove", setPointer);
    renderer.domElement.addEventListener("click", onClick);
    const resize = () => {
      const w = mount.clientWidth || 600, h = mount.clientHeight || 600;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      house.scale.setScalar(w < 520 ? 0.84 : 1);
    };
    resize(); const ro = new ResizeObserver(resize); ro.observe(mount);
    let raf = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(mount);
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible && !reduced) return;
      const t = clock.getElapsedTime();
      const scrollP = Math.min(1, window.scrollY / (window.innerHeight * 0.85));
      camera.position.z += ((13.5 - scrollP * 4.6) - camera.position.z) * 0.06;
      camera.position.y += ((1.1 - scrollP * 0.55) - camera.position.y) * 0.06;
      camera.position.x += (px * 0.9 - camera.position.x) * 0.04;
      camera.lookAt(0, 0.45, 0);
      house.rotation.y += (px * 0.13 - house.rotation.y) * 0.045;
      house.position.y = reduced ? 0 : Math.sin(t * 0.7) * 0.05;
      const open = Math.max(0, (scrollP - 0.25) / 0.75);
      hinge.rotation.y = -open * 1.85; spill.intensity = open * 16;
      (doorway.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.25 + open * 1.7;
      if (!reduced) {
        tail.rotation.y = Math.sin(t * 2.1) * 0.35;
        head.rotation.y += (px * 0.55 - head.rotation.y) * 0.07;
        head.rotation.x += (-py * 0.28 - head.rotation.x) * 0.07;
        cat.position.y = -2.05 + Math.abs(Math.sin(t * 1.6)) * 0.035;
        lampLight.intensity = 7 + Math.sin(t * 7.3) * 0.5;
      }
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(winMeshes, false)[0];
      const hovered = hit ? (hit.object.userData.room as RoomId) : null;
      renderer.domElement.style.cursor = hovered ? "pointer" : "";
      if (hovered && !greeted.has(hovered)) {
        greeted.add(hovered);
        window.dispatchEvent(new CustomEvent("gs-cat", { detail: { message: WINDOW_LINES[hovered] } }));
      }
      WINDOWS.forEach((w, i) => {
        const m = winMeshes[i].material as THREE.MeshStandardMaterial;
        const target = hovered === w.id ? 2.1 : 0.85 + (reduced ? 0 : Math.sin(t * 1.4 + i * 1.7) * 0.14);
        m.emissiveIntensity += (target - m.emissiveIntensity) * 0.14;
        const sp = labels[i].material as THREE.SpriteMaterial;
        sp.opacity += ((hovered === w.id ? 1 : 0) - sp.opacity) * 0.16;
      });
      renderer.render(scene, camera);
      if (reduced) cancelAnimationFrame(raf);
    };
    tick();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      renderer.domElement.removeEventListener("pointermove", setPointer);
      renderer.domElement.removeEventListener("click", onClick);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Sprite) {
          o.geometry?.dispose?.();
          const m = o.material as THREE.Material & { map?: THREE.Texture };
          m.map?.dispose(); m.dispose();
        }
      });
      renderer.dispose(); mount.removeChild(renderer.domElement);
    };
  }, []);
  return <div ref={mountRef} className="hero-house" role="img"
    aria-label="The Engineer's House at night — lit windows for the Study, Library, Gym Room, Arcade and Lab. Click a window to walk to that room." />;
}
