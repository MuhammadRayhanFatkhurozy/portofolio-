import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ParticlePortraitProps {
  src: string;
  alt: string;
}

interface RipplePulse {
  x: number;
  y: number;
  age: number;
  strength: number;
}

const MIN_PARTICLES = 3600;
const PORTRAIT_WORLD_WIDTH = 2.42;
const PORTRAIT_WORLD_HEIGHT = 2.9;

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function hasWebGLSupport(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Generates a refined editorial portrait silhouette on a transparent offscreen canvas
 * when no external portrait image is loaded, keeping >= 3,600 WebGL points.
 */
function drawEditorialSilhouette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  ctx.clearRect(0, 0, w, h);

  const skinRimGrad = ctx.createLinearGradient(
    w * 0.25,
    h * 0.14,
    w * 0.75,
    h * 0.92
  );
  skinRimGrad.addColorStop(0, '#F5F5F5');
  skinRimGrad.addColorStop(0.45, '#A3A3A3');
  skinRimGrad.addColorStop(0.85, '#525252');
  skinRimGrad.addColorStop(1, 'rgba(38, 38, 38, 0.25)');

  ctx.fillStyle = skinRimGrad;

  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.96);
  ctx.quadraticCurveTo(w * 0.14, h * 0.64, w * 0.38, h * 0.59);
  ctx.lineTo(w * 0.62, h * 0.59);
  ctx.quadraticCurveTo(w * 0.86, h * 0.64, w * 0.9, h * 0.96);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(w * 0.42, h * 0.48, w * 0.16, h * 0.16, 12);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.34, w * 0.185, h * 0.225, 0, 0, Math.PI * 2);
  ctx.fill();

  const accentGrad = ctx.createRadialGradient(
    w * 0.59,
    h * 0.3,
    w * 0.02,
    w * 0.56,
    h * 0.34,
    w * 0.24
  );
  accentGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  accentGrad.addColorStop(0.55, 'rgba(212, 212, 216, 0.52)');
  accentGrad.addColorStop(1, 'rgba(212, 212, 216, 0)');
  ctx.fillStyle = accentGrad;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.34, w * 0.185, h * 0.225, 0, 0, Math.PI * 2);
  ctx.fill();
}

function detectTransparentCorners(sourceCanvas: HTMLCanvasElement): boolean {
  const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const corners = [
    ctx.getImageData(2, 2, 1, 1).data[3],
    ctx.getImageData(w - 3, 2, 1, 1).data[3],
    ctx.getImageData(2, h - 3, 1, 1).data[3],
    ctx.getImageData(w - 3, h - 3, 1, 1).data[3],
  ];
  return corners.some((alpha) => alpha < 40);
}

/**
 * Enhances facial contrast, sharpens local feature transitions (eyes, nose, jawline, hair),
 * and maps brightness + edge contrast into clean, non-overlapping particle sizes and opacities.
 */
