import { useEffect, useRef } from 'react';

const VERTEX_SHADER =
  'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';

const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 res;
uniform float t;

float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y);
  float b = mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y);
  return mix(a, b, f.z);
}

void main(){
  vec2 uv = gl_FragCoord.xy;
  // Besar dan dramatis, digeser ke kanan atas agar garis cahaya tidak memotong wajah potret
  float R = max(min(res.x, res.y) * 0.34, 120.0);
  vec2 p = (uv - res * vec2(0.86, 0.94)) / R;
  float r = length(p);

  // Cincin cahaya putih terang dengan glow melengkung mengelilingi black hole
  float a1 = atan(p.y, p.x) - t * 0.10;
  float s1 = noise(vec3(cos(a1) * 2.0, sin(a1) * 2.0, r * 16.0));
  float halo =
    exp(-abs(r - 1.05) * 12.0) * (0.75 + s1 * 0.9) +
    exp(-abs(r - 1.02) * 3.8) * 0.28 +
    exp(-max(r - 1.0, 0.0) * 2.1) * 0.24 * s1;

  // Piringan cahaya miring dengan serat halus yang berputar pelan
  float c = cos(0.45), s = sin(0.45);
  vec2 q = mat2(c, -s, s, c) * p;
  vec2 e = vec2(q.x, q.y / 0.2);
  float d = length(e);
  float a2 = atan(e.y, e.x) - t * 0.22;
  float streak1 = noise(vec3(cos(a2) * 4.0, sin(a2) * 4.0, d * 9.0));
  float streak2 = noise(vec3(cos(a2) * 11.0, sin(a2) * 11.0, d * 24.0));
  float n = streak1 * 0.68 + streak2 * 0.48;
  float disk = smoothstep(1.0, 1.32, d) * smoothstep(4.8, 1.25, d) * (0.14 + n * n * 1.9);

  float outside = smoothstep(0.98, 1.01, r);
  float front = step(q.y, 0.0);
  float v = halo * outside + disk * max(front, outside);

  // Satu planet kecil di bagian bawah-kanan orbit
  vec2 m = (uv - res * vec2(0.70, 0.24)) / (R * 0.068);
  float planet = 1.0 - smoothstep(0.9, 1.05, length(m));
  float rim = smoothstep(0.35, 1.0, dot(m, vec2(0.35, 0.94))) * 0.85;
  v = mix(v, rim, planet);

  // Monokrom hitam putih murni dengan kontras sinematik
  float lum = clamp(1.0 - exp(-v * 1.55), 0.0, 1.0);
  gl_FragColor = vec4(vec3(lum), 1.0);
}`;

export default function BlackHoleMono() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const program = gl.createProgram();
    if (!program) return;

    const shaders: WebGLShader[] = [];
    const shaderSpecs: Array<[number, string]> = [
      [gl.VERTEX_SHADER, VERTEX_SHADER],
      [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
    ];

    for (const [type, src] of shaderSpecs) {
      const shader = gl.createShader(type);
      if (!shader) continue;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        continue;
      }
      gl.attachShader(program, shader);
      shaders.push(shader);
    }

    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      shaders.forEach((s) => gl.deleteShader(s));
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const loc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'res');
    const timeLoc = gl.getUniformLocation(program, 't');

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let still = motionQuery.matches;
    let isPageVisible = document.visibilityState === 'visible';
    let frame = 0;
    let running = false;

    const renderFrame = (ms = 0) => {
      // Batasi resolusi agar ringan di HP dan scroll tetap mulus 60fps
      const scale = Math.min(window.devicePixelRatio || 1, 1.25);
      const w = Math.max(1, Math.round(canvas.clientWidth * scale));
      const h = Math.max(1, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(resLoc, w, h);
      gl.uniform1f(timeLoc, ms / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const draw = (ms = 0) => {
      if (!running) return;
      renderFrame(ms);
      if (!still) {
        frame = window.requestAnimationFrame(draw);
      } else {
        running = false;
      }
    };

    const start = () => {
      if (running || !isPageVisible) return;
      running = true;
      frame = window.requestAnimationFrame(draw);
    };

    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frame);
    };

    const onVisibilityChange = () => {
      isPageVisible = document.visibilityState === 'visible';
      if (isPageVisible) start();
      else stop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const onResize = () => {
      if (still) renderFrame(0);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const onMotionChange = (e: MediaQueryListEvent) => {
      still = e.matches;
      if (still) {
        stop();
        renderFrame(0);
      } else {
        start();
      }
    };
    motionQuery.addEventListener('change', onMotionChange);

    start();

    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      motionQuery.removeEventListener('change', onMotionChange);
      if (buffer) gl.deleteBuffer(buffer);
      shaders.forEach((s) => gl.deleteShader(s));
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full transform-gpu will-change-transform"
    />
  );
}
