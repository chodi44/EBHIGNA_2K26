import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { HERO_FACE_FALLBACK_POINTS } from "../data/heroFaceFallbackPoints";

const GLYPHS = ["0", "1", "+", "X"];

export interface HeroAboutScrollState {
  /** 0 at Hero top -> 1 as About enters */
  heroToAbout: number;
  /** 0 through Hero/About center -> 1 as About scrolls upward toward Events */
  aboutExit: number;
  /** 1 across Hero and About -> fades cleanly to 0 as About leaves for Events */
  postAboutFade: number;
}

function createGlyphAtlas(): THREE.CanvasTexture {
  const cell = 64;
  const canvas = document.createElement("canvas");
  canvas.width = cell * GLYPHS.length;
  canvas.height = cell;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 42px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    GLYPHS.forEach((glyph, idx) => {
      ctx.fillText(glyph, idx * cell + cell / 2, cell / 2 + 2);
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface ImageHeadMap {
  w: number;
  h: number;
  r: Uint8ClampedArray;
  g: Uint8ClampedArray;
  b: Uint8ClampedArray;
  lum: Float32Array;
  blur: Float32Array;
}

function extractHeadPixels(img: HTMLImageElement): ImageHeadMap | undefined {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return undefined;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return undefined;

  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const n = w * h;
  const r = new Uint8ClampedArray(n);
  const g = new Uint8ClampedArray(n);
  const b = new Uint8ClampedArray(n);
  const lum = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const cr = data[i * 4];
    const cg = data[i * 4 + 1];
    const cb = data[i * 4 + 2];
    r[i] = cr;
    g[i] = cg;
    b[i] = cb;
    lum[i] = (0.299 * cr + 0.587 * cg + 0.114 * cb) / 255;
  }

  // O(N) separable sliding-window box blur for smooth cranial/facial 3D surface curvature
  const tmp = new Float32Array(n);
  const blur = new Float32Array(n);
  const rad = 5;
  const invSpan = 1 / (rad * 2 + 1);

  for (let y = 0; y < h; y++) {
    const rowOffset = y * w;
    let sum = lum[rowOffset] * (rad + 1);
    for (let k = 1; k <= rad; k++) {
      sum += lum[rowOffset + Math.min(w - 1, k)];
    }
    for (let x = 0; x < w; x++) {
      tmp[rowOffset + x] = sum * invSpan;
      const addIdx = Math.min(w - 1, x + rad + 1);
      const subIdx = Math.max(0, x - rad);
      sum += lum[rowOffset + addIdx] - lum[rowOffset + subIdx];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = tmp[x] * (rad + 1);
    for (let k = 1; k <= rad; k++) {
      sum += tmp[Math.min(h - 1, k) * w + x];
    }
    for (let y = 0; y < h; y++) {
      blur[y * w + x] = sum * invSpan;
      const addRow = Math.min(h - 1, y + rad + 1);
      const subRow = Math.max(0, y - rad);
      sum += tmp[addRow * w + x] - tmp[subRow * w + x];
    }
  }

  return { w, h, r, g, b, lum, blur };
}

let cachedHeadMap: ImageHeadMap | undefined;
let headMapPromise: Promise<ImageHeadMap | undefined> | null = null;

function loadCachedHeadMap(): Promise<ImageHeadMap | undefined> {
  if (cachedHeadMap) return Promise.resolve(cachedHeadMap);
  if (headMapPromise) return headMapPromise;

  headMapPromise = new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(undefined);
      return;
    }
    const trySrc = (src: string, fallbackOnFail: boolean) => {
      const img = new Image();
      img.onload = () => {
        const map = extractHeadPixels(img);
        if (map) cachedHeadMap = map;
        resolve(map);
      };
      img.onerror = () => {
        if (fallbackOnFail) {
          trySrc("/assets/wireframe-face.jpg", false);
        } else {
          resolve(undefined);
        }
      };
      img.src = src;
    };
    trySrc("/assets/hero-head.png", true);
  });

  return headMapPromise;
}

if (typeof window !== "undefined") {
  void loadCachedHeadMap();
}

interface CloudBuffers {
  positions: Float32Array;
  colors: Float32Array;
  seeds: Float32Array;
  isAscii: Float32Array;
  isPulseNode: Float32Array;
}

const cachedPointClouds = new Map<number, CloudBuffers>();

