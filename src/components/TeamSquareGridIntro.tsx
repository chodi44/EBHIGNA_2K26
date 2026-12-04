import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { UNIFIED_TEAM_MEMBERS, type UnifiedTeamMember } from "../data/teamDirectoryData";

interface TeamSquareGridIntroProps {
  onWebglFailure?: () => void;
}

const CELL_SIZE = 1.5;
const CELLS_ACROSS = 6; // 6 * 1.5 = 9.0 width & height
const HALF_EXTENT = (CELL_SIZE * CELLS_ACROSS) / 2; // 4.5
const CELLS_PER_SEG = 3; // 4.5 units deep per segment
const SEG_DEPTH = CELL_SIZE * CELLS_PER_SEG;
const SEG_COUNT = 14;
const TOTAL_SPAN = SEG_DEPTH * SEG_COUNT;

function parseObjectPosition(posStr: string): [number, number] {
  const parts = posStr.trim().split(/\s+/);
  const px = parseFloat(parts[0] || "50") / 100;
  const py = parseFloat(parts[1] || "12") / 100;
  return [
    Number.isFinite(px) ? Math.min(1, Math.max(0, px)) : 0.5,
    Number.isFinite(py) ? Math.min(1, Math.max(0, py)) : 0.12,
  ];
}

function createSquareCellPhotoTexture(
  member: UnifiedTeamMember,
  img: HTMLImageElement,
  size: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#080B14";
    ctx.fillRect(0, 0, size, size);

    const [posX, posY] = parseObjectPosition(member.imagePosition);
    const srcRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;

    if (srcRatio > 1) {
      sw = img.naturalHeight;
      sx = (img.naturalWidth - sw) * posX;
    } else if (srcRatio < 1) {
      sh = img.naturalWidth;
      sy = (img.naturalHeight - sh) * posY;
    }

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);

    // Subtle dark edge & electric-blue cell border
    ctx.fillStyle = "rgba(5, 7, 13, 0.22)";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "rgba(37, 99, 255, 0.85)";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, size - 4, size - 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function buildSquareSegmentGridGeometry(): THREE.BufferGeometry {
  const verts: number[] = [];
  const pushSeg = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
    verts.push(x1, y1, z1, x2, y2, z2);
  };

  for (let zi = 0; zi <= CELLS_PER_SEG; zi++) {
    const z = -zi * CELL_SIZE;
    // Closed square cross-section loop
    pushSeg(-HALF_EXTENT, -HALF_EXTENT, z, HALF_EXTENT, -HALF_EXTENT, z);
    pushSeg(HALF_EXTENT, -HALF_EXTENT, z, HALF_EXTENT, HALF_EXTENT, z);
    pushSeg(HALF_EXTENT, HALF_EXTENT, z, -HALF_EXTENT, HALF_EXTENT, z);
    pushSeg(-HALF_EXTENT, HALF_EXTENT, z, -HALF_EXTENT, -HALF_EXTENT, z);
  }

  // Longitudinal lines dividing floor, ceiling, left & right walls into equal square cells
  for (let i = 0; i <= CELLS_ACROSS; i++) {
    const coord = -HALF_EXTENT + i * CELL_SIZE;
    // Floor
    pushSeg(coord, -HALF_EXTENT, 0, coord, -HALF_EXTENT, -SEG_DEPTH);
    // Ceiling
    pushSeg(coord, HALF_EXTENT, 0, coord, HALF_EXTENT, -SEG_DEPTH);
    // Left wall
    pushSeg(-HALF_EXTENT, coord, 0, -HALF_EXTENT, coord, -SEG_DEPTH);
    // Right wall
    pushSeg(HALF_EXTENT, coord, 0, HALF_EXTENT, coord, -SEG_DEPTH);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  return geom;
}

function computeResponsiveFov(aspect: number): number {
  if (aspect >= 1.0) return 64;
  const halfH = THREE.MathUtils.degToRad(34);
  const vFov = 2 * Math.atan(Math.tan(halfH) / Math.max(0.42, aspect));
  return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(vFov), 64, 98);
}

