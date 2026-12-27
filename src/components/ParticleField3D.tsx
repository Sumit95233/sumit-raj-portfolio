import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const VERT = /* glsl */ `
  attribute vec3 aPosSphere;
  attribute vec3 aPosWave;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;

  uniform float uTime;
  uniform float uMorph;
  uniform float uPixelRatio;
  uniform vec2 uMouse;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Stage 0: billowing asymmetric digital moss cloud (DOTDNA hero)
    // Stage 1: organic neural sphere
    // Stage 2: vertical vortex column
    float m1 = smoothstep(0.0, 0.55, uMorph);
    float m2 = smoothstep(0.5, 1.0, uMorph);

    vec3 p = mix(position, aPosSphere, m1);
    p = mix(p, aPosWave, m2);

    // Living organic curl-like displacement
    float t = uTime * 0.58;
    float s = aSeed * 6.2831;
    p.x += sin(p.y * 1.15 + t + s * 0.25) * 0.22;
    p.y += cos(p.x * 1.05 - t * 0.9 + s * 0.35) * 0.22;
    p.z += sin((p.x + p.y) * 0.95 + t * 0.8 + s * 0.18) * 0.24;

    // Gentle magnetic mouse swirl in screen XY
    vec2 mWorld = uMouse * vec2(5.2, 3.0);
    vec2 diff = p.xy - mWorld;
    float d = length(diff);
    float push = smoothstep(2.4, 0.0, d);
    p.xy += normalize(diff + vec2(0.0001)) * push * 0.85;
    p.z += push * 0.65;

    // Subtle directional breathing illumination from upper-right spotlight
    float lit = clamp(0.45 + 0.55 * (p.y * 0.22 + p.x * 0.14 + 0.35), 0.18, 1.25);

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float depth = max(-mvPos.z, 1.2);
    gl_PointSize = clamp(aSize * uPixelRatio * (34.0 / depth), 1.2, 7.5);

    vColor = aColor * (0.68 + lit * 0.68);
    vAlpha = clamp((0.35 + aSeed * 0.6) * smoothstep(22.0, 4.0, depth), 0.12, 0.96);
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 1.65);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

export function ParticleField3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setSize(width, height);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 8.8);

    // 22,000 crisp emerald-to-acid-lime living particles (zero bloom lag!)
    const COUNT = 22000;
    const posCloud = new Float32Array(COUNT * 3);
    const posSphere = new Float32Array(COUNT * 3);
    const posWave = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const seeds = new Float32Array(COUNT);

    const cDeep = new THREE.Color(0x06401a);
    const cMid = new THREE.Color(0x13b84e);
    const cLime = new THREE.Color(0x72ff24);
    const cWhiteLime = new THREE.Color(0xd6ffb8);
    const tmp = new THREE.Color();

    for (let i = 0; i < COUNT; i++) {
      const seed = Math.random();
      seeds[i] = seed;

      // SHAPE 0: Sculptural organic billowing DOTDNA hero cloud (dense right lobe + sweeping left ribbon)
      const inLobe = Math.random() < 0.62;
      if (inLobe) {
        const u = Math.random() * Math.PI * 2;
        const v = Math.acos(2 * Math.random() - 1);
        const lump =
          1 +
          0.32 * Math.sin(u * 3.0) * Math.cos(v * 2.0) +
          0.2 * Math.cos(u * 5.0 + v * 3.0) +
          (Math.random() - 0.5) * 0.25;
        const r = (1.1 + Math.pow(Math.random(), 0.45) * 1.45) * lump;
        posCloud[i * 3] = 2.05 + r * Math.sin(v) * Math.cos(u) * 1.05;
        posCloud[i * 3 + 1] = 0.05 + r * Math.cos(v) * 0.85;
        posCloud[i * 3 + 2] = r * Math.sin(v) * Math.sin(u) * 0.9;
      } else {
        // Sweeping undulating bridge flowing left-to-right like digital silk smoke
        const x = (Math.random() - 0.45) * 9.5;
        const ridge = Math.sin(x * 0.72) * 0.85 + Math.cos(x * 1.25) * 0.35;
        const spreadY = (Math.random() - 0.5) * (0.55 + Math.max(0, 1 - Math.abs(x - 1.5) / 5) * 1.65);
        const spreadZ = (Math.random() - 0.5) * 1.9;
        posCloud[i * 3] = x;
        posCloud[i * 3 + 1] = ridge + spreadY;
        posCloud[i * 3 + 2] = spreadZ;
      }

      // SHAPE 1: Dense living moss-emerald neural sphere
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const sr = 2.15 + Math.pow(Math.random(), 0.35) * 0.75 + Math.sin(phi * 5) * 0.14;
      posSphere[i * 3] = sr * Math.sin(phi) * Math.cos(theta);
      posSphere[i * 3 + 1] = sr * Math.cos(phi);
      posSphere[i * 3 + 2] = sr * Math.sin(phi) * Math.sin(theta);

      // SHAPE 2: Vertical twisting bio-data stream
      const wt = Math.random() * Math.PI * 6;
      const wy = (Math.random() - 0.5) * 7.8;
      const wr = 0.85 + Math.pow(Math.random(), 0.6) * 2.2;
      posWave[i * 3] = Math.cos(wt + wy * 0.65) * wr;
      posWave[i * 3 + 1] = wy;
      posWave[i * 3 + 2] = Math.sin(wt + wy * 0.65) * wr;

      // Rich emerald -> electric lime gradient biased bright near upper ridges
      const brightBias = Math.pow(seed, 1.35);
      if (brightBias < 0.42) tmp.copy(cDeep).lerp(cMid, brightBias / 0.42);
      else if (brightBias < 0.88) tmp.copy(cMid).lerp(cLime, (brightBias - 0.42) / 0.46);
      else tmp.copy(cLime).lerp(cWhiteLime, (brightBias - 0.88) / 0.12);

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;

      sizes[i] = seed > 0.94 ? 1.55 + Math.random() * 0.9 : 0.65 + Math.random() * 0.85;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posCloud, 3));
    geo.setAttribute('aPosSphere', new THREE.BufferAttribute(posSphere, 3));
    geo.setAttribute('aPosWave', new THREE.BufferAttribute(posWave, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uPixelRatio: { value: dpr },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollNorm = 0;

    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onScroll = () => {
      scrollNorm = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    let rafId = 0;
    let paused = false;
    const onVis = () => { paused = document.hidden; };
    document.addEventListener('visibilitychange', onVis);
    const clock = new THREE.Clock();
    let last = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (paused || scrollNorm > 1.18) return;

      const t = clock.getElapsedTime();
      const dt = Math.min(t - last, 0.05);
      last = t;
      const damp = 1 - Math.exp(-5.0 * dt);

      mouse.x += (mouse.tx - mouse.x) * damp;
      mouse.y += (mouse.ty - mouse.y) * damp;

      uniforms.uTime.value = prefersReduced ? 0 : t;
      uniforms.uMouse.value.set(mouse.x, mouse.y);
      // Smoothly morph billowing cloud -> neural sphere as user scrolls down!
      const targetMorph = Math.min(Math.max(scrollNorm * 0.95, 0), 1);
      uniforms.uMorph.value += (targetMorph - uniforms.uMorph.value) * damp;

      points.rotation.y = (prefersReduced ? 0 : t * 0.09) + mouse.x * 0.16;
      points.rotation.x = mouse.y * 0.1 + Math.sin(t * 0.28) * 0.04;

      camera.position.z = 8.8 - scrollNorm * 1.4;
      camera.position.x = mouse.x * 0.35;
      camera.position.y = 0.15 + mouse.y * 0.22;
      camera.lookAt(0.35, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
      resizeObs.disconnect();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 55% 60% at 68% 48%, rgba(107,255,36,0.22), rgba(15,169,76,0.12) 45%, transparent 75%)',
        }}
      />
    );
  }

  return <div ref={containerRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}