function samplePortraitParticles(
  sourceCanvas: HTMLCanvasElement,
  sampleCols: number,
  sampleRows: number,
  applyOvalFade: boolean
) {
  const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  const imgData = ctx.getImageData(0, 0, width, height).data;

  const getLuminanceAt = (x: number, y: number): number => {
    const cx = Math.max(0, Math.min(width - 1, x));
    const cy = Math.max(0, Math.min(height - 1, y));
    const i = (cy * width + cx) * 4;
    return (
      (0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2]) /
      255
    );
  };

  const basePositions: number[] = [];
  const colors: number[] = [];
  const sizes: number[] = [];
  const phases: number[] = [];
  const alphas: number[] = [];

  for (let row = 0; row < sampleRows; row++) {
    for (let col = 0; col < sampleCols; col++) {
      const u = (col + 0.5) / sampleCols;
      const v = (row + 0.5) / sampleRows;
      const px = Math.min(width - 1, Math.floor(u * width));
      const py = Math.min(height - 1, Math.floor(v * height));
      const idx = (py * width + px) * 4;

      const rawR = imgData[idx] / 255;
      const rawG = imgData[idx + 1] / 255;
      const rawB = imgData[idx + 2] / 255;
      const rawA = imgData[idx + 3] / 255;

      if (rawA < 0.12) continue;

      const rawLum = 0.299 * rawR + 0.587 * rawG + 0.114 * rawB;

      // Local edge contrast (Sobel-like luminance delta) to sharpen eyes, glasses, nose, jawline, hair
      const lumLeft = getLuminanceAt(px - 2, py);
      const lumRight = getLuminanceAt(px + 2, py);
      const lumUp = getLuminanceAt(px, py - 2);
      const lumDown = getLuminanceAt(px, py + 2);
      const localAvg = (lumLeft + lumRight + lumUp + lumDown) * 0.25;
      const edgeStrength = Math.min(
        1,
        Math.hypot(lumRight - lumLeft, lumDown - lumUp) * 2.4
      );
      const detailContrast = (rawLum - localAvg) * 0.45;

      // Warm natural color with crisp contrast & brightness lift (not black-and-white)
      const contrastedLum = Math.max(
        0,
        Math.min(1, (rawLum - 0.48) * 1.18 + 0.5 + detailContrast * 0.35)
      );

      // Gentle elliptical fade only for opaque JPGs; transparent PNG cutouts fade softly at bottom waist
      const dx = (u - 0.5) * 2;
      const dy = (v - 0.48) * 2;
      const radialDist = Math.sqrt(dx * dx + dy * dy);
      let edgeAlpha = rawA;
      if (applyOvalFade) {
        edgeAlpha *= 1.0 - smoothstep(0.68, 1.0, radialDist);
      } else {
        edgeAlpha *= 1.0 - smoothstep(0.84, 0.99, v);
      }

      if (edgeAlpha < 0.08) continue;

      const brightnessAlpha = 0.92 + contrastedLum * 0.08;
      const finalAlpha = Math.min(1.0, edgeAlpha * brightnessAlpha);

      const liftChannel = (c: number) => {
        const contrasted = Math.max(0, (c - 0.5) * 1.16 + 0.5);
        const gamma = Math.pow(contrasted, 0.86);
        const brightened = gamma * 1.22 + detailContrast * 0.32;
        return Math.max(0.05, Math.min(1, brightened));
      };
      let r = liftChannel(rawR);
      let g = liftChannel(rawG);
      let b = liftChannel(rawB);

      // Subtle warm shadow lift so dark areas separate cleanly without cold/blue cast
      const shadowFactor = Math.max(0, 0.25 - rawLum) * 0.28;
      r = Math.min(1, r + shadowFactor * 1.06);
      g = Math.min(1, g + shadowFactor * 0.98);
      b = Math.min(1, b + shadowFactor * 0.88);

      // Adaptive particle sizing: brighter facial features slightly fuller
      const adaptiveSize = 0.65 + contrastedLum * 0.46 + edgeStrength * 0.22;

      const wx = (u - 0.5) * PORTRAIT_WORLD_WIDTH;
      const wy = (0.5 - v) * PORTRAIT_WORLD_HEIGHT;
      const wz = (contrastedLum - 0.5) * 0.08 + edgeStrength * 0.03;

      basePositions.push(wx, wy, wz);
      colors.push(r, g, b);
      sizes.push(adaptiveSize);
      phases.push((col * 0.17 + row * 0.23) % (Math.PI * 2));
      alphas.push(finalAlpha);
    }
  }

  return {
    count: basePositions.length / 3,
    basePositions: new Float32Array(basePositions),
    colors: new Float32Array(colors),
    sizes: new Float32Array(sizes),
    phases: new Float32Array(phases),
    alphas: new Float32Array(alphas),
  };
}