function sampleHeadColor(
  headMap: ImageHeadMap,
  x: number,
  y: number,
  spanW: number,
  spanH: number
) {
  const u = x / spanW + 0.5;
  const v = 0.5 - y / spanH;
  if (u < 0 || u >= 1 || v < 0 || v >= 1) {
    return { lum: 0, cr: 0, cg: 0, cb: 0, isBlue: false, normY: 0 };
  }
  const px = Math.min(headMap.w - 1, Math.max(0, Math.floor(u * headMap.w)));
  const py = Math.min(headMap.h - 1, Math.max(0, Math.floor(v * headMap.h)));
  const pid = py * headMap.w + px;
  const bright = headMap.lum[pid];
  const sr = headMap.r[pid] / 255;
  const sg = headMap.g[pid] / 255;
  const sb = headMap.b[pid] / 255;
  const isBlue = sb - sr > 0.24 && sb - sg > 0.1;

  if (isBlue) {
    return { lum: bright, cr: 0.22, cg: 0.56, cb: 1.0, isBlue: true, normY: 0.5 - v };
  }
  const boost = 1.15;
  return {
    lum: bright,
    cr: Math.min(1.0, sr * boost),
    cg: Math.min(1.0, sg * boost),
    cb: Math.min(1.0, sb * boost),
    isBlue: false,
    normY: 0.5 - v,
  };
}

/**
 * Closed, dual-hemisphere 3D anatomical head+neck BufferGeometry paired with
 * procedural 3D headset housing & temple node meshes, surface-sampled via
 * THREE.MeshSurfaceSampler.
 */
