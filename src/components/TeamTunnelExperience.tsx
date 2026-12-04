import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  TEAM_GROUPS,
  TEAM_GROUP_START_INDEX,
  type TeamGroupId,
  type UnifiedTeamMember,
} from "../data/teamDirectoryData";

interface TeamTunnelExperienceProps {
  members: UnifiedTeamMember[];
  activeIndex: number;
  isPlaying: boolean;
  onChangeIndex: (next: number) => void;
  onStep: (delta: number) => void;
  onTogglePlay: () => void;
  onSelectMember: (member: UnifiedTeamMember) => void;
  onSkipToDirectory: () => void;
  onComplete: () => void;
  onWebglFailure: () => void;
}

const STEP_Z = 4.8;
const DWELL_MS = 2300;

function computeJourneyFov(aspect: number): number {
  if (aspect >= 1.0) return 50;
  const minHalfH = THREE.MathUtils.degToRad(27);
  const vFov = 2 * Math.atan(Math.tan(minHalfH) / Math.max(0.42, aspect));
  return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(vFov), 50, 88);
}

function parseObjectPosition(posStr: string): [number, number] {
  const parts = posStr.trim().split(/\s+/);
  const px = parseFloat(parts[0] || "50") / 100;
  const py = parseFloat(parts[1] || "12") / 100;
  return [
    Number.isFinite(px) ? Math.min(1, Math.max(0, px)) : 0.5,
    Number.isFinite(py) ? Math.min(1, Math.max(0, py)) : 0.12,
  ];
}