export function TeamSquareGridIntro({ onWebglFailure }: TeamSquareGridIntroProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const onFailureRef = useRef(onWebglFailure);
  onFailureRef.current = onWebglFailure;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: window.innerWidth >= 768,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      onFailureRef.current?.();
      return;
    }

    if (!renderer.getContext()) {
      renderer.dispose();
      onFailureRef.current?.();
      return;
    }

    const lowPower = window.innerWidth < 768;
    const width = Math.max(280, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    const aspect = width / height;

    renderer.setPixelRatio(Math.min(lowPower ? 1.25 : 1.75, window.devicePixelRatio || 1));
    renderer.setClearColor(0x05070d, 1);
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.setAttribute("aria-hidden", "true");
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05070d, aspect < 1 ? 0.034 : 0.04);

    const camera = new THREE.PerspectiveCamera(computeResponsiveFov(aspect), aspect, 0.1, 75);
    camera.position.set(0, 0, aspect < 1 ? 2.4 : 1.5);

    const gridGeom = buildSquareSegmentGridGeometry();
    const gridMat = new THREE.LineBasicMaterial({
      color: 0x2563ff,
      transparent: true,
      opacity: 0.56,
    });

    const cellPlaneGeom = new THREE.PlaneGeometry(CELL_SIZE - 0.12, CELL_SIZE - 0.12);
    const photoMembers = UNIFIED_TEAM_MEMBERS.filter((m) => Boolean(m.image));
    const texSize = lowPower ? 192 : 256;
    const memberMaterials = new Map<string, THREE.MeshBasicMaterial>();
    const texturesToDispose: THREE.Texture[] = [];

    photoMembers.forEach((m) => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x101827,
        transparent: true,
        opacity: 0.92,
      });
      memberMaterials.set(m.id, mat);
    });

    // Build endlessly wrapping square tunnel segments with scattered team photo cells
    const segments: THREE.Group[] = [];
    const wallSlots: {
      px: number;
      py: number;
      pz: number;
      rx: number;
      ry: number;
    }[] = [
      // Left wall
      { px: -HALF_EXTENT + 0.03, py: -CELL_SIZE * 1.5, pz: -CELL_SIZE * 0.5, rx: 0, ry: Math.PI / 2 },
      { px: -HALF_EXTENT + 0.03, py: CELL_SIZE * 0.5, pz: -CELL_SIZE * 1.5, rx: 0, ry: Math.PI / 2 },
      { px: -HALF_EXTENT + 0.03, py: -CELL_SIZE * 0.5, pz: -CELL_SIZE * 2.5, rx: 0, ry: Math.PI / 2 },
      // Right wall
      { px: HALF_EXTENT - 0.03, py: CELL_SIZE * 1.5, pz: -CELL_SIZE * 0.5, rx: 0, ry: -Math.PI / 2 },
      { px: HALF_EXTENT - 0.03, py: -CELL_SIZE * 0.5, pz: -CELL_SIZE * 1.5, rx: 0, ry: -Math.PI / 2 },
      { px: HALF_EXTENT - 0.03, py: CELL_SIZE * 0.5, pz: -CELL_SIZE * 2.5, rx: 0, ry: -Math.PI / 2 },
      // Floor
      { px: -CELL_SIZE * 1.5, py: -HALF_EXTENT + 0.03, pz: -CELL_SIZE * 0.5, rx: -Math.PI / 2, ry: 0 },
      { px: CELL_SIZE * 1.5, py: -HALF_EXTENT + 0.03, pz: -CELL_SIZE * 2.5, rx: -Math.PI / 2, ry: 0 },
      // Ceiling
      { px: CELL_SIZE * 0.5, py: HALF_EXTENT - 0.03, pz: -CELL_SIZE * 1.5, rx: Math.PI / 2, ry: 0 },
      { px: -CELL_SIZE * 1.5, py: HALF_EXTENT - 0.03, pz: -CELL_SIZE * 2.5, rx: Math.PI / 2, ry: 0 },
    ];

    let photoCursor = 0;
    for (let s = 0; s < SEG_COUNT; s++) {
      const grp = new THREE.Group();
      grp.position.set(0, 0, -s * SEG_DEPTH);

      const lines = new THREE.LineSegments(gridGeom, gridMat);
      grp.add(lines);

      // Populate ~4 cells per segment across floor, ceiling, and both walls
      if (photoMembers.length > 0) {
        const chosenIndices = [
          s % wallSlots.length,
          (s + 3) % wallSlots.length,
          (s + 6) % wallSlots.length,
          (s + 8) % wallSlots.length,
        ];
        chosenIndices.forEach((slotIdx) => {
          const slot = wallSlots[slotIdx];
          const member = photoMembers[photoCursor % photoMembers.length];
          photoCursor++;
          const mat = memberMaterials.get(member.id);
          if (mat) {
            const tile = new THREE.Mesh(cellPlaneGeom, mat);
            tile.position.set(slot.px, slot.py, slot.pz);
            tile.rotation.set(slot.rx, slot.ry, 0);
            grp.add(tile);
          }
        });
      }

      scene.add(grp);
      segments.push(grp);
    }

    // Load real team photo textures progressively and reveal canvas once first batch is ready
    const loadPhoto = (member: UnifiedTeamMember) =>
      new Promise<void>((resolve) => {
        if (!member.image) {
          resolve();
          return;
        }
        const img = new Image();
        img.onload = () => {
          if (disposed) {
            resolve();
            return;
          }
          const tex = createSquareCellPhotoTexture(member, img, texSize);
          texturesToDispose.push(tex);
          const mat = memberMaterials.get(member.id);
          if (mat) {
            mat.color.setHex(0xffffff);
            mat.map = tex;
            mat.needsUpdate = true;
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = member.image;
      });

    const firstBatch = photoMembers.slice(0, 6);
    Promise.all(firstBatch.map(loadPhoto)).then(() => {
      if (disposed) return;
      setReady(true);
      void Promise.all(photoMembers.slice(6).map(loadPhoto));
    });

    const pointerTarget = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (window.innerWidth < 768) return;
      pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.24;
      pointerTarget.y = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.16;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!renderer || !container) return;
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      const asp = w / h;
      camera.fov = computeResponsiveFov(asp);
      camera.aspect = asp;
      camera.position.z = asp < 1 ? 2.4 : 1.5;
      camera.updateProjectionMatrix();
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.density = asp < 1 ? 0.034 : 0.04;
      }
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize, { passive: true });
    const resizeObs =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    resizeObs?.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    const SPEED_Z = 2.6; // slow endless forward glide

    const tick = (now: number) => {
      if (disposed || !renderer) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        seg.position.z += SPEED_Z * dt;
        if (seg.position.z > SEG_DEPTH) {
          seg.position.z -= TOTAL_SPAN;
        }
      }

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointerTarget.x, 0.05);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointerTarget.y, 0.05);
      camera.lookAt(0, 0, -24);

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      resizeObs?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      if (renderer) {
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }
      gridGeom.dispose();
      gridMat.dispose();
      cellPlaneGeom.dispose();
      memberMaterials.forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());
    };
  }, []);

  return (
    <div
      ref={hostRef}
      data-testid="team-square-grid-tunnel"
      data-ready={ready ? "true" : "false"}
      className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-400 ${
        ready ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    />
  );
}