function build3DHeadAndHeadsetCloud(count: number, headMap: ImageHeadMap): CloudBuffers {
  const rand = seededRandom(202709);
  const aspectImg = headMap.h / headMap.w;
  const spanW = 2.42;
  const spanH = spanW * aspectImg;

  const cols = 90;
  const rows = 64;
  const frontPos: number[] = [];
  const backPos: number[] = [];
  const active = new Uint8Array((cols + 1) * (rows + 1));

  const getMaskVal = (nx: number, ny: number) => {
    const px = Math.min(headMap.w - 1, Math.max(0, Math.floor(nx * (headMap.w - 1))));
    const py = Math.min(headMap.h - 1, Math.max(0, Math.floor(ny * (headMap.h - 1))));
    const idx = py * headMap.w + px;
    return { lum: headMap.lum[idx], blur: headMap.blur[idx] };
  };

  for (let r = 0; r <= rows; r++) {
    const ny = r / rows;
    for (let c = 0; c <= cols; c++) {
      const nx = c / cols;
      const idx = r * (cols + 1) + c;
      const x = (nx - 0.5) * spanW;
      const y = (0.5 - ny) * spanH;
      const { lum, blur } = getMaskVal(nx, ny);

      active[idx] = blur > 0.085 || lum > 0.11 ? 1 : 0;

      const ex = (nx - 0.44) / 0.36;
      const ey = (ny - 0.44) / 0.42;
      const domeSq = Math.max(0, 1 - ex * ex - ey * ey);
      const craniumDome = Math.sqrt(domeSq) * 0.44;
      const zF = craniumDome + lum * 0.19 + blur * 0.16;
      const zB = -Math.sqrt(domeSq) * 0.36 - blur * 0.12 - 0.04;

      frontPos.push(x, y, zF);
      backPos.push(x, y, zB);
    }
  }

  const headVerts: number[] = [];
  const pushTri = (arr: number[], iA: number, iB: number, iC: number) => {
    headVerts.push(
      arr[iA * 3], arr[iA * 3 + 1], arr[iA * 3 + 2],
      arr[iB * 3], arr[iB * 3 + 1], arr[iB * 3 + 2],
      arr[iC * 3], arr[iC * 3 + 1], arr[iC * 3 + 2]
    );
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + 1;
      const d = (r + 1) * (cols + 1) + c;
      const e = d + 1;
      if (active[a] && active[b] && active[d]) {
        pushTri(frontPos, a, d, b);
        pushTri(backPos, a, b, d);
      }
      if (active[b] && active[d] && active[e]) {
        pushTri(frontPos, b, d, e);
        pushTri(backPos, b, e, d);
      }
    }
  }

  const headGeom = new THREE.BufferGeometry();
  headGeom.setAttribute("position", new THREE.Float32BufferAttribute(headVerts, 3));
  headGeom.computeVertexNormals();
  const dummyMat = new THREE.MeshBasicMaterial();
  const headMesh = new THREE.Mesh(headGeom, dummyMat);
  const headSampler = new MeshSurfaceSampler(headMesh).build();

  // Procedural 3D headset housing + temple dial + headband arch
  const earShape = new THREE.Shape();
  const ew = 0.24;
  const eh = 0.26;
  const er = 0.065;
  earShape.moveTo(-ew + er, -eh);
  earShape.lineTo(ew - er, -eh);
  earShape.quadraticCurveTo(ew, -eh, ew, -eh + er);
  earShape.lineTo(ew, eh - er);
  earShape.quadraticCurveTo(ew, eh, ew - er, eh);
  earShape.lineTo(-ew + er, eh);
  earShape.quadraticCurveTo(-ew, eh, -ew, eh - er);
  earShape.lineTo(-ew, -eh + er);
  earShape.quadraticCurveTo(-ew, -eh, -ew + er, -eh);

  const earGeom = new THREE.ExtrudeGeometry(earShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  earGeom.center();
  earGeom.rotateY(0.38);
  earGeom.rotateZ(-0.18);
  earGeom.translate(-0.22, -0.04, 0.34);

  const nodeGeom = new THREE.TorusGeometry(0.085, 0.025, 12, 28);
  nodeGeom.rotateY(0.36);
  nodeGeom.translate(-0.12, 0.36, 0.32);

  const bandGeom = new THREE.TorusGeometry(0.56, 0.032, 10, 36, Math.PI * 0.92);
  bandGeom.rotateZ(0.82);
  bandGeom.rotateY(0.32);
  bandGeom.translate(-0.08, 0.18, 0.12);

  const earMesh = new THREE.Mesh(earGeom, dummyMat);
  const nodeMesh = new THREE.Mesh(nodeGeom, dummyMat);
  const bandMesh = new THREE.Mesh(bandGeom, dummyMat);

  const earSampler = new MeshSurfaceSampler(earMesh).build();
  const nodeSampler = new MeshSurfaceSampler(nodeMesh).build();
  const bandSampler = new MeshSurfaceSampler(bandMesh).build();

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const isAscii = new Float32Array(count);
  const isPulseNode = new Float32Array(count);

  const tmpPos = new THREE.Vector3();
  const tmpNorm = new THREE.Vector3();

  const totalPx = headMap.w * headMap.h;
  const cdf = new Float32Array(totalPx);
  let acc = 0;
  for (let i = 0; i < totalPx; i++) {
    const l = headMap.lum[i];
    const sr = headMap.r[i] / 255;
    const sg = headMap.g[i] / 255;
    const sb = headMap.b[i] / 255;
    const isVividBlue = sb - sr > 0.24 && sb - sg > 0.1;
    const prob = l > 0.07 ? Math.pow(l, 1.05) * (isVividBlue ? 1.5 : 1.0) : 0;
    acc += prob;
    cdf[i] = acc;
  }
  if (acc > 0) {
    for (let i = 0; i < totalPx; i++) cdf[i] /= acc;
  }
  const pickPixel = (uVal: number) => {
    let lo = 0;
    let hi = cdf.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < uVal) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    seeds[i] = rand();
    const role = rand();

    if (role < 0.72) {
      const pid = pickPixel(rand());
      const px = pid % headMap.w;
      const py = Math.floor(pid / headMap.w);
      const nx = (px + rand() - 0.5) / headMap.w;
      const ny = (py + rand() - 0.5) / headMap.h;

      const x = (nx - 0.5) * spanW;
      const y = (0.5 - ny) * spanH;
      const ex = (nx - 0.44) / 0.36;
      const ey = (ny - 0.44) / 0.42;
      const domeSq = Math.max(0, 1 - ex * ex - ey * ey);
      const bright = headMap.lum[pid];
      const blurred = headMap.blur[pid];
      const z = Math.sqrt(domeSq) * 0.44 + bright * 0.19 + blurred * 0.16 + (rand() - 0.5) * 0.02;

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;

      const cInfo = sampleHeadColor(headMap, x, y, spanW, spanH);
      colors[i3] = cInfo.cr;
      colors[i3 + 1] = cInfo.cg;
      colors[i3 + 2] = cInfo.cb;
      isPulseNode[i] = cInfo.isBlue && cInfo.normY < -0.08 && bright > 0.34 ? 1.0 : 0.0;
      isAscii[i] = !cInfo.isBlue && bright > 0.58 && rand() < 0.09 ? 1.0 : 0.0;
    } else if (role < 0.90) {
      headSampler.sample(tmpPos, tmpNorm);
      positions[i3] = tmpPos.x;
      positions[i3 + 1] = tmpPos.y;
      positions[i3 + 2] = tmpPos.z;

      const cInfo = sampleHeadColor(headMap, tmpPos.x, tmpPos.y, spanW, spanH);
      const isBackFace = tmpPos.z < 0;
      const rimShade = Math.max(0.28, 0.52 + tmpNorm.x * 0.25 + tmpNorm.z * 0.3);
      if (isBackFace) {
        const blueRim = Math.abs(tmpNorm.z) < 0.35 && rand() < 0.35;
        colors[i3] = blueRim ? 0.22 : 0.44 * rimShade;
        colors[i3 + 1] = blueRim ? 0.56 : 0.52 * rimShade;
        colors[i3 + 2] = blueRim ? 1.0 : 0.68 * rimShade;
        isPulseNode[i] = blueRim ? 0.8 : 0.0;
      } else {
        colors[i3] = cInfo.cr * rimShade;
        colors[i3 + 1] = cInfo.cg * rimShade;
        colors[i3 + 2] = cInfo.cb * rimShade;
      }
    } else {
      const partRoll = rand();
      if (partRoll < 0.55) earSampler.sample(tmpPos, tmpNorm);
      else if (partRoll < 0.78) nodeSampler.sample(tmpPos, tmpNorm);
      else bandSampler.sample(tmpPos, tmpNorm);

      positions[i3] = tmpPos.x;
      positions[i3 + 1] = tmpPos.y;
      positions[i3 + 2] = tmpPos.z;

      const rimLight = Math.max(0.38, 0.58 + tmpNorm.z * 0.35 + tmpNorm.x * 0.22);
      const edgeAccent = Math.abs(tmpNorm.z) < 0.45 || partRoll >= 0.55;
      if (edgeAccent && rand() < 0.42) {
        colors[i3] = 0.22;
        colors[i3 + 1] = 0.58;
        colors[i3 + 2] = 1.0;
        isPulseNode[i] = 1.0;
      } else {
        colors[i3] = 0.78 * rimLight;
        colors[i3 + 1] = 0.84 * rimLight;
        colors[i3 + 2] = 0.95 * rimLight;
      }
    }
  }

  headGeom.dispose();
  earGeom.dispose();
  nodeGeom.dispose();
  bandGeom.dispose();
  dummyMat.dispose();

  return { positions, colors, seeds, isAscii, isPulseNode };
}

