import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ReactorTheme } from './HeroScene3D';

interface BackdropPalette {
  primary: number;
  secondary: number;
  accent: number;
  orbA: string;
  orbB: string;
}

const PALETTES: Record<ReactorTheme, BackdropPalette> = {
  cyan: {
    primary: 0x00f0ff,
    secondary: 0x8b5cf6,
    accent: 0xff6b35,
    orbA: 'rgba(0, 240, 255, 0.095)',
    orbB: 'rgba(139, 92, 246, 0.095)',
  },
  crimson: {
    primary: 0xff1e56,
    secondary: 0xff9f1c,
    accent: 0xc026d3,
    orbA: 'rgba(255, 30, 86, 0.095)',
    orbB: 'rgba(255, 159, 28, 0.08)',
  },
  emerald: {
    primary: 0x00ff87,
    secondary: 0x00d2ff,
    accent: 0xa855f7,
    orbA: 'rgba(0, 255, 135, 0.085)',
    orbB: 'rgba(0, 210, 255, 0.085)',
  },
};

const GRID_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GRID_FRAG = /* glsl */ `
  uniform float uScroll;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  void main() {
    vec2 g = vec2(vUv.x * 22.0, vUv.y * 30.0 - uScroll * 2.8);
    vec2 f = abs(fract(g - 0.5) - 0.5);
    float line = 1.0 - smoothstep(0.015, 0.045, min(f.x, f.y));
    float fadeDepth = smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.28, vUv.y);
    float fadeEdge = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
    vec3 col = mix(uColorA, uColorB, vUv.y);
    float alpha = line * fadeDepth * fadeEdge * 0.26;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function AmbientBackdrop({ theme }: { theme: ReactorTheme }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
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

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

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

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 140);
    camera.position.set(0, 0, 12);

    const palInit = PALETTES[themeRef.current];
    const currPrimary = new THREE.Color(palInit.primary);
    const currSecondary = new THREE.Color(palInit.secondary);
    const currAccent = new THREE.Color(palInit.accent);
    const targPrimary = new THREE.Color();
    const targSecondary = new THREE.Color();
    const targAccent = new THREE.Color();

    // 1. Infinite Perspective Floor + Ceiling Neon Cyber Grid
    const gridUniforms = {
      uScroll: { value: 0 },
      uColorA: { value: currPrimary.clone() },
      uColorB: { value: currSecondary.clone() },
    };
    const gridMat = track(
      new THREE.ShaderMaterial({
        vertexShader: GRID_VERT,
        fragmentShader: GRID_FRAG,
        uniforms: gridUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      })
    );
    const gridGeo = track(new THREE.PlaneGeometry(54, 62, 1, 1));
    const floorGrid = new THREE.Mesh(gridGeo, gridMat);
    floorGrid.rotation.x = -Math.PI / 2;
    floorGrid.position.set(0, -7.2, -16);
    const ceilGrid = new THREE.Mesh(gridGeo, gridMat);
    ceilGrid.rotation.x = Math.PI / 2;
    ceilGrid.position.set(0, 7.2, -16);
    scene.add(floorGrid, ceilGrid);

    // 2. 16 Floating 3D Geometric Relics framing left & right scroll corridor
    const octGeo = track(new THREE.OctahedronGeometry(1.1, 0));
    const icoGeo = track(new THREE.IcosahedronGeometry(1.25, 0));
    const torGeo = track(new THREE.TorusGeometry(1.45, 0.04, 8, 32));
    const hexPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      hexPts.push(new THREE.Vector3(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0));
    }
    const hexGeo = track(new THREE.BufferGeometry().setFromPoints(hexPts));

    interface Relic {
      obj: THREE.Object3D;
      mat: THREE.Material & { color: THREE.Color; opacity: number };
      baseX: number;
      baseY: number;
      baseZ: number;
      spinX: number;
      spinY: number;
      spinZ: number;
      parallax: number;
      tint: number;
      phase: number;
    }

    const relics: Relic[] = [];
    const relicCount = 16;
    for (let i = 0; i < relicCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tint = i % 3;
      const color = tint === 0 ? currPrimary : tint === 1 ? currSecondary : currAccent;
      const baseX = side * (7.2 + Math.random() * 6.8);
      const baseY = -12 + (i / relicCount) * 24 + (Math.random() - 0.5) * 2.5;
      const baseZ = -4 - Math.random() * 26;
      let obj: THREE.Object3D;
      let mat: THREE.Material & { color: THREE.Color; opacity: number };

      const kind = i % 4;
      if (kind === 3) {
        mat = track(
          new THREE.LineBasicMaterial({ color: color.clone(), transparent: true, opacity: 0.34 })
        );
        obj = new THREE.Line(hexGeo, mat);
      } else {
        const geo = kind === 0 ? octGeo : kind === 1 ? icoGeo : torGeo;
        mat = track(
          new THREE.MeshBasicMaterial({
            color: color.clone(),
            wireframe: kind !== 2,
            transparent: true,
            opacity: kind === 2 ? 0.3 : 0.22,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        obj = new THREE.Mesh(geo, mat);
      }
      const sc = 0.72 + Math.random() * 1.15;
      obj.scale.setScalar(sc);
      obj.position.set(baseX, baseY, baseZ);
      scene.add(obj);

      relics.push({
        obj,
        mat,
        baseX,
        baseY,
        baseZ,
        spinX: (Math.random() - 0.5) * 0.65,
        spinY: (Math.random() - 0.5) * 0.85,
        spinZ: (Math.random() - 0.5) * 0.5,
        parallax: 0.45 + Math.random() * 0.9,
        tint,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 3. 520 Scroll-Velocity Reactive 3D Warp Stars
    const starCount = 520;
    const starPos = new Float32Array(starCount * 6);
    const starCol = new Float32Array(starCount * 6);
    const starMeta = Array.from({ length: starCount }, () => ({
      x: (Math.random() - 0.5) * 38,
      y: (Math.random() - 0.5) * 26,
      z: -48 + Math.random() * 58,
      speed: 0.5 + Math.random() * 1.4,
      tint: Math.floor(Math.random() * 3),
    }));
    const starGeo = track(new THREE.BufferGeometry());
    const starPosAttr = new THREE.BufferAttribute(starPos, 3);
    const starColAttr = new THREE.BufferAttribute(starCol, 3);
    starGeo.setAttribute('position', starPosAttr);
    starGeo.setAttribute('color', starColAttr);
    const starMat = track(
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(new THREE.LineSegments(starGeo, starMat));

    let targetScroll = window.scrollY;
    let smoothScroll = window.scrollY;
    let scrollVel = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPx = 0;
    let smoothPy = 0;
    let paused = document.hidden;

    const onScroll = () => {
      targetScroll = window.scrollY;
    };
    const onPointer = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerY = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
    };
    const onVis = () => {
      paused = document.hidden;
    };
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    const clock = new THREE.Clock();
    let lastTime = 0;
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (paused) return;

      const t = clock.getElapsedTime();
      const dt = Math.min(Math.max(t - lastTime, 0.001), 0.05);
      lastTime = t;

      const vh = Math.max(window.innerHeight, 1);
      // Seamless fade-in starting at 0.45vh -> full presence by 0.98vh
      const visAlpha = Math.min(1, Math.max(0, (window.scrollY - vh * 0.42) / (vh * 0.56)));
      if (container.style.opacity !== visAlpha.toFixed(3)) {
        container.style.opacity = visAlpha.toFixed(3);
      }
      if (visAlpha <= 0.005) return;

      // Smooth scroll & real-time velocity calculation
      const prevSmooth = smoothScroll;
      smoothScroll += (targetScroll - smoothScroll) * (1 - Math.exp(-8.5 * dt));
      const instantVel = (smoothScroll - prevSmooth) / dt;
      scrollVel += (Math.min(Math.abs(instantVel) / 1400, 1.8) - scrollVel) * (1 - Math.exp(-9.0 * dt));
      const scrollNorm = smoothScroll / vh;

      smoothPx += (pointerX - smoothPx) * (1 - Math.exp(-4.5 * dt));
      smoothPy += (pointerY - smoothPy) * (1 - Math.exp(-4.5 * dt));

      // Smooth live theme morph
      const pal = PALETTES[themeRef.current];
      targPrimary.setHex(pal.primary);
      targSecondary.setHex(pal.secondary);
      targAccent.setHex(pal.accent);
      const lerpC = 1 - Math.exp(-3.5 * dt);
      currPrimary.lerp(targPrimary, lerpC);
      currSecondary.lerp(targSecondary, lerpC);
      currAccent.lerp(targAccent, lerpC);

      // Update neon floor & ceiling perspective grids
      gridUniforms.uScroll.value = scrollNorm + t * 0.04;
      gridUniforms.uColorA.value.copy(currPrimary);
      gridUniforms.uColorB.value.copy(currSecondary);
      floorGrid.position.y = -7.0 + Math.sin(t * 0.4) * 0.15;
      ceilGrid.position.y = 7.0 - Math.sin(t * 0.4) * 0.15;

      // Update 16 floating 3D relics along endless scroll corridor
      const wrapSpan = 26;
      for (let i = 0; i < relics.length; i++) {
        const r = relics[i];
        const rawY = r.baseY + scrollNorm * 4.8 * r.parallax + Math.sin(t * 0.5 + r.phase) * 0.45;
        const wrappedY = ((((rawY + wrapSpan / 2) % wrapSpan) + wrapSpan) % wrapSpan) - wrapSpan / 2;
        r.obj.position.x = r.baseX + smoothPx * -0.55 * r.parallax;
        r.obj.position.y = wrappedY;
        r.obj.position.z = r.baseZ + Math.sin(scrollNorm * 0.6 + r.phase) * 2.2;
        const spinBoost = 1 + scrollVel * 3.8;
        r.obj.rotation.x += r.spinX * dt * spinBoost;
        r.obj.rotation.y += r.spinY * dt * spinBoost;
        r.obj.rotation.z += r.spinZ * dt * spinBoost;
        r.mat.color.copy(r.tint === 0 ? currPrimary : r.tint === 1 ? currSecondary : currAccent);
      }

      // Scroll-velocity reactive 3D warp starfield streaks!
      const pArr = starPosAttr.array as Float32Array;
      const cArr = starColAttr.array as Float32Array;
      const starSpeed = 1.6 + scrollVel * 26.0;
      const streakLen = 0.22 + scrollVel * 3.8;
      const dir = targetScroll >= prevSmooth - 0.1 ? 1 : -1;

      for (let i = 0; i < starCount; i++) {
        const s = starMeta[i];
        s.z += s.speed * dt * starSpeed * dir;
        if (s.z > 12) s.z = -48;
        if (s.z < -48) s.z = 12;

        const idx = i * 6;
        pArr[idx] = s.x;
        pArr[idx + 1] = s.y;
        pArr[idx + 2] = s.z;
        pArr[idx + 3] = s.x;
        pArr[idx + 4] = s.y;
        pArr[idx + 5] = s.z - streakLen * dir;

        const c = s.tint === 0 ? currPrimary : s.tint === 1 ? currSecondary : currAccent;
        cArr[idx] = c.r;
        cArr[idx + 1] = c.g;
        cArr[idx + 2] = c.b;
        cArr[idx + 3] = c.r * 0.05;
        cArr[idx + 4] = c.g * 0.05;
        cArr[idx + 5] = c.b * 0.05;
      }
      starPosAttr.needsUpdate = true;
      starColAttr.needsUpdate = true;

      // Subtle cinematic camera banking & FOV breathe on fast scroll!
      camera.fov = 58 + scrollVel * 11;
      camera.updateProjectionMatrix();
      camera.position.x = smoothPx * 0.9;
      camera.position.y = smoothPy * 0.55;
      camera.rotation.z = -smoothPx * 0.025;
      camera.lookAt(smoothPx * 0.2, smoothPy * 0.15, -18);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const pal = PALETTES[theme];

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
      style={{
        background: `radial-gradient(640px circle at 12% 24%, ${pal.orbA}, transparent 68%), radial-gradient(680px circle at 88% 74%, ${pal.orbB}, transparent 68%)`,
      }}
    >
      {!fallback && (
        <div
          ref={mountRef}
          className="h-full w-full"
          style={{ opacity: 0, transition: 'opacity 180ms linear' }}
        />
      )}
    </div>
  );
}