function drawMemberCardTexture(
  member: UnifiedTeamMember,
  img: HTMLImageElement | null,
  texW: number,
  texH: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = texW;
  canvas.height = texH;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Card background
    ctx.fillStyle = "#0B0E17";
    ctx.fillRect(0, 0, texW, texH);

    // Subtle 4:5 portrait frame region
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const targetRatio = texW / texH;
      const srcRatio = img.naturalWidth / img.naturalHeight;
      const [posX, posY] = parseObjectPosition(member.imagePosition);

      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      if (srcRatio > targetRatio) {
        sw = img.naturalHeight * targetRatio;
        sx = (img.naturalWidth - sw) * posX;
      } else {
        sh = img.naturalWidth / targetRatio;
        sy = (img.naturalHeight - sh) * posY;
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, texW, texH);

      // Subtle bottom gradient vignette for visual depth
      const grad = ctx.createLinearGradient(0, texH * 0.68, 0, texH);
      grad.addColorStop(0, "rgba(5, 7, 13, 0)");
      grad.addColorStop(1, "rgba(5, 7, 13, 0.72)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, texH * 0.68, texW, texH * 0.32);
    } else {
      // Initials placeholder card (no generated face)
      ctx.fillStyle = "#080B14";
      ctx.fillRect(0, 0, texW, texH);

      ctx.strokeStyle = "rgba(37, 99, 255, 0.22)";
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, texW - 36, texH - 36);

      ctx.fillStyle = "#F5F5F5";
      ctx.font = `700 ${Math.round(texW * 0.22)}px "Space Grotesk", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(member.initials, texW / 2, texH / 2);
    }

    // Electric-blue top accent hairline
    ctx.fillStyle = "#2563FF";
    ctx.fillRect(0, 0, texW, Math.max(4, Math.round(texH * 0.012)));

    // Fine outer frame border
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, texW - 2, texH - 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function TeamTunnelExperience({
  members,
  activeIndex,
  isPlaying,
  onChangeIndex,
  onStep,
  onTogglePlay,
  onSelectMember,
  onSkipToDirectory,
  onComplete,
  onWebglFailure,
}: TeamTunnelExperienceProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const wheelCooldownRef = useRef(0);
  const [assetsReady, setAssetsReady] = useState(false);
  const [finishing, setFinishing] = useState(false);

  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const onSelectMemberRef = useRef(onSelectMember);
  onSelectMemberRef.current = onSelectMember;
  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;
  const onWebglFailureRef = useRef(onWebglFailure);
  onWebglFailureRef.current = onWebglFailure;

  const activeMember = members[activeIndex] || members[0];
  const activeGroup = useMemo(
    () => TEAM_GROUPS.find((g) => g.id === activeMember.primaryGroupId) || TEAM_GROUPS[0],
    [activeMember.primaryGroupId]
  );

  // Finite auto-advance timer with comfortable readable dwell per member
  useEffect(() => {
    if (!isPlaying || !assetsReady || finishing) return;
    const timer = window.setTimeout(() => {
      if (activeIndex < members.length - 1) {
        onChangeIndex(activeIndex + 1);
      } else {
        setFinishing(true);
        window.setTimeout(() => {
          onComplete();
        }, 420);
      }
    }, DWELL_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, assetsReady, finishing, isPlaying, members.length, onChangeIndex, onComplete]);

  // Single Three.js WebGLRenderer tunnel with progressive texture loading & clean disposal
  useEffect(() => {
    const container = stageRef.current;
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
      onWebglFailureRef.current();
      return;
    }

    if (!renderer.getContext()) {
      renderer.dispose();
      onWebglFailureRef.current();
      return;
    }

    const lowPower =
      window.innerWidth < 768 ||
      (typeof navigator !== "undefined" && (navigator.hardwareConcurrency || 4) <= 2);

    const texW = lowPower ? 256 : 384;
    const texH = lowPower ? 320 : 480;

    renderer.setPixelRatio(Math.min(lowPower ? 1.25 : 1.75, window.devicePixelRatio || 1));
    renderer.setClearColor(0x05070d, 1);

    const width = Math.max(280, container.clientWidth);
    const height = Math.max(360, container.clientHeight);
    const aspect = width / height;
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.opacity = "0";
    renderer.domElement.style.transition = "opacity 320ms ease";
    renderer.domElement.setAttribute("aria-hidden", "true");
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05070d, aspect < 1 ? 0.032 : 0.036);

    const camera = new THREE.PerspectiveCamera(computeJourneyFov(aspect), aspect, 0.1, 80);
    const initNarrow = window.innerWidth < 768;
    camera.position.set(0, 0, -activeIndexRef.current * STEP_Z + (initNarrow ? 6.4 : 4.9));

    // Full-screen architectural electric-blue square grid tunnel (floor, ceiling, left & right walls)
    const cellSize = 1.6;
    const cellsAcross = 6; // 9.6 span
    const halfSpan = (cellSize * cellsAcross) / 2; // 4.8
    const segDepth = STEP_Z;
    const gridVerts: number[] = [];
    const pushSeg = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
      gridVerts.push(x1, y1, z1, x2, y2, z2);
    };
    for (let zi = 0; zi <= 3; zi++) {
      const z = -(zi / 3) * segDepth;
      pushSeg(-halfSpan, -halfSpan, z, halfSpan, -halfSpan, z);
      pushSeg(halfSpan, -halfSpan, z, halfSpan, halfSpan, z);
      pushSeg(halfSpan, halfSpan, z, -halfSpan, halfSpan, z);
      pushSeg(-halfSpan, halfSpan, z, -halfSpan, -halfSpan, z);
    }
    for (let i = 0; i <= cellsAcross; i++) {
      const coord = -halfSpan + i * cellSize;
      pushSeg(coord, -halfSpan, 0, coord, -halfSpan, -segDepth);
      pushSeg(coord, halfSpan, 0, coord, halfSpan, -segDepth);
      pushSeg(-halfSpan, coord, 0, -halfSpan, coord, -segDepth);
      pushSeg(halfSpan, coord, 0, halfSpan, coord, -segDepth);
    }
    const ringGeom = new THREE.BufferGeometry();
    ringGeom.setAttribute("position", new THREE.Float32BufferAttribute(gridVerts, 3));
    const ringMat = new THREE.LineBasicMaterial({
      color: 0x2563ff,
      transparent: true,
      opacity: 0.42,
    });
    const rings: THREE.LineSegments[] = [];
    const ringCount = lowPower ? 14 : 26;
    for (let i = 0; i < ringCount; i++) {
      const seg = new THREE.LineSegments(ringGeom, ringMat);
      seg.position.set(0, 0, -i * segDepth + 4);
      scene.add(seg);
      rings.push(seg);
    }

    // Subtle atmospheric blue-white corridor motes
    const moteCount = lowPower ? 45 : 110;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = ((i * 73) % 100 - 50) * 0.18;
      motePos[i * 3 + 1] = ((i * 37) % 100 - 50) * 0.09;
      motePos[i * 3 + 2] = -((i * 19) % 240);
    }
    const moteGeom = new THREE.BufferGeometry();
    moteGeom.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0x60a5fa,
      size: 0.045,
      transparent: true,
      opacity: 0.35,
    });
    const motes = new THREE.Points(moteGeom, moteMat);
    scene.add(motes);

    // Card meshes & textures
    const cardGeom = new THREE.PlaneGeometry(2.0, 2.5); // exact 4:5 aspect ratio
    const cardMeshes: {
      mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
      member: UnifiedTeamMember;
      side: number;
      baseZ: number;
      texture: THREE.CanvasTexture;
    }[] = [];

    const texturesToDispose: THREE.Texture[] = [];
    const materialsToDispose: THREE.Material[] = [];

    members.forEach((member, idx) => {
      const side = idx % 2 === 0 ? -1 : 1;
      const baseZ = -idx * STEP_Z;
      const initTex = drawMemberCardTexture(member, null, texW, texH);
      texturesToDispose.push(initTex);

      const mat = new THREE.MeshBasicMaterial({
        map: initTex,
        transparent: true,
        opacity: idx === activeIndexRef.current ? 1 : 0.36,
      });
      materialsToDispose.push(mat);

      const mesh = new THREE.Mesh(cardGeom, mat);
      mesh.position.set(side * 2.5, Math.sin(idx * 0.7) * 0.16, baseZ);
      mesh.rotation.y = side * -0.15;
      mesh.userData = { journeyIndex: idx };
      scene.add(mesh);

      cardMeshes.push({ mesh, member, side, baseZ, texture: initTex });
    });

    // Progressive portrait loader: prioritize first visible cards cleanly before revealing
    const loadPortraitFor = (item: (typeof cardMeshes)[number]): Promise<void> =>
      new Promise((resolve) => {
        if (!item.member.image) {
          resolve();
          return;
        }
        const img = new Image();
        img.onload = () => {
          if (disposed) {
            resolve();
            return;
          }
          const newTex = drawMemberCardTexture(item.member, img, texW, texH);
          texturesToDispose.push(newTex);
          item.mesh.material.map = newTex;
          item.mesh.material.needsUpdate = true;
          item.texture.dispose();
          item.texture = newTex;
          resolve();
        };
        img.onerror = () => resolve();
        img.src = item.member.image;
      });

    const initialCount = Math.min(8, cardMeshes.length);
    Promise.all(cardMeshes.slice(0, initialCount).map(loadPortraitFor)).then(() => {
      if (disposed) return;
      if (renderer) renderer.domElement.style.opacity = "1";
      setAssetsReady(true);
      // Stream remaining portraits progressively in background
      void (async () => {
        for (let i = initialCount; i < cardMeshes.length; i += 4) {
          if (disposed) break;
          await Promise.all(cardMeshes.slice(i, i + 4).map(loadPortraitFor));
        }
      })();
    });

    const onResize = () => {
      if (!renderer || !container) return;
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      const asp = w / h;
      camera.fov = computeJourneyFov(asp);
      camera.aspect = asp;
      camera.updateProjectionMatrix();
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.density = asp < 1 ? 0.032 : 0.036;
      }
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize, { passive: true });
    const resizeObs =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    resizeObs?.observe(container);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onCanvasClick = (e: MouseEvent) => {
      if (!renderer) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        cardMeshes.map((c) => c.mesh),
        false
      );
      const hit = hits[0];
      if (hit && typeof hit.object.userData.journeyIndex === "number") {
        const picked = members[hit.object.userData.journeyIndex];
        if (picked) onSelectMemberRef.current(picked);
      }
    };
    renderer.domElement.addEventListener("click", onCanvasClick);

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 12) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelCooldownRef.current < 240) return;
      wheelCooldownRef.current = now;
      onStepRef.current(e.deltaY > 0 ? 1 : -1);
    };
    container.addEventListener("wheel", onWheel, { passive: false });

    let rafId = 0;
    const renderLoop = () => {
      if (disposed || !renderer) return;
      const idx = activeIndexRef.current;
      const activeItem = cardMeshes[idx];
      const narrow = window.innerWidth < 768;
      const targetCamZ = (activeItem ? activeItem.baseZ : 0) + (narrow ? 6.4 : 4.9);
      const targetCamX = activeItem ? (narrow ? 0 : itemSideOffset(activeItem.side)) : 0;

      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.085);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.085);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0, 0.085);

      // Keep the square 3D grid tunnel wrapping cleanly around current camera depth
      const ringSpan = ringCount * STEP_Z;
      for (let r = 0; r < rings.length; r++) {
        const ring = rings[r];
        while (ring.position.z - camera.position.z > STEP_Z) {
          ring.position.z -= ringSpan;
        }
        while (ring.position.z - camera.position.z < -ringSpan + STEP_Z) {
          ring.position.z += ringSpan;
        }
      }

      for (let i = 0; i < cardMeshes.length; i++) {
        const item = cardMeshes[i];
        const dist = Math.abs(i - idx);
        if (lowPower && dist > 6) {
          item.mesh.visible = false;
          continue;
        }
        item.mesh.visible = true;

        const isActive = i === idx;
        const focusX = narrow ? 0 : -1.2;
        const focusY = narrow ? 0.56 : 0.05;
        const restX = item.side * (narrow ? 2.4 : 3.2);
        const restY = Math.sin(i * 0.7) * 0.18;
        const targetX = isActive ? focusX : restX;
        const targetY = isActive ? focusY : restY;
        const targetRot = isActive ? (narrow ? 0 : 0.08) : item.side * -0.18;
        const targetScale = isActive ? (narrow ? 0.78 : 1.18) : narrow ? 0.48 : 0.86;
        const targetOpacity = isActive ? 1.0 : Math.max(0.14, 0.42 - dist * 0.06);

        item.mesh.position.x = THREE.MathUtils.lerp(item.mesh.position.x, targetX, 0.1);
        item.mesh.position.y = THREE.MathUtils.lerp(item.mesh.position.y, targetY, 0.1);
        item.mesh.rotation.y = THREE.MathUtils.lerp(item.mesh.rotation.y, targetRot, 0.1);
        const s = THREE.MathUtils.lerp(item.mesh.scale.x, targetScale, 0.1);
        item.mesh.scale.setScalar(s);
        item.mesh.material.opacity = THREE.MathUtils.lerp(
          item.mesh.material.opacity,
          targetOpacity,
          0.1
        );
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderLoop);
    };
    function itemSideOffset(side: number) {
      return side * 0.16;
    }
    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      container.removeEventListener("wheel", onWheel);
      resizeObs?.disconnect();
      if (renderer) {
        renderer.domElement.removeEventListener("click", onCanvasClick);
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }
      cardGeom.dispose();
      ringGeom.dispose();
      ringMat.dispose();
      moteGeom.dispose();
      moteMat.dispose();
      materialsToDispose.forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());
    };
  }, [members]);

  return (
    <section
      aria-label="3D Team Introduction Tunnel"
      className={`relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#05070D] pt-16 pb-3 sm:pt-20 sm:pb-5 transition-opacity duration-400 ${
        finishing ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Full-Screen 3D WebGL Tunnel Background Layer */}
      <div
        ref={stageRef}
        data-testid="team-tunnel-stage"
        data-ready={assetsReady ? "true" : "false"}
        className="absolute inset-0 z-0 h-full w-full"
      >
        {!assetsReady && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-xs uppercase tracking-[0.1em] text-[#A1A1AA]">
            Loading team portraits...
          </div>
        )}
      </div>

      {/* Top Category Jump Bar & View All Members (single sleek row on mobile & desktop) */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-3 md:px-10">
        <div className="flex items-center justify-between gap-2 rounded-md border border-[#27272A]/90 bg-[#05070D]/82 px-2.5 py-1.5 backdrop-blur-md sm:px-3 sm:py-2">
          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 sm:gap-2">
            {TEAM_GROUPS.map((grp) => {
              const selected = activeMember.groupIds.includes(grp.id);
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => onChangeIndex(TEAM_GROUP_START_INDEX[grp.id as TeamGroupId])}
                  className={`shrink-0 min-h-[34px] border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors cursor-pointer sm:min-h-[38px] sm:px-3 sm:tracking-[0.08em] ${
                    selected
                      ? "border-[#2563FF] bg-[#2563FF]/25 text-[#F5F5F5]"
                      : "border-[#27272A] bg-[#0B0E17]/90 text-[#A1A1AA] hover:border-[#2563FF] hover:text-[#F5F5F5]"
                  }`}
                >
                  {grp.orderNumber} {grp.shortLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onSkipToDirectory}
            className="shrink-0 min-h-[34px] border border-[#27272A] bg-[#111111]/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#F5F5F5] hover:border-[#2563FF] hover:text-[#2563FF] cursor-pointer sm:min-h-[38px] sm:px-4 sm:tracking-[0.08em]"
          >
            <span className="sm:hidden">Directory</span>
            <span className="hidden sm:inline">View All Members</span>
          </button>
        </div>
      </div>

      {/* Middle Area: Unobstructed 3D stage; mobile docks compact translucent card cleanly at bottom */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl flex-1 items-end justify-end px-3 py-2 md:items-center md:px-10 md:py-4">
        <div
          role="region"
          aria-live="polite"
          aria-label="Active team member details"
          className="pointer-events-auto w-full rounded-md border border-[#27272A] border-t-2 border-t-[#2563FF] bg-[#05070D]/86 p-3.5 backdrop-blur-md sm:p-6 md:max-w-[430px]"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#2563FF] sm:text-[11px] sm:tracking-[0.1em]">
                {activeGroup.orderNumber} / {activeGroup.label}
              </span>
              <span
                data-testid="journey-progress"
                className="font-mono text-[10px] tracking-[0.06em] text-[#A1A1AA] sm:text-[11px]"
              >
                Member {activeIndex + 1} of {members.length}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-3.5 sm:mt-4 sm:gap-4">
              {/* Thumbnail shown only on desktop (mobile displays the full 3D portrait cleanly above) */}
              <div className="hidden h-20 w-[64px] shrink-0 overflow-hidden rounded-sm border border-[#27272A] bg-[#05070D] md:block">
                {activeMember.image ? (
                  <img
                    src={activeMember.image}
                    alt={`${activeMember.name} — ${activeMember.primaryRole}`}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: activeMember.imagePosition }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#080B14] font-display text-lg font-bold text-[#F5F5F5]">
                    {activeMember.initials}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h2
                  data-testid="active-member-name"
                  className="break-words font-display text-lg font-bold leading-snug text-[#F5F5F5] sm:text-2xl"
                >
                  {activeMember.name}
                </h2>
                <p className="mt-0.5 text-xs text-[#A1A1AA] sm:mt-1 sm:text-sm">
                  {activeMember.primaryRole}
                </p>
              </div>

              {/* Compact details trigger inline on mobile */}
              <button
                type="button"
                onClick={() => onSelectMember(activeMember)}
                className="shrink-0 min-h-[38px] border border-[#2563FF] bg-[#2563FF]/15 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:bg-[#2563FF] hover:text-white cursor-pointer md:hidden"
              >
                Details
              </button>
            </div>

            <div className="mt-4 hidden space-y-1 border-t border-[#27272A] pt-3 md:block">
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#71717A]">
                RESPONSIBILITIES
              </p>
              <ul className="space-y-1 text-sm text-[#F5F5F5]">
                {activeMember.roles.map((r) => (
                  <li key={r}>· {r}</li>
                ))}
              </ul>
              {activeMember.department && (
                <p className="pt-1 font-mono text-[11px] text-[#A1A1AA]">
                  {activeMember.department}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 hidden flex-wrap items-center gap-3 md:flex">
            <button
              type="button"
              onClick={() => onSelectMember(activeMember)}
              className="min-h-[42px] border border-[#2563FF] bg-[#2563FF]/15 px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F5F5F5] transition-colors hover:bg-[#2563FF] hover:text-white cursor-pointer"
            >
              View Profile Details
            </button>
          </div>
        </div>
      </div>

      {/* Persistent Touch-Friendly Transport Controls (single sleek row on mobile & desktop) */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-3 md:px-10">
        <div className="flex items-center justify-between gap-1.5 rounded-md border border-[#27272A] bg-[#0B0E17]/88 px-2.5 py-2 backdrop-blur-md sm:gap-2.5 sm:px-3.5 sm:py-2.5">
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-pressed={!isPlaying}
              className="min-h-[40px] border border-[#2563FF] bg-[#2563FF]/15 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#F5F5F5] hover:bg-[#2563FF] hover:text-white cursor-pointer sm:min-h-[44px] sm:px-4 sm:text-[11px]"
            >
              {isPlaying ? "❚❚ Pause" : "▶ Play"}
            </button>

            <button
              type="button"
              onClick={() => onStep(-1)}
              disabled={activeIndex === 0}
              className="min-h-[40px] border border-[#27272A] bg-[#0B0E17] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#F5F5F5] transition-colors hover:border-[#2563FF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer sm:min-h-[44px] sm:px-4 sm:text-[11px]"
            >
              <span className="sm:hidden">← Prev</span>
              <span className="hidden sm:inline">← Previous</span>
            </button>

            <button
              type="button"
              onClick={() => onStep(1)}
              disabled={activeIndex === members.length - 1}
              className="min-h-[40px] border border-[#27272A] bg-[#0B0E17] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#F5F5F5] transition-colors hover:border-[#2563FF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer sm:min-h-[44px] sm:px-4 sm:text-[11px]"
            >
              Next →
            </button>
          </div>

          <button
            type="button"
            onClick={onSkipToDirectory}
            className="min-h-[40px] border border-[#27272A] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA] hover:border-[#2563FF] hover:text-[#F5F5F5] cursor-pointer sm:min-h-[44px] sm:px-4 sm:text-[11px]"
          >
            <span className="sm:hidden">Skip →</span>
            <span className="hidden sm:inline">Skip Intro →</span>
          </button>
        </div>
      </div>
    </section>
  );
}