function getCachedHeadPointCloud(count: number, headMap: ImageHeadMap): CloudBuffers {
  const existing = cachedPointClouds.get(count);
  if (existing) return existing;
  const built = build3DHeadAndHeadsetCloud(count, headMap);
  cachedPointClouds.set(count, built);
  return built;
}

const HEAD_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSeed;
  attribute float aIsAscii;
  attribute float aIsPulseNode;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReducedMotion;
  uniform float uOpacity;
  uniform float uBrightness;
  uniform float uIsNarrow;
  uniform float uTextDimStrength;
  uniform float uHeroToAbout;
  uniform sampler2D uAtlas;

  varying vec3 vColor;
  varying float vIsAscii;
  varying float vGlyphIndex;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vec2 ndc = gl_Position.xy / max(0.001, gl_Position.w);
    // Keep right forehead/eye profile and upper headset rings bright and crisp
    float rightProfilePreserve = smoothstep(0.32, 0.50, ndc.x) * smoothstep(-0.08, 0.20, ndc.y);
    float upperHeadsetPreserve = smoothstep(0.32, 0.52, ndc.y) * smoothstep(0.14, 0.34, abs(ndc.x));
    float detailPreserve = clamp(max(rightProfilePreserve, upperHeadsetPreserve), 0.0, 1.0);

    float heroTitleMask = exp(-pow(ndc.x / 0.27, 2.0) - pow((ndc.y - 0.16) / 0.24, 2.0));
    float heroLowerMask = exp(-pow(ndc.x / 0.39, 2.0) - pow((ndc.y + 0.32) / 0.34, 2.0));
    float heroDeskMask = clamp(max(heroTitleMask * 0.75, heroLowerMask * 1.12) * (1.0 - 0.85 * detailPreserve), 0.0, 1.0);

    float aboutDeskMask = exp(-pow(ndc.x / 0.40, 2.0) - pow(ndc.y / 0.44, 2.0)) * (1.0 - 0.65 * rightProfilePreserve);
    float deskMask = mix(heroDeskMask, aboutDeskMask, uHeroToAbout);

    float heroMobMask = smoothstep(0.06, -0.34, ndc.y);
    float aboutMobMask = exp(-pow(ndc.x / 0.72, 2.0) - pow((ndc.y + 0.04) / 0.46, 2.0));
    float mobMask = mix(heroMobMask, aboutMobMask, uHeroToAbout);

    float textMask = mix(deskMask, mobMask, uIsNarrow);
    float textDim = 1.0 - mix(0.70, 0.56, uHeroToAbout) * textMask * uTextDimStrength;

    float scanY = sin(uTime * 0.85) * 0.75;
    float scanSweep = exp(-pow((position.y - scanY) * 4.5, 2.0)) * 0.24 * (1.0 - uReducedMotion);

    float nodePulse = aIsPulseNode > 0.5
      ? (0.5 + 0.5 * sin(uTime * 1.6 + aSeed * 6.2831)) * (1.0 - uReducedMotion)
      : 0.0;

    float depthCue = smoothstep(-0.48, 0.55, position.z);
    vec3 lit = aColor * (0.80 + depthCue * 0.34 + scanSweep + nodePulse * 0.32) * uBrightness * mix(1.0, 0.48, textMask * uTextDimStrength);
    vColor = min(vec3(1.0), lit);
    vIsAscii = aIsAscii;
    vAlpha = (aColor.r + aColor.g + aColor.b) < 0.01
      ? 0.0
      : ((aIsPulseNode > 0.5 ? (0.78 + nodePulse * 0.22) : (0.74 + depthCue * 0.26)) * uOpacity * textDim);

    vGlyphIndex = clamp(floor(fract(aSeed * 71.3 + floor(uTime * 2.0) * 0.19) * 3.99), 0.0, 3.0);

    float dist = max(1.2, -mvPosition.z);
    float pxSize = aIsPulseNode > 0.5 ? 2.5 : (aIsAscii > 0.5 ? 3.8 : 1.45 + aSeed * 0.9);
    gl_PointSize = pxSize * uPixelRatio * (3.3 / dist);
  }
