import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ReactorTheme } from './HeroScene3D';

interface AuroraPalette {
  a: number;
  b: number;
  c: number;
  cssA: string;
  cssB: string;
}

const PALETTES: Record<ReactorTheme, AuroraPalette> = {
  cyan: {
    a: 0x00f0ff,
    b: 0x7c3aed,
    c: 0xff6b35,
    cssA: 'rgba(0, 240, 255, 0.08)',
    cssB: 'rgba(124, 58, 237, 0.08)',
  },
  crimson: {
    a: 0xff1e56,
    b: 0xff9f1c,
    c: 0xb5179e,
    cssA: 'rgba(255, 30, 86, 0.08)',
    cssB: 'rgba(255, 159, 28, 0.07)',
  },
  emerald: {
    a: 0x00ff87,
    b: 0x00d2ff,
    c: 0x7c3aed,
    cssA: 'rgba(0, 255, 135, 0.07)',
    cssB: 'rgba(0, 210, 255, 0.07)',
  },
};

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Sculptural Apple/Stripe-inspired flowing volumetric silk ribbons + calm panning studio glow
const FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    float t = uTime * 0.22;
    float s = uScroll * 0.55;

    // Gentle panning studio light pools that drift smoothly as you scroll through sections
    vec2 orbA = vec2(sin(s * 0.85) * 0.58 * aspect * 0.55, cos(s * 0.55) * 0.28 + 0.12) + uMouse * 0.08;
    vec2 orbB = vec2(-sin(s * 0.65 + 1.2) * 0.62 * aspect * 0.55, -cos(s * 0.45) * 0.26 - 0.12) - uMouse * 0.06;
    vec2 orbC = vec2(cos(s * 0.72 + 2.4) * 0.48 * aspect * 0.45, sin(s * 0.9) * 0.34);

    float glowA = exp(-dot(p - orbA, p - orbA) * 2.15) * 0.16;
    float glowB = exp(-dot(p - orbB, p - orbB) * 1.95) * 0.145;
    float glowC = exp(-dot(p - orbC, p - orbC) * 2.8) * 0.075;

    // Two sculptural silky wave ribbons curving calmly across deep obsidian glass
    float n1 = noise(vec2(p.x * 1.35 + t * 0.6 + s * 0.28, s * 0.45)) - 0.5;
    float wave1Y = sin(p.x * 1.45 - t * 1.1 + s * 1.05) * 0.19 + n1 * 0.14;
    float d1 = abs(p.y - wave1Y + 0.06);
    float ribbon1 = exp(-d1 * 18.0) * 0.18 + exp(-d1 * 4.5) * 0.045;

    float n2 = noise(vec2(p.x * 1.1 - t * 0.5 - s * 0.22, s * 0.38 + 4.2)) - 0.5;
    float wave2Y = cos(p.x * 1.2 + t * 0.95 - s * 0.92) * 0.23 + n2 * 0.16;
    float d2 = abs(p.y - wave2Y - 0.08);
    float ribbon2 = exp(-d2 * 16.0) * 0.14 + exp(-d2 * 4.2) * 0.038;

    vec3 col = vec3(0.0);
    col += uColorA * (glowA + ribbon1 * 0.85);
    col += uColorB * (glowB + ribbon2 * 0.95);
    col += mix(uColorC, uColorA, 0.45) * (glowC + ribbon1 * 0.18 * smoothstep(0.0, 1.0, uv.x));

    // Delicate horizontal light fade near edges so center cards shine cleanly
    float softVignette = smoothstep(1.38, 0.22, length(p * vec2(0.75, 1.05)));
    col *= (0.58 + 0.42 * softVignette);

    float alpha = clamp(length(col) * 1.4, 0.0, 0.92);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function AmbientBackdrop({ theme }: { theme: ReactorTheme }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<ReactorTheme>(theme);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const container = mountRef.current;
    if (!container) return;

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
    // Half-res shader looks silky smooth (natural optical softness!) at near-zero GPU cost
    renderer.setPixelRatio(1);
    renderer.setSize(Math.max(1, Math.floor(width * 0.65)), Math.max(1, Math.floor(height * 0.65)), false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const palInit = PALETTES[themeRef.current];
    const currA = new THREE.Color(palInit.a);
    const currB = new THREE.Color(palInit.b);
    const currC = new THREE.Color(palInit.c);
    const targA = new THREE.Color();
    const targB = new THREE.Color();
    const targC = new THREE.Color();

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uRes: { value: new THREE.Vector2(width, height) },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: currA.clone() },
      uColorB: { value: currB.clone() },
      uColorC: { value: currC.clone() },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(geo, mat));

    // Tiny calm CSS/2D star pinpoints handled lightly by a subtle dot pattern or zero extra draw calls
    let smoothScroll = window.scrollY;
    let targetScroll = window.scrollY;
    let mx = 0;
    let my = 0;
    let smx = 0;
    let smy = 0;
    let paused = document.hidden;

    const onScroll = () => {
      targetScroll = window.scrollY;
    };
    const onPointer = (e: PointerEvent) => {
      mx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      my = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
    };
    const onVis = () => {
      paused = document.hidden;
    };
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      uniforms.uRes.value.set(w, h);
      renderer.setSize(Math.max(1, Math.floor(w * 0.65)), Math.max(1, Math.floor(h * 0.65)), false);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    const clock = new THREE.Clock();
    let last = 0;
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (paused) return;

      const t = clock.getElapsedTime();
      const dt = Math.min(Math.max(t - last, 0.001), 0.05);
      last = t;

      const vh = Math.max(window.innerHeight, 1);
      // Fade in cleanly right as Hero Arc-Reactor exits view
      const vis = Math.min(1, Math.max(0, (window.scrollY - vh * 0.48) / (vh * 0.55)));
      if (container.style.opacity !== vis.toFixed(3)) {
        container.style.opacity = vis.toFixed(3);
      }
      if (vis <= 0.005) return;

      smoothScroll += (targetScroll - smoothScroll) * (1 - Math.exp(-5.5 * dt));
      smx += (mx - smx) * (1 - Math.exp(-3.2 * dt));
      smy += (my - smy) * (1 - Math.exp(-3.2 * dt));

      const pal = PALETTES[themeRef.current];
      targA.setHex(pal.a);
      targB.setHex(pal.b);
      targC.setHex(pal.c);
      const lc = 1 - Math.exp(-3.0 * dt);
      currA.lerp(targA, lc);
      currB.lerp(targB, lc);
      currC.lerp(targC, lc);

      uniforms.uTime.value = t;
      uniforms.uScroll.value = smoothScroll / vh;
      uniforms.uMouse.value.set(smx, smy);
      uniforms.uColorA.value.copy(currA);
      uniforms.uColorB.value.copy(currB);
      uniforms.uColorC.value.copy(currC);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const pal = PALETTES[theme];

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
      style={{
        background: `radial-gradient(640px circle at 14% 22%, ${pal.cssA}, transparent 68%), radial-gradient(660px circle at 86% 78%, ${pal.cssB}, transparent 68%)`,
      }}
    >
      {!fallback && (
        <div
          ref={mountRef}
          className="h-full w-full"
          style={{ opacity: 0, transition: 'opacity 280ms ease' }}
        />
      )}
    </div>
  );
}