export default function ParticlePortrait({ src, alt }: ParticlePortraitProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [imgFallbackError, setImgFallbackError] = useState(false);

  const resolvedSrc = src.startsWith('/')
    ? `${import.meta.env.BASE_URL}${src.slice(1)}`
    : src;

  useEffect(() => {
    const container = mountRef.current;
    const wrapper = sectionRef.current;
    if (!container || !wrapper) return;

    if (!hasWebGLSupport()) {
      setWebglFailed(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const isNarrowMobile = window.innerWidth < 640;
    const targetDpr = isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio || 1, isNarrowMobile ? 1.75 : 2);

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );
    let prefersReducedMotion = reducedMotionQuery.matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(targetDpr);
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'pan-y';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const rect = container.getBoundingClientRect();
    const initWidth = Math.max(rect.width, 120);
    const initHeight = Math.max(rect.height, 144);
    const isCompactViewport = initWidth < 220;

    const camera = new THREE.PerspectiveCamera(
      34,
      initWidth / initHeight,
      0.1,
      20
    );
    camera.position.set(0, 0, 4.75);
    renderer.setSize(initWidth, initHeight, false);

    // High-resolution offscreen canvas preserves eyes, glasses, nose, jawline, and hair sharpness
    const offscreen = document.createElement('canvas');
    offscreen.width = 360;
    offscreen.height = 432;

    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let points: THREE.Points | null = null;

    let particleCount = 0;
    let basePos = new Float32Array(0);
    let currPos = new Float32Array(0);
    let velPos = new Float32Array(0);
    let rippleEnergy = new Float32Array(0);
    let physicsDirty = false;

    const pointer = {
      targetX: 0,
      targetY: 0,
      smoothX: 0,
      smoothY: 0,
      active: false,
      strength: 0,
      speed: 0,
    };
    const pulses: RipplePulse[] = [];

    let activeRows = isSoftwareGl
      ? 144
      : isCompactViewport
        ? 136
        : isNarrowMobile
          ? 214
          : 236;
    let lastObservedW = initWidth;
    let lastObservedH = initHeight;

    const buildParticlesFromCanvas = (applyOvalFade: boolean) => {
      // High-density micro-dot grid scaled to container size so side-by-side mobile and desktop stay crisp
      const cols = isSoftwareGl
        ? applyOvalFade
          ? 112
          : 120
        : isCompactViewport
          ? applyOvalFade
            ? 104
            : 114
          : isNarrowMobile
            ? applyOvalFade
              ? 162
              : 178
            : applyOvalFade
              ? 180
              : 196;
      const rows = isSoftwareGl
        ? applyOvalFade
          ? 134
          : 144
        : isCompactViewport
          ? applyOvalFade
            ? 124
            : 136
          : isNarrowMobile
            ? applyOvalFade
              ? 194
              : 214
            : applyOvalFade
              ? 216
              : 236;

      let sampled = samplePortraitParticles(offscreen, cols, rows, applyOvalFade);
      let usedRows = rows;
      if (!sampled || sampled.count < MIN_PARTICLES) {
        sampled = samplePortraitParticles(offscreen, 136, 164, applyOvalFade);
        usedRows = 164;
      }
      if (!sampled || sampled.count === 0) return;
      activeRows = usedRows;

      if (points) {
        scene.remove(points);
        geometry?.dispose();
        material?.dispose();
      }

      particleCount = sampled.count;
      basePos = sampled.basePositions;
      currPos = new Float32Array(basePos);
      velPos = new Float32Array(particleCount * 3);
      rippleEnergy = new Float32Array(particleCount);
      physicsDirty = false;

      geometry = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(currPos, 3);
      posAttr.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('position', posAttr);
      geometry.setAttribute('aColor', new THREE.BufferAttribute(sampled.colors, 3));
      geometry.setAttribute('aSize', new THREE.BufferAttribute(sampled.sizes, 1));
      geometry.setAttribute('aPhase', new THREE.BufferAttribute(sampled.phases, 1));
      geometry.setAttribute('aAlpha', new THREE.BufferAttribute(sampled.alphas, 1));
      geometry.setAttribute(
        'aRipple',
        new THREE.BufferAttribute(rippleEnergy, 1)
      );

      material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uPixelRatio: { value: targetDpr },
          uCellPx: {
            value: Math.max(0.75, lastObservedH / activeRows),
          },
          uTime: { value: 0 },
          uReducedMotion: { value: prefersReducedMotion ? 1.0 : 0.0 },
        },
        vertexShader: `
          attribute vec3 aColor;
          attribute float aSize;
          attribute float aPhase;
          attribute float aAlpha;
          attribute float aRipple;

          uniform float uPixelRatio;
          uniform float uCellPx;
          uniform float uTime;
          uniform float uReducedMotion;

          varying vec3 vColor;
          varying float vAlpha;
          varying float vRipple;

          void main() {
            vColor = aColor;
            vAlpha = aAlpha;
            vRipple = aRipple;

            vec3 pos = position;
            if (uReducedMotion < 0.5) {
              // Silky organic micro-drift preserving facial crispness
              pos.x += cos(uTime * 0.75 + aPhase) * 0.0022;
              pos.y += sin(uTime * 0.85 + aPhase * 1.1) * 0.0022;
              pos.z += sin(uTime * 0.95 + aPhase) * 0.008;
            }

            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            float normSize = clamp((aSize - 0.65) / 0.68, 0.0, 1.0);
            float dotScale = mix(1.04, 1.28, normSize);
            gl_PointSize = (uCellPx * dotScale + aRipple * 0.78) * uPixelRatio * (4.75 / max(-mvPosition.z, 1.0));
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;
          varying float vRipple;

          void main() {
            vec2 center = gl_PointCoord - vec2(0.5);
            float dist = length(center);
            if (dist > 0.5) discard;

            // Crisp dot core with slightly fuller presence
            float alpha = smoothstep(0.5, 0.16, dist) * vAlpha;

            // Grayscale luminance already calibrated for brightness 1.4 & contrast 1.2 + silver-white ripple highlight
            vec3 brightBase = min(vec3(1.0), vColor * 1.04);
            vec3 silverAccent = vec3(0.88, 0.88, 0.90);
            vec3 whiteAccent = vec3(1.0, 1.0, 1.0);
            vec3 rippleTint = mix(silverAccent, whiteAccent, smoothstep(0.35, 0.95, vRipple));
            vec3 finalColor = mix(brightBase, rippleTint, clamp(vRipple * 0.42, 0.0, 0.52));

            gl_FragColor = vec4(finalColor, alpha);
          }
        `,
      });

      points = new THREE.Points(geometry, material);
      scene.add(points);
      renderer.render(scene, camera);
    };

    const ctx2d = offscreen.getContext('2d');
    if (ctx2d) {
      drawEditorialSilhouette(ctx2d, offscreen.width, offscreen.height);
      buildParticlesFromCanvas(false);
    }

    let disposed = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed || img.naturalWidth === 0 || !ctx2d) return;
      ctx2d.clearRect(0, 0, offscreen.width, offscreen.height);
      ctx2d.imageSmoothingEnabled = true;
      ctx2d.imageSmoothingQuality = 'high';

      const imgAspect = img.naturalWidth / img.naturalHeight;
      const targetAspect = offscreen.width / offscreen.height;

      if (imgAspect < targetAspect * 0.88) {
        const cropHeight = img.naturalHeight * 0.75;
        const sy = img.naturalHeight * 0.105;
        const drawScale = Math.min(
          offscreen.width / img.naturalWidth,
          offscreen.height / cropHeight
        );
        const dw = img.naturalWidth * drawScale;
        const dh = cropHeight * drawScale;
        const dx = (offscreen.width - dw) * 0.5;
        const dy = (offscreen.height - dh) * 0.5;
        ctx2d.drawImage(
          img,
          0,
          sy,
          img.naturalWidth,
          cropHeight,
          dx,
          dy,
          dw,
          dh
        );
      } else {
        let sx = 0;
        let sy = 0;
        let sw = img.naturalWidth;
        let sh = img.naturalHeight;

        if (imgAspect > targetAspect) {
          sw = img.naturalHeight * targetAspect;
          sx = (img.naturalWidth - sw) * 0.5;
        } else {
          sh = img.naturalWidth / targetAspect;
          sy = (img.naturalHeight - sh) * 0.22;
        }
        ctx2d.drawImage(
          img,
          sx,
          sy,
          sw,
          sh,
          0,
          0,
          offscreen.width,
          offscreen.height
        );
      }

      const hasAlpha = detectTransparentCorners(offscreen);
      buildParticlesFromCanvas(!hasAlpha);
    };
    img.onerror = () => {};
    img.src = resolvedSrc;

    let frameId = 0;
    let isHeroVisible = true;
    let isPageVisible = document.visibilityState === 'visible';
    let isRunning = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const updatePointerFromClient = (
      clientX: number,
      clientY: number,
      spawnPulse: boolean
    ) => {
      if (prefersReducedMotion) return;
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;

      const ndcX = ((clientX - bounds.left) / bounds.width) * 2 - 1;
      const ndcY = -((clientY - bounds.top) / bounds.height) * 2 + 1;

      const halfH =
        Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
      const halfW = halfH * camera.aspect;
      const worldX = ndcX * halfW;
      const worldY = ndcY * halfH;

      const distMoved = Math.hypot(
        worldX - pointer.targetX,
        worldY - pointer.targetY
      );

      if (!pointer.active) {
        pointer.smoothX = worldX;
        pointer.smoothY = worldY;
      }

      pointer.targetX = worldX;
      pointer.targetY = worldY;
      pointer.active = true;
      pointer.speed = Math.min(0.9, distMoved * 3.5);
      physicsDirty = true;

      if (spawnPulse || distMoved > 0.2) {
        pulses.push({
          x: worldX,
          y: worldY,
          age: 0,
          strength: spawnPulse ? 0.55 : 0.34,
        });
        if (pulses.length > 4) pulses.shift();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerFromClient(e.clientX, e.clientY, false);
    };
    const onPointerDown = (e: PointerEvent) => {
      updatePointerFromClient(e.clientX, e.clientY, true);
    };
    const onPointerLeave = () => {
      pointer.active = false;
      pointer.speed = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointerFromClient(
          e.touches[0].clientX,
          e.touches[0].clientY,
          false
        );
      }
    };
    const onTouchEnd = () => {
      pointer.active = false;
      pointer.speed = 0;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    canvas.addEventListener('pointerup', onPointerLeave, { passive: true });
    canvas.addEventListener('pointercancel', onPointerLeave, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });
    canvas.addEventListener('touchend', onTouchEnd, { passive: true });

    const stepPhysics = (dt: number) => {
      if (!geometry || particleCount === 0 || !physicsDirty) return;

      // Exponentially smooth pointer position and interaction envelope so movement glides fluidly
      const pointerFollow = 1.0 - Math.exp(-15.0 * dt);
      pointer.smoothX += (pointer.targetX - pointer.smoothX) * pointerFollow;
      pointer.smoothY += (pointer.targetY - pointer.smoothY) * pointerFollow;

      const targetStrength = pointer.active ? 1.0 : 0.0;
      const strengthRate = pointer.active ? 10.0 : 5.0;
      pointer.strength +=
        (targetStrength - pointer.strength) *
        (1.0 - Math.exp(-strengthRate * dt));

      for (let p = pulses.length - 1; p >= 0; p--) {
        pulses[p].age += dt;
        if (pulses[p].age > 1.4) {
          pulses.splice(p, 1);
        }
      }

      // Silky fluid spring-damper tuning
      const stiffness = 13.5;
      const damping = Math.exp(-4.6 * dt);
      const cursorRadius = 0.44;
      const cursorRadiusSq = cursorRadius * cursorRadius;

      let totalMotion = 0;

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const bx = basePos[i3];
        const by = basePos[i3 + 1];
        const bz = basePos[i3 + 2];

        let px = currPos[i3];
        let py = currPos[i3 + 1];
        let pz = currPos[i3 + 2];

        let vx = velPos[i3];
        let vy = velPos[i3 + 1];
        let vz = velPos[i3 + 2];

        let energy = rippleEnergy[i] * Math.exp(-3.0 * dt);

        // Smooth Gaussian repulsion around interpolated pointer
        if (pointer.strength > 0.01) {
          const dx = px - pointer.smoothX;
          const dy = py - pointer.smoothY;
          const distSq = dx * dx + dy * dy;
          if (distSq < cursorRadiusSq && distSq > 0.00001) {
            const dist = Math.sqrt(distSq);
            const normDist = dist / cursorRadius;
            // Smooth cosine bell falloff (zero sharp edge)
            const bell = 0.5 * (1.0 + Math.cos(Math.PI * normDist));
            const currDisp = Math.hypot(px - bx, py - by);
            const softCap = 1.0 / (1.0 + currDisp * 8.0);
            const force =
              bell *
              pointer.strength *
              softCap *
              (0.75 + pointer.speed * 0.55);
            vx += (dx / dist) * force * dt * 2.6;
            vy += (dy / dist) * force * dt * 2.6;
            vz += force * dt * 1.6;
            energy = Math.min(1.0, energy + bell * pointer.strength * 0.42);
          }
        }

        // Silky concentric water-ripple waves
        for (let p = 0; p < pulses.length; p++) {
          const pulse = pulses[p];
          const dx = bx - pulse.x;
          const dy = by - pulse.y;
          const dist = Math.hypot(dx, dy);
          const waveRadius = pulse.age * 1.1;
          const band = Math.abs(dist - waveRadius);
          if (band < 0.26 && dist > 0.001) {
            const bandBell = 0.5 * (1.0 + Math.cos((Math.PI * band) / 0.26));
            const lifeFade = Math.sin((pulse.age / 1.4) * Math.PI);
            const envelope = bandBell * lifeFade * pulse.strength;
            const waveSin = Math.sin((dist - waveRadius) * 16.0);
            vx += (dx / dist) * envelope * waveSin * dt * 2.4;
            vy += (dy / dist) * envelope * waveSin * dt * 2.4;
            vz += envelope * Math.cos((dist - waveRadius) * 14.0) * dt * 2.0;
            energy = Math.min(1.0, energy + envelope * 0.35);
          }
        }

        // Smooth viscous spring return back to original facial coordinates
        vx += (bx - px) * stiffness * dt;
        vy += (by - py) * stiffness * dt;
        vz += (bz - pz) * stiffness * dt;

        vx *= damping;
        vy *= damping;
        vz *= damping;

        px += vx * dt;
        py += vy * dt;
        pz += vz * dt;

        currPos[i3] = px;
        currPos[i3 + 1] = py;
        currPos[i3 + 2] = pz;

        velPos[i3] = vx;
        velPos[i3 + 1] = vy;
        velPos[i3 + 2] = vz;

        rippleEnergy[i] = energy;

        totalMotion +=
          Math.abs(px - bx) +
          Math.abs(py - by) +
          Math.abs(vx) +
          Math.abs(vy) +
          energy;
      }

      pointer.speed *= Math.exp(-6.0 * dt);

      (geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (geometry.attributes.aRipple as THREE.BufferAttribute).needsUpdate = true;

      if (
        !pointer.active &&
        pointer.strength < 0.005 &&
        pulses.length === 0 &&
        totalMotion < 0.01
      ) {
        currPos.set(basePos);
        velPos.fill(0);
        rippleEnergy.fill(0);
        (geometry.attributes.position as THREE.BufferAttribute).needsUpdate =
          true;
        (geometry.attributes.aRipple as THREE.BufferAttribute).needsUpdate =
          true;
        physicsDirty = false;
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed || !isRunning) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed || !isRunning) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        elapsed += dt;
        if (material) {
          material.uniforms.uTime.value = elapsed;
        }
        stepPhysics(dt);
      }

      renderer.render(scene, camera);

      if (prefersReducedMotion) {
        isRunning = false;
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed || isRunning || !isHeroVisible || !isPageVisible) return;
      isRunning = true;
      lastTime = performance.now();
      if (prefersReducedMotion) {
        if (material) material.uniforms.uReducedMotion.value = 1.0;
        renderer.render(scene, camera);
        isRunning = false;
        return;
      }
      if (material) material.uniforms.uReducedMotion.value = 0.0;
      frameId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      isRunning = false;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isHeroVisible = Boolean(entry && entry.isIntersecting);
        if (isHeroVisible && isPageVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(wrapper);

    const onVisibilityChange = () => {
      isPageVisible = document.visibilityState === 'visible';
      if (isHeroVisible && isPageVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        currPos.set(basePos);
        velPos.fill(0);
        rippleEnergy.fill(0);
        physicsDirty = false;
        if (geometry) {
          (geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
          (geometry.attributes.aRipple as THREE.BufferAttribute).needsUpdate = true;
        }
        stopLoop();
        if (material) material.uniforms.uReducedMotion.value = 1.0;
        renderer.render(scene, camera);
      } else {
        startLoop();
      }
    };
    reducedMotionQuery.addEventListener('change', onReducedMotionChange);

    const resizeObserver = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box || box.width <= 0 || box.height <= 0) return;
      if (
        Math.abs(box.width - lastObservedW) < 1 &&
        Math.abs(box.height - lastObservedH) < 1
      ) {
        return;
      }
      lastObservedW = box.width;
      lastObservedH = box.height;

      camera.aspect = box.width / box.height;
      camera.updateProjectionMatrix();
      renderer.setSize(box.width, box.height, false);
      if (material) {
        material.uniforms.uCellPx.value = Math.max(
          0.75,
          box.height / activeRows
        );
      }
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerLeave);
      canvas.removeEventListener('pointercancel', onPointerLeave);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      geometry?.dispose();
      material?.dispose();
      renderer.dispose();
    };
  }, [resolvedSrc]);

  return (
    <div
      ref={sectionRef}
      className="relative mx-auto w-[80%] max-w-[380px] md:ml-auto md:mr-0 md:w-full md:max-w-[360px] lg:max-w-[400px]"
    >
      {/* Radial gradient gelap lembut di belakang potret agar terpisah dari black hole */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0.52)_48%,transparent_76%)] sm:-inset-8"
      />

      <div className="relative z-10 aspect-[5/6] w-full bg-transparent">
        {!webglFailed ? (
          <div
            ref={mountRef}
            aria-label={alt}
            role="img"
            className="relative h-full w-full cursor-crosshair touch-pan-y"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-transparent">
            {!imgFallbackError ? (
              <img
                src={resolvedSrc}
                alt={alt}
                referrerPolicy="no-referrer"
                onError={() => setImgFallbackError(true)}
                className="h-full w-full object-contain object-top brightness-[1.2] contrast-[1.15] [mask-image:linear-gradient(to_bottom,black_82%,transparent_100%)]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
                <svg
                  viewBox="0 0 160 192"
                  className="h-52 w-40 text-white/75 sm:h-60 sm:w-48"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="80"
                    cy="64"
                    r="30"
                    fill="currentColor"
                    fillOpacity="0.22"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M28 168C32 132 54 114 80 114C106 114 128 132 132 168"
                    fill="currentColor"
                    fillOpacity="0.16"
                    stroke="#FFFFFF"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                  />
                </svg>
                <p className="mt-3 text-xs text-neutral-400">
                  Tambahkan foto di{' '}
                  <code className="font-mono text-white">src/data/portfolio.ts</code>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