`;

const HEAD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAtlas;
  varying vec3 vColor;
  varying float vIsAscii;
  varying float vGlyphIndex;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.02) discard;
    float shapeAlpha = 1.0;

    if (vIsAscii > 0.5) {
      float cellW = 1.0 / 4.0;
      vec2 uv = vec2((vGlyphIndex + gl_PointCoord.x) * cellW, 1.0 - gl_PointCoord.y);
      vec4 tex = texture2D(uAtlas, uv);
      if (tex.a < 0.22) discard;
      shapeAlpha = tex.a;
    } else {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.48) discard;
      shapeAlpha = smoothstep(0.48, 0.34, d);
    }

    gl_FragColor = vec4(vColor, shapeAlpha * vAlpha);
  }
`;

function computeTargetPose(
  p: number,
  aboutExit: number,
  isNarrow: boolean,
  isTouch: boolean,
  reducedMotion: boolean,
  aspect: number
) {
  const viewportHalfW = 3.05 * Math.tan(THREE.MathUtils.degToRad(20)) * aspect;
  // Width-aware scale (~10% smaller than prior 1.03, and keeps nose/profile inside split-screen widths)
  const heroScale = Math.min(0.92, Math.max(0.58, (viewportHalfW * 0.90) / 1.36));
  const aboutScale = heroScale * 0.91;
  const heroDesktopX = Math.min(0.42, Math.max(0.16, viewportHalfW * 0.25));
  // Center-right framing in About so the glowing head wraps around the centered text block
  const aboutDesktopX = Math.min(0.24, Math.max(0.10, viewportHalfW * 0.13));
  const mobileBaseScale = Math.min(0.49, Math.max(0.32, (viewportHalfW * 1.32) / 2.42));

  if (reducedMotion) {
    return isNarrow
      ? { x: viewportHalfW * 0.12, y: 0.56, scale: mobileBaseScale, rotY: -0.02, brightness: 0.95 }
      : { x: heroDesktopX, y: 0.03, scale: heroScale, rotY: -0.04, brightness: 1.0 };
  }
  const t = Math.min(1, Math.max(0, p));
  const exit = Math.min(1, Math.max(0, aboutExit));
  if (isNarrow) {
    return {
      x: THREE.MathUtils.lerp(viewportHalfW * 0.12, viewportHalfW * 0.05, t),
      y: THREE.MathUtils.lerp(0.56, 0.22, t) + exit * 0.08,
      scale: THREE.MathUtils.lerp(mobileBaseScale, mobileBaseScale * 0.96, t),
      rotY: THREE.MathUtils.lerp(-0.02, -0.07, t) - exit * 0.03,
      brightness: THREE.MathUtils.lerp(0.95, 0.72, t),
    };
  }
  const turn = isTouch ? -0.10 : -0.16; // gentle ~9 degree head turn across Hero -> About
  return {
    x: THREE.MathUtils.lerp(heroDesktopX, aboutDesktopX, t),
    y: THREE.MathUtils.lerp(0.03, 0.10, t) + exit * 0.14, // subtle slower upward parallax
    scale: THREE.MathUtils.lerp(heroScale, aboutScale, t) - exit * 0.03,
    rotY: THREE.MathUtils.lerp(-0.04, turn, t) - exit * 0.04,
    brightness: THREE.MathUtils.lerp(1.0, 0.78, t),
  };
}

interface SceneProps {
  headMap: ImageHeadMap;
  scrollStateRef: React.MutableRefObject<HeroAboutScrollState>;
  reducedMotion: boolean;
  isTouchDevice: boolean;
  onFirstRender: () => void;
}

function ContinuousHeadScene({
  headMap,
  scrollStateRef,
  reducedMotion,
  isTouchDevice,
  onFirstRender,
}: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.LineLoop>(null);
  const ringMatRef = useRef<THREE.LineBasicMaterial>(null);
  const geomRef = useRef<THREE.BufferGeometry>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { size, gl, camera, invalidate } = useThree();
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1280
  );
  const mouseRef = useRef({ x: 0, y: 0 });
  const readyAtRef = useRef<number | null>(null);
  const announcedReadyRef = useRef(false);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const aspect = size.width / Math.max(1, size.height);
  const isNarrow = aspect < 0.92;
  const count = viewportWidth < 520 ? 15000 : viewportWidth < 900 ? 28000 : 52000;
  const data = useMemo(() => getCachedHeadPointCloud(count, headMap), [count, headMap]);
  const atlas = useMemo(() => createGlyphAtlas(), []);

  const ringGeometry = useMemo(() => {
    const segments = 96;
    const radius = 1.18;
    const pts = new Float32Array(segments * 3);
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts[i * 3] = Math.cos(a) * radius;
      pts[i * 3 + 1] = Math.sin(a) * radius * 0.34;
      pts[i * 3 + 2] = Math.sin(a) * radius * 0.68;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    return g;
  }, []);

  useEffect(() => {
    const geom = geomRef.current;
    const mat = matRef.current;
    const ringMat = ringMatRef.current;
    return () => {
      atlas.dispose();
      ringGeometry.dispose();
      ringMat?.dispose();
      geom?.dispose();
      mat?.dispose();
    };
  }, [atlas, ringGeometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: gl.getPixelRatio() },
      uReducedMotion: { value: reducedMotion ? 1 : 0 },
      uOpacity: { value: 1 },
      uBrightness: { value: 1 },
      uIsNarrow: { value: isNarrow ? 1 : 0 },
      uTextDimStrength: { value: 1 },
      uHeroToAbout: { value: 0 },
      uAtlas: { value: atlas },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [atlas]
  );

  // Sync camera projection, group pose & uniforms immediately when viewport/split-screen width changes
  useLayoutEffect(() => {
    if ("aspect" in camera) {
      const persp = camera as THREE.PerspectiveCamera;
      if (Math.abs(persp.aspect - aspect) > 0.001) {
        persp.aspect = aspect;
        persp.updateProjectionMatrix();
      }
    }
    if (!groupRef.current) return;
    const st = scrollStateRef.current;
    const pose = computeTargetPose(
      st.heroToAbout,
      st.aboutExit,
      isNarrow,
      isTouchDevice,
      reducedMotion,
      aspect
    );

    groupRef.current.position.set(pose.x, pose.y, 0);
    groupRef.current.scale.setScalar(pose.scale);
    groupRef.current.rotation.set(0, pose.rotY, 0);

    uniforms.uOpacity.value = reducedMotion ? 1 : st.postAboutFade;
    uniforms.uBrightness.value = pose.brightness;
    uniforms.uPixelRatio.value = gl.getPixelRatio();
    uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    uniforms.uIsNarrow.value = isNarrow ? 1 : 0;
    uniforms.uTextDimStrength.value = 1;
    uniforms.uHeroToAbout.value = reducedMotion ? 0 : st.heroToAbout;

    if (ringRef.current) {
      ringRef.current.position.set(pose.x, pose.y, -0.05);
      ringRef.current.scale.setScalar(pose.scale);
    }
    if (ringMatRef.current) {
      ringMatRef.current.opacity =
        0.15 * (1 - st.heroToAbout * 0.35) * (reducedMotion ? 1 : st.postAboutFade);
    }
    invalidate();
  }, [aspect, camera, data, gl, invalidate, isNarrow, isTouchDevice, reducedMotion, scrollStateRef, size.height, size.width, uniforms]);

  useEffect(() => {
    if (isTouchDevice || reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      if (window.innerWidth < 768) return;
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [isTouchDevice, reducedMotion]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    if (readyAtRef.current === null) readyAtRef.current = t;
    const readyElapsed = Math.max(0, t - readyAtRef.current);

    const st = scrollStateRef.current;
    const pose = computeTargetPose(
      st.heroToAbout,
      st.aboutExit,
      isNarrow,
      isTouchDevice,
      reducedMotion,
      aspect
    );
    const fadeOpacity = reducedMotion ? 1 : st.postAboutFade;

    const idleYaw = reducedMotion ? 0 : Math.sin(readyElapsed * 0.35) * 0.052; // ±3°
    const tiltY = isTouchDevice || reducedMotion ? 0 : mouseRef.current.x * 0.032;
    const tiltX = isTouchDevice || reducedMotion ? 0 : mouseRef.current.y * 0.02;

    uniforms.uTime.value = reducedMotion ? 0 : readyElapsed;
    uniforms.uPixelRatio.value = gl.getPixelRatio();
    uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    uniforms.uOpacity.value = fadeOpacity;
    uniforms.uBrightness.value = pose.brightness;
    uniforms.uIsNarrow.value = isNarrow ? 1 : 0;
    uniforms.uTextDimStrength.value = 1;
    uniforms.uHeroToAbout.value = reducedMotion ? 0 : st.heroToAbout;

    const targetRotY = pose.rotY + idleYaw + tiltY;

    if (reducedMotion || !announcedReadyRef.current) {
      groupRef.current.position.set(pose.x, pose.y, 0);
      groupRef.current.scale.setScalar(pose.scale);
      groupRef.current.rotation.set(tiltX, targetRotY, 0);
    } else {
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, pose.x, 0.22);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, pose.y, 0.22);
      const s = THREE.MathUtils.lerp(groupRef.current.scale.x, pose.scale, 0.22);
      groupRef.current.scale.setScalar(s);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.22);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, tiltX, 0.22);
    }

    if (ringRef.current) {
      ringRef.current.position.set(groupRef.current.position.x, groupRef.current.position.y, -0.05);
      ringRef.current.scale.setScalar(groupRef.current.scale.x);
      ringRef.current.rotation.z = -0.24 + (reducedMotion ? 0 : Math.sin(readyElapsed * 0.2) * 0.03);
      ringRef.current.rotation.y = (reducedMotion ? 0 : readyElapsed * 0.05) + targetRotY * 0.6;
    }
    if (ringMatRef.current) {
      ringMatRef.current.opacity = 0.15 * (1 - st.heroToAbout * 0.35) * fadeOpacity;
    }

    if (!announcedReadyRef.current) {
      announcedReadyRef.current = true;
      onFirstRender();
    }
  });

  return (
    <>
      <lineLoop ref={ringRef} geometry={ringGeometry} rotation={[0.16, 0, -0.24]}>
        <lineBasicMaterial ref={ringMatRef} color="#60A5FA" transparent opacity={0.15} />
      </lineLoop>
      <group ref={groupRef}>
        <points key={`pts-3d-bg-${count}`}>
          <bufferGeometry ref={geomRef}>
            <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
            <bufferAttribute attach="attributes-aColor" args={[data.colors, 3]} />
            <bufferAttribute attach="attributes-aSeed" args={[data.seeds, 1]} />
            <bufferAttribute attach="attributes-aIsAscii" args={[data.isAscii, 1]} />
            <bufferAttribute attach="attributes-aIsPulseNode" args={[data.isPulseNode, 1]} />
          </bufferGeometry>
          <shaderMaterial
            ref={matRef}
            vertexShader={HEAD_VERTEX_SHADER}
            fragmentShader={HEAD_FRAGMENT_SHADER}
            uniforms={uniforms}
            transparent
            depthWrite={false}
          />
        </points>
      </group>
    </>
  );
}

interface AsciiFaceCanvasProps {
  scrollStateRef: React.MutableRefObject<HeroAboutScrollState>;
  haloProgress: number;
  fadeProgress: number;
  stageActive?: boolean;
}

export function AsciiFaceCanvas({
  scrollStateRef,
  haloProgress,
  fadeProgress,
  stageActive = true,
}: AsciiFaceCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [isTouchDevice, setIsTouchDevice] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(hover: none), (pointer: coarse)").matches
      : false
  );
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1280,
    h: typeof window !== "undefined" ? window.innerHeight : 900,
  }));
  const [tabHidden, setTabHidden] = useState(
    () => typeof document !== "undefined" && document.hidden
  );
  const [heroInView, setHeroInView] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);
  const [headMap, setHeadMap] = useState<ImageHeadMap | undefined>(() => cachedHeadMap);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tq = window.matchMedia("(hover: none), (pointer: coarse)");
    setReducedMotion(mq.matches);
    setIsTouchDevice(tq.matches);

    const onMq = () => setReducedMotion(mq.matches);
    const onTq = () => setIsTouchDevice(tq.matches);
    mq.addEventListener("change", onMq);
    tq.addEventListener("change", onTq);

    const syncViewport = () => {
      const rect = stageRef.current?.getBoundingClientRect();
      setViewport({
        w: Math.round(rect?.width || window.innerWidth),
        h: Math.round(rect?.height || window.innerHeight),
      });
    };
    syncViewport();
    const onResize = () => syncViewport();
    window.addEventListener("resize", onResize, { passive: true });
    let resizeObs: ResizeObserver | null = null;
    if (stageRef.current && typeof ResizeObserver !== "undefined") {
      resizeObs = new ResizeObserver(() => syncViewport());
      resizeObs.observe(stageRef.current);
    }

    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const el = stageRef.current;
    let obs: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      obs = new IntersectionObserver(
        (entries) => {
          setHeroInView(entries[0]?.isIntersecting ?? true);
        },
        { threshold: 0.01 }
      );
      obs.observe(el);
    }

    let active = true;
    try {
      const testCanvas = document.createElement("canvas");
      const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }

    if (!cachedHeadMap) {
      loadCachedHeadMap().then((map) => {
        if (!active) return;
        if (map) setHeadMap(map);
      });
    }

    return () => {
      active = false;
      mq.removeEventListener("change", onMq);
      tq.removeEventListener("change", onTq);
      window.removeEventListener("resize", onResize);
      resizeObs?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      obs?.disconnect();
    };
  }, []);

  const isNarrow = viewport.w / Math.max(1, viewport.h) < 0.92;
  const isMobile = viewport.w < 768 || isTouchDevice;
  const paused = tabHidden || !heroInView || !stageActive || fadeProgress <= 0.01;
  const effectiveFade = reducedMotion ? 1 : fadeProgress;

  // Match halo position cleanly behind the Hero -> About transitioning AI head
  const haloX = isNarrow
    ? 55 - (reducedMotion ? 0 : haloProgress * 4)
    : 61 - (reducedMotion ? 0 : haloProgress * 8);
  const haloY = isNarrow
    ? 20 + (reducedMotion ? 0 : haloProgress * 15)
    : 48 - (reducedMotion ? 0 : haloProgress * 5);

  return (
    <div
      ref={stageRef}
      data-testid="webgl-face-layer"
      data-ready={webglReady ? "true" : "false"}
      className="pointer-events-none relative h-full w-full overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Broad soft blue/cyan halo behind the large 3D AI head */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: effectiveFade,
          background: `radial-gradient(ellipse 46% 52% at ${haloX}% ${haloY}%, rgba(56, 189, 248, 0.16) 0%, rgba(37, 99, 255, 0.22) 34%, rgba(36, 70, 107, 0.14) 56%, rgba(16, 26, 48, 0) 78%)`,
        }}
        aria-hidden="true"
      />

      {/* Matching static particle-dot fallback SVG while 3D WebGL compiles or if unavailable */}
      <div
        data-testid="hero-face-fallback"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: webglSupported && webglReady ? 0 : effectiveFade,
        }}
      >
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 aspect-[410/276]"
          style={{
            left: `${haloX}%`,
            top: `${haloY}%`,
            width: isNarrow
              ? "min(76vw, calc(38svh * 1.4855))"
              : "min(61vw, calc(clamp(414px, 68svh, 666px) * 1.4855))",
          }}
        >
          <svg viewBox="0 0 410 276" className="h-full w-full" aria-hidden="true">
            <ellipse
              cx="205"
              cy="138"
              rx="168"
              ry="58"
              transform="rotate(-14 205 138)"
              fill="none"
              stroke="#60A5FA"
              strokeOpacity="0.16"
              strokeWidth="1.0"
            />
            {HERO_FACE_FALLBACK_POINTS.map(([cx, cy, r, fill], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={r} fill={fill} opacity={0.9} />
            ))}
          </svg>
        </div>
      </div>

      {webglSupported && headMap && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{ opacity: webglReady ? effectiveFade : 0 }}
        >
          <Canvas
            camera={{
              fov: 40,
              position: [0, 0, 3.05],
              near: 0.1,
              far: 100,
            }}
            dpr={isMobile ? [1, 1.5] : [1, 2]}
            frameloop={paused ? "never" : reducedMotion ? "demand" : "always"}
            gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
            onCreated={({ invalidate: inv }) => inv()}
          >
            <ContinuousHeadScene
              headMap={headMap}
              scrollStateRef={scrollStateRef}
              reducedMotion={reducedMotion}
              isTouchDevice={isTouchDevice}
              onFirstRender={() => setWebglReady(true)}
            />
          </Canvas>
        </div>
      )}
    </div>
  );
}

export default AsciiFaceCanvas;
