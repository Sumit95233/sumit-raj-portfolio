import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { ReactorTheme } from './HeroScene3D';

interface BootPreloaderProps {
  theme: ReactorTheme;
  onReveal: () => void;
  onComplete: () => void;
}

interface IntroPalette {
  primary: number;
  secondary: number;
  accent: number;
  core: number;
  bg: number;
  cssPrimary: string;
  cssSecondary: string;
  cssAccent: string;
  cssBg: string;
}

const INTRO_PALETTES: Record<ReactorTheme, IntroPalette> = {
  cyan: {
    primary: 0x00f0ff,
    secondary: 0x8b5cf6,
    accent: 0xff6b35,
    core: 0xdffbff,
    bg: 0x020409,
    cssPrimary: '#00F0FF',
    cssSecondary: '#8B5CF6',
    cssAccent: '#FF6B35',
    cssBg: '#020409',
  },
  crimson: {
    primary: 0xff1e56,
    secondary: 0xff9f1c,
    accent: 0xc026d3,
    core: 0xffe8ee,
    bg: 0x080206,
    cssPrimary: '#FF1E56',
    cssSecondary: '#FF9F1C',
    cssAccent: '#C026D3',
    cssBg: '#080206',
  },
  emerald: {
    primary: 0x00ff87,
    secondary: 0x00d2ff,
    accent: 0xa855f7,
    core: 0xeafff5,
    bg: 0x020706,
    cssPrimary: '#00FF87',
    cssSecondary: '#00D2FF',
    cssAccent: '#A855F7',
    cssBg: '#020706',
  },
};

const HALO_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HALO_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float angle = atan(p.y, p.x);
    float ring1 = smoothstep(0.018, 0.0, abs(r - 0.56 - sin(angle * 6.0 + uTime * 1.8) * 0.008));
    float ring2 = smoothstep(0.016, 0.0, abs(r - 0.38 + cos(angle * 8.0 - uTime * 2.4) * 0.006));
    float aura = exp(-r * r * 14.0) * 0.34;
    float sweep = smoothstep(0.82, 1.0, sin(angle * 2.0 - uTime * 2.2)) * smoothstep(0.62, 0.52, r) * smoothstep(0.32, 0.42, r) * 0.28;
    float alpha = (aura + ring1 * 0.52 + ring2 * 0.42 + sweep) * uIntensity * smoothstep(0.98, 0.65, r);
    vec3 col = mix(uColorA, uColorB, clamp(r * 1.3 + 0.12 * sin(angle * 3.0 + uTime), 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
  }
`;

const DUST_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  uniform float uPixelRatio;
  varying float vSeed;
  void main() {
    vSeed = aSeed;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(-mvPos.z, 1.8);
    gl_PointSize = clamp(aSize * uPixelRatio * (46.0 / dist), 1.0, 4.4);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DUST_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uAlpha;
  varying float vSeed;
  void main() {
    float dist = length(gl_PointCoord - 0.5);
    if (dist > 0.5) discard;
    float core = pow(1.0 - dist * 2.0, 3.6);
    vec3 col = vSeed < 0.5 ? uColorA : (vSeed < 0.82 ? uColorB : uColorC);
    gl_FragColor = vec4(col, core * uAlpha);
  }
`;

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeOutQuint = (x: number) => 1 - Math.pow(1 - x, 5);
const easeInCubic = (x: number) => x * x * x;
const easeOutBack = (x: number) => {
  const c1 = 1.65;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const seg = (t: number, start: number, end: number) =>
  Math.min(1, Math.max(0, (t - start) / Math.max(0.0001, end - start)));

const PHASE_LABELS = [
  'IGNITING CORE',
  'ASSEMBLING TURBINE',
  'CALIBRATING ARCS',
  'WARP ENGAGED',
];

export function BootPreloader({ theme, onReveal, onComplete }: BootPreloaderProps) {
  const pal = INTRO_PALETTES[theme];
  const mountRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const phaseTextRef = useRef<HTMLSpanElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  const [exiting, setExiting] = useState(false);
  const [unmounted, setUnmounted] = useState(false);
  const [fallback, setFallback] = useState(false);

  const skipRef = useRef(false);
  const revealedRef = useRef(false);
  const completedRef = useRef(false);
  const onRevealRef = useRef(onReveal);
  const onCompleteRef = useRef(onComplete);
  const palRef = useRef(pal);

  useEffect(() => {
    onRevealRef.current = onReveal;
  }, [onReveal]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    palRef.current = pal;
  }, [pal]);

  const triggerSkip = useCallback(() => {
    skipRef.current = true;
  }, []);

  // Lock scrollbar cleanly while intro runs
  useEffect(() => {
    if (unmounted) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [unmounted]);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      if (!revealedRef.current) {
        revealedRef.current = true;
        onRevealRef.current();
      }
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
      }
      setUnmounted(true);
      return;
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        triggerSkip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggerSkip]);

  useEffect(() => {
    if (unmounted) return;
    const container = mountRef.current;
    if (!container) return;

    const p = palRef.current;
    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      const t1 = window.setTimeout(() => {
        if (!revealedRef.current) {
          revealedRef.current = true;
          onRevealRef.current();
        }
        setExiting(true);
      }, 1700);
      const t2 = window.setTimeout(() => {
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current();
        }
        setUnmounted(true);
      }, 2250);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(p.bg, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(p.bg);
    scene.fog = new THREE.FogExp2(p.bg, 0.024);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    camera.position.set(0, 0, 14.8);

    // Controlled razor-sharp HDR bloom — ZERO white-out!
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2))),
        0.34,
        0.38,
        0.58
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    } catch {
      composer = null;
      bloomPass = null;
    }

    // Precision 3-point metallic studio lighting so dark titanium gleams crisply
    scene.add(new THREE.AmbientLight(0x23304d, 0.85));
    const keyLight = new THREE.DirectionalLight(0xd9f2ff, 1.45);
    keyLight.position.set(5, 7, 10);
    scene.add(keyLight);
    const coreLight = new THREE.PointLight(p.primary, 2.2, 22, 1.8);
    scene.add(coreLight);
    const rimA = new THREE.PointLight(p.secondary, 2.6, 26, 1.5);
    rimA.position.set(-7, 4, 6);
    scene.add(rimA);
    const rimB = new THREE.PointLight(p.accent, 2.1, 24, 1.5);
    rimB.position.set(7, -4, 5);
    scene.add(rimB);

    const reactor = new THREE.Group();
    const isNarrow = width < 640;
    reactor.position.y = isNarrow ? 0.92 : 0.72;
    const baseScale = isNarrow ? 0.56 : 0.78;
    reactor.scale.setScalar(baseScale);
    scene.add(reactor);

    // 1. Subtle Precision Energy Halo Disc (clean rings, zero fog!)
    const haloUniforms = {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uColorA: { value: new THREE.Color(p.primary) },
      uColorB: { value: new THREE.Color(p.secondary) },
    };
    const haloMat = track(
      new THREE.ShaderMaterial({
        vertexShader: HALO_VERT,
        fragmentShader: HALO_FRAG,
        uniforms: haloUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const haloMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(8.8, 8.8)), haloMat);
    haloMesh.position.z = -0.55;
    reactor.add(haloMesh);

    // 2. Faceted Dark Obsidian-Cyan Crystal Core + Razor Geodesic Cage
    const coreGroup = new THREE.Group();
    reactor.add(coreGroup);

    const innerSpark = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(0.24, 2)),
      track(new THREE.MeshBasicMaterial({ color: p.core, transparent: true, opacity: 0.92 }))
    );
    coreGroup.add(innerSpark);

    const crystalMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0b1a2e,
        emissive: p.primary,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.14,
        flatShading: true,
        transparent: true,
        opacity: 0.88,
      })
    );
    const crystal = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.84, 1)), crystalMat);
    coreGroup.add(crystal);

    const cage = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(1.06, 1)),
      track(
        new THREE.MeshBasicMaterial({
          color: p.primary,
          wireframe: true,
          transparent: true,
          opacity: 0.72,
        })
      )
    );
    coreGroup.add(cage);

    // 3. Machined Dark Titanium & Glowing Hairline Gimbal Rings
    const outerRingGroup = new THREE.Group();
    const midRingGroup = new THREE.Group();
    const innerRingGroup = new THREE.Group();
    reactor.add(outerRingGroup, midRingGroup, innerRingGroup);

    const metalMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x162235,
        metalness: 0.95,
        roughness: 0.2,
        emissive: p.primary,
        emissiveIntensity: 0.06,
      })
    );

    const outerChassis = new THREE.Mesh(track(new THREE.TorusGeometry(3.15, 0.13, 18, 96)), metalMat);
    const outerRimBack = new THREE.Mesh(track(new THREE.TorusGeometry(3.15, 0.09, 12, 96)), metalMat);
    outerRimBack.position.z = -0.22;
    const outerCoilMat = track(
      new THREE.MeshBasicMaterial({ color: p.primary, transparent: true, opacity: 0.9 })
    );
    const outerCoil = new THREE.Mesh(track(new THREE.TorusGeometry(2.94, 0.025, 10, 96)), outerCoilMat);
    outerCoil.position.z = 0.06;
    outerRingGroup.add(outerChassis, outerRimBack, outerCoil);

    const notchCount = 36;
    const notches = new THREE.InstancedMesh(
      track(new THREE.BoxGeometry(0.042, 0.22, 0.18)),
      track(new THREE.MeshBasicMaterial({ color: p.primary, transparent: true, opacity: 0.78 })),
      notchCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < notchCount; i++) {
      const a = (i / notchCount) * Math.PI * 2;
      const tall = i % 3 === 0 ? 1.5 : 0.75;
      dummy.position.set(Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0);
      dummy.rotation.set(0, 0, a - Math.PI / 2);
      dummy.scale.set(1, tall, 1);
      dummy.updateMatrix();
      notches.setMatrixAt(i, dummy.matrix);
    }
    notches.instanceMatrix.needsUpdate = true;
    outerRingGroup.add(notches);

    // Mid violet gimbal ring with 3 crisp glowing segmented arcs
    const midMetal = new THREE.Mesh(track(new THREE.TorusGeometry(2.38, 0.075, 14, 84)), metalMat);
    const midArcMat = track(
      new THREE.MeshBasicMaterial({ color: p.secondary, transparent: true, opacity: 0.92 })
    );
    for (let k = 0; k < 3; k++) {
      const arc = new THREE.Mesh(
        track(new THREE.TorusGeometry(2.54, 0.032, 10, 36, Math.PI * 0.44)),
        midArcMat
      );
      arc.rotation.z = k * ((Math.PI * 2) / 3);
      arc.position.z = 0.04;
      midRingGroup.add(arc);
    }
    midRingGroup.add(midMetal);

    // Inner ember harmonic stabilizer ring
    const innerRingMat = track(
      new THREE.MeshBasicMaterial({ color: p.accent, transparent: true, opacity: 0.92 })
    );
    const innerCoilA = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.52, 0.032, 10, 64, Math.PI * 0.72)),
      innerRingMat
    );
    const innerCoilB = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.52, 0.032, 10, 64, Math.PI * 0.72)),
      innerRingMat
    );
    innerCoilB.rotation.z = Math.PI;
    const innerSteel = new THREE.Mesh(track(new THREE.TorusGeometry(1.36, 0.03, 10, 64)), metalMat);
    innerRingGroup.add(innerCoilA, innerCoilB, innerSteel);

    // 4. 12 Dual-Material Arc-Reactor Capacitor Blades (dark titanium + glowing cyan coil strip!)
    const bladeCount = 12;
    const bladeMetal = new THREE.InstancedMesh(
      track(new THREE.BoxGeometry(0.28, 0.56, 0.16)),
      track(new THREE.MeshStandardMaterial({ color: 0x16243a, metalness: 0.92, roughness: 0.24 })),
      bladeCount
    );
    const bladeGlowMat = track(
      new THREE.MeshBasicMaterial({ color: p.primary, transparent: true, opacity: 0.92 })
    );
    const bladeGlow = new THREE.InstancedMesh(
      track(new THREE.BoxGeometry(0.065, 0.46, 0.035)),
      bladeGlowMat,
      bladeCount
    );
    const bladesGroup = new THREE.Group();
    bladesGroup.add(bladeMetal, bladeGlow);
    reactor.add(bladesGroup);

    // 5. Crisp Counter-Rotating Hex Aperture Gates
    const makeHexGate = (radius: number, color: number, opacity: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
      }
      return new THREE.Line(
        track(new THREE.BufferGeometry().setFromPoints(pts)),
        track(new THREE.LineBasicMaterial({ color, transparent: true, opacity }))
      );
    };
    const hexGateA = makeHexGate(4.05, p.primary, 0.52);
    const hexGateB = makeHexGate(4.55, p.secondary, 0.36);
    hexGateB.rotation.z = Math.PI / 6;
    reactor.add(hexGateA, hexGateB);

    // 6. Three Razor-Thin Expanding Shockwave Rings
    const makeShockwave = (color: number) => {
      const mat = track(
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const mesh = new THREE.Mesh(track(new THREE.RingGeometry(0.95, 1.0, 96)), mat);
      reactor.add(mesh);
      return { mesh, mat };
    };
    const wave1 = makeShockwave(p.primary);
    const wave2 = makeShockwave(p.secondary);
    const wave3 = makeShockwave(p.accent);

    // 7. 900 Ultra-Fine Pinpoint Starlight Dust Particles (NO mushy blobs!)
    const dustCount = 900;
    const pRadius = new Float32Array(dustCount);
    const pAngle = new Float32Array(dustCount);
    const pZOffset = new Float32Array(dustCount);
    const pSpeed = new Float32Array(dustCount);
    const pPos = new Float32Array(dustCount * 3);
    const pSizes = new Float32Array(dustCount);
    const pSeeds = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      pRadius[i] = 2.0 + Math.pow(Math.random(), 0.72) * 14.5;
      pAngle[i] = Math.random() * Math.PI * 2;
      pZOffset[i] = (Math.random() - 0.5) * 18.0;
      pSpeed[i] = 0.4 + Math.random() * 1.1;
      pSizes[i] = 0.65 + Math.random() * 1.1;
      pSeeds[i] = Math.random();
    }

    const dustGeo = track(new THREE.BufferGeometry());
    const dustPosAttr = new THREE.BufferAttribute(pPos, 3);
    dustGeo.setAttribute('position', dustPosAttr);
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(pSizes, 1));
    dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeeds, 1));

    const dustUniforms = {
      uPixelRatio: { value: dpr },
      uAlpha: { value: 0.85 },
      uColorA: { value: new THREE.Color(p.primary) },
      uColorB: { value: new THREE.Color(p.secondary) },
      uColorC: { value: new THREE.Color(p.accent) },
    };
    const dustMat = track(
      new THREE.ShaderMaterial({
        vertexShader: DUST_VERT,
        fragmentShader: DUST_FRAG,
        uniforms: dustUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(new THREE.Points(dustGeo, dustMat));

    // 8. 220 Razor-Sharp Hyperspace Warp Laser Streaks
    const streakCount = 220;
    const streakPos = new Float32Array(streakCount * 6);
    const streakCol = new Float32Array(streakCount * 6);
    const streakMeta = Array.from({ length: streakCount }, () => {
      const a = Math.random() * Math.PI * 2;
      const r = 1.6 + Math.random() * 13.5;
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        z: -58 + Math.random() * 72,
        speed: 16 + Math.random() * 28,
        baseLen: 1.4 + Math.random() * 2.4,
        tint: Math.floor(Math.random() * 3),
      };
    });
    const streakGeo = track(new THREE.BufferGeometry());
    const streakPosAttr = new THREE.BufferAttribute(streakPos, 3);
    const streakColAttr = new THREE.BufferAttribute(streakCol, 3);
    streakGeo.setAttribute('position', streakPosAttr);
    streakGeo.setAttribute('color', streakColAttr);
    const streakMat = track(
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(new THREE.LineSegments(streakGeo, streakMat));

    const cPrimary = new THREE.Color(p.primary);
    const cSecondary = new THREE.Color(p.secondary);
    const cAccent = new THREE.Color(p.accent);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
      bloomPass?.resolution.set(Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(h / 2)));
      const narrow = w < 640;
      reactor.position.y = narrow ? 0.92 : 0.72;
      reactor.scale.setScalar(narrow ? 0.56 : 0.78);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let elapsed = 0;
    let lastStamp = performance.now();
    let lastPct = -1;
    let lastPhase = -1;
    let skipSpeedBoost = 1;

    const animate = (now: number) => {
      if (completedRef.current) return;
      rafId = requestAnimationFrame(animate);

      const rawDt = (now - lastStamp) * 0.001;
      lastStamp = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      if (skipRef.current) {
        skipSpeedBoost = 5.5;
        if (elapsed < 1.92) elapsed = 1.92;
      }
      elapsed += dt * skipSpeedBoost;

      const tWake = easeOutCubic(seg(elapsed, 0.0, 0.85));
      const tAssemble = easeOutQuint(seg(elapsed, 0.35, 1.8));
      const tBlades = easeOutBack(seg(elapsed, 0.55, 1.75));
      const tHex = easeOutCubic(seg(elapsed, 0.75, 1.9));
      const tCharge = easeInCubic(seg(elapsed, 1.88, 2.78));
      const tIris = easeInCubic(seg(elapsed, 2.15, 3.1));

      const rawPct = Math.min(100, Math.round(seg(elapsed, 0.0, 2.55) * 100));
      if (rawPct !== lastPct) {
        lastPct = rawPct;
        if (pctRef.current) pctRef.current.textContent = `${rawPct}%`;
        if (progressBarRef.current) progressBarRef.current.style.width = `${rawPct}%`;
      }
      const phaseIdx = elapsed < 0.65 ? 0 : elapsed < 1.45 ? 1 : elapsed < 1.98 ? 2 : 3;
      if (phaseIdx !== lastPhase && phaseTextRef.current) {
        lastPhase = phaseIdx;
        phaseTextRef.current.textContent = PHASE_LABELS[phaseIdx];
      }

      if (titleWrapRef.current) {
        const titleIn = easeOutCubic(seg(elapsed, 0.28, 1.25));
        const titleFadeOut = 1 - easeInCubic(seg(elapsed, 2.38, 2.76));
        const trackEm = 0.42 - easeOutQuint(seg(elapsed, 0.28, 1.78)) * 0.26;
        titleWrapRef.current.style.opacity = String(titleIn * titleFadeOut);
        titleWrapRef.current.style.letterSpacing = `${trackEm}em`;
        titleWrapRef.current.style.transform = `translate3d(0, ${(1 - titleIn) * 16 - tCharge * 10}px, 0)`;
      }

      // Subtle sleek chromatic pulse — NEVER blinds the screen
      if (flashRef.current) {
        const peak = Math.sin(seg(elapsed, 2.32, 2.95) * Math.PI);
        flashRef.current.style.opacity = String(Math.max(0, peak * 0.28));
      }

      if (elapsed >= 2.42 && !revealedRef.current) {
        revealedRef.current = true;
        onRevealRef.current();
        setExiting(true);
      }

      if (elapsed >= 3.12 && !completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
        setUnmounted(true);
        return;
      }

      // Dramatic 3/4 metallic perspective tilt that squares up right before warp breach
      reactor.rotation.x = (0.34 - 0.12 * tAssemble) * (1 - tCharge * 0.85);
      reactor.rotation.y = (-0.42 + 0.18 * Math.sin(elapsed * 0.7)) * (1 - tCharge);

      haloUniforms.uTime.value = elapsed;
      haloUniforms.uIntensity.value = 0.3 + tWake * 0.55 + tCharge * 0.4;

      // Crystal core stays crisp & faceted
      const coreScale = (0.25 + tWake * 0.75) * (1 + Math.sin(elapsed * 7.5) * 0.03 + tCharge * 0.28);
      coreGroup.scale.setScalar(coreScale);
      crystal.rotation.x = elapsed * (0.75 + tCharge * 3.8);
      crystal.rotation.y = elapsed * (1.05 + tCharge * 4.4);
      cage.rotation.x = -elapsed * (0.55 + tCharge * 3.2);
      cage.rotation.y = elapsed * (0.85 + tCharge * 3.6);
      crystalMat.emissiveIntensity = 0.4 + tWake * 0.35 + tCharge * 0.95;
      coreLight.intensity = 1.6 + tWake * 1.4 + tCharge * 3.2;

      // Gimbal Ring Fly-In Assembly -> Mechanical Iris Expansion Breach!
      const irisBoost = 1 + tIris * 2.5;
      const invA = 1 - tAssemble;
      outerRingGroup.position.z = -10.5 * invA + tIris * 3.4;
      outerRingGroup.scale.setScalar((2.15 - 1.15 * tAssemble) * irisBoost);
      outerRingGroup.rotation.x = invA * 1.25 + (1 - tCharge) * Math.sin(elapsed * 0.85) * 0.18;
      outerRingGroup.rotation.y = invA * -0.85;
      outerRingGroup.rotation.z = elapsed * (0.28 + tAssemble * 0.5 + tCharge * 3.8);

      const invM = 1 - easeOutQuint(seg(elapsed, 0.5, 1.85));
      midRingGroup.position.z = 8.2 * invM + tIris * 2.6;
      midRingGroup.scale.setScalar((0.25 + 0.75 * (1 - invM)) * (1 + tIris * 2.1));
      midRingGroup.rotation.x = invM * -1.3 + 0.52 * (1 - tCharge) + Math.sin(elapsed * 1.4) * 0.16 * (1 - tCharge);
      midRingGroup.rotation.y = elapsed * (0.62 + tCharge * 4.5) * (1 - tCharge * 0.4);
      midRingGroup.rotation.z = -elapsed * (0.55 + tAssemble * 0.8 + tCharge * 5.2);

      const invI = 1 - easeOutQuint(seg(elapsed, 0.65, 1.8));
      innerRingGroup.position.z = -6.5 * invI + tIris * 1.8;
      innerRingGroup.scale.setScalar((0.18 + 0.82 * (1 - invI)) * (1 + tIris * 1.7));
      innerRingGroup.rotation.x = -0.44 * (1 - tCharge) + Math.cos(elapsed * 1.9) * 0.2 * (1 - tCharge);
      innerRingGroup.rotation.y = -elapsed * (0.95 + tCharge * 5.2) * (1 - tCharge * 0.5);
      innerRingGroup.rotation.z = elapsed * (1.1 + tCharge * 6.0);

      // 12 Dual-Material Arc-Reactor Blades Snap Radially Into Chassis
      const clampedBlade = Math.max(0.01, Math.min(1.14, tBlades));
      const bladeRadius = 6.8 - 4.82 * clampedBlade + tIris * 4.8;
      for (let i = 0; i < bladeCount; i++) {
        const a = (i / bladeCount) * Math.PI * 2 + (1 - clampedBlade) * 1.25;
        const z = (1 - clampedBlade) * (i % 2 === 0 ? 3.6 : -3.6);
        dummy.position.set(Math.cos(a) * bladeRadius, Math.sin(a) * bladeRadius, z);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        const s = 0.25 + 0.75 * Math.min(1, clampedBlade);
        dummy.scale.set(s, s, 1);
        dummy.updateMatrix();
        bladeMetal.setMatrixAt(i, dummy.matrix);

        dummy.position.set(Math.cos(a) * (bladeRadius - 0.02), Math.sin(a) * (bladeRadius - 0.02), z + 0.085);
        dummy.updateMatrix();
        bladeGlow.setMatrixAt(i, dummy.matrix);
      }
      bladeMetal.instanceMatrix.needsUpdate = true;
      bladeGlow.instanceMatrix.needsUpdate = true;
      bladesGroup.rotation.z = -elapsed * (0.2 + tAssemble * 0.38 + tCharge * 3.2);

      // Hex Aperture Gates expand cleanly past camera edges
      hexGateA.scale.setScalar((2.1 - 1.1 * tHex) * (1 + tIris * 2.4));
      hexGateA.rotation.z = elapsed * (0.18 + tCharge * 1.9);
      hexGateB.scale.setScalar((0.4 + 0.6 * tHex) * (1 + tIris * 2.8));
      hexGateB.rotation.z = Math.PI / 6 - elapsed * (0.14 + tCharge * 1.5);

      const updateWave = (
        w: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial },
        start: number,
        dur: number,
        maxScale: number
      ) => {
        const k = seg(elapsed, start, start + dur);
        if (k <= 0 || k >= 1) {
          w.mat.opacity = 0;
          return;
        }
        const ek = easeOutCubic(k);
        w.mesh.scale.setScalar(0.5 + ek * maxScale);
        w.mat.opacity = (1 - k) * 0.65;
      };
      updateWave(wave1, 0.1, 0.85, 7.2);
      updateWave(wave2, 1.78, 0.72, 9.2);
      updateWave(wave3, 2.02, 0.72, 12.2);

      // Fine Pinpoint Starlight Dust
      dustUniforms.uAlpha.value = Math.max(0.18, 0.86 - tIris * 0.5);
      const vArr = dustPosAttr.array as Float32Array;
      for (let i = 0; i < dustCount; i++) {
        const swirl = pAngle[i] + elapsed * pSpeed[i] * (0.55 + tCharge * 2.2);
        const r = pRadius[i] * (1.12 - 0.32 * tWake) + tCharge * (2.6 + pSeeds[i] * 5.0);
        const z =
          pZOffset[i] +
          tCharge * (elapsed - 1.8) * (12.0 + pSeeds[i] * 16.0);
        const idx = i * 3;
        vArr[idx] = Math.cos(swirl) * r;
        vArr[idx + 1] = Math.sin(swirl) * r * (0.8 + 0.2 * tCharge);
        vArr[idx + 2] = z > 15 ? z - 34 : z;
      }
      dustPosAttr.needsUpdate = true;

      // Crisp Hyperspace Warp Laser Streaks
      streakMat.opacity = Math.min(1.0, tAssemble * 0.42 + tCharge * 0.68);
      const sPos = streakPosAttr.array as Float32Array;
      const sCol = streakColAttr.array as Float32Array;
      const streakMult = 0.26 + tAssemble * 0.42 + tCharge * 6.5;

      for (let i = 0; i < streakCount; i++) {
        const s = streakMeta[i];
        s.z += s.speed * dt * streakMult;
        if (s.z > 14) s.z = -58 - Math.random() * 14;
        const len = s.baseLen * (0.6 + tCharge * 13.5);
        const idx = i * 6;
        sPos[idx] = s.x;
        sPos[idx + 1] = s.y;
        sPos[idx + 2] = s.z;
        sPos[idx + 3] = s.x;
        sPos[idx + 4] = s.y;
        sPos[idx + 5] = s.z - len;

        const col = s.tint === 0 ? cPrimary : s.tint === 1 ? cSecondary : cAccent;
        const hBoost = 1.0 + tCharge * 1.15;
        sCol[idx] = col.r * hBoost;
        sCol[idx + 1] = col.g * hBoost;
        sCol[idx + 2] = col.b * hBoost;
        sCol[idx + 3] = col.r * 0.04;
        sCol[idx + 4] = col.g * 0.04;
        sCol[idx + 5] = col.b * 0.04;
      }
      streakPosAttr.needsUpdate = true;
      streakColAttr.needsUpdate = true;

      // Cinema Camera Push + Iris Dive (always looking ahead along -Z!)
      const shake = tCharge * (1 - tIris * 0.5) * 0.08;
      const camZ =
        14.8 -
        easeOutCubic(seg(elapsed, 0.0, 1.85)) * 5.8 -
        easeInCubic(seg(elapsed, 1.92, 3.05)) * 6.2;

      camera.position.set(
        Math.sin(elapsed * 0.7) * 0.28 * (1 - tCharge) + Math.sin(elapsed * 53) * shake,
        Math.cos(elapsed * 0.55) * 0.18 * (1 - tCharge) + Math.cos(elapsed * 47) * shake,
        camZ
      );
      camera.rotation.z = -0.14 * (1 - tWake) + 0.05 * tCharge;
      camera.fov = 45 + tCharge * 34;
      camera.updateProjectionMatrix();
      camera.lookAt(0, reactor.position.y * (1 - tCharge * 0.65), camZ - 12.0);

      if (bloomPass) {
        bloomPass.strength = 0.34 + tWake * 0.08 + tCharge * 0.28;
      }

      if (composer) composer.render();
      else renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [unmounted]);

  if (unmounted) return null;

  return (
    <motion.div
      initial={{ opacity: 1, scale: 1 }}
      animate={exiting ? { opacity: 0, scale: 1.12 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
      onClick={triggerSkip}
      className="screen-only fixed inset-0 z-[200] flex select-none items-center justify-center overflow-hidden cursor-pointer"
      style={{ backgroundColor: pal.cssBg }}
      aria-label="Opening 3D animation — click to skip"
      role="dialog"
    >
      <div ref={mountRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      {fallback && (
        <div className="pointer-events-none relative flex items-center justify-center" aria-hidden="true">
          <div
            className="h-40 w-40 rounded-full border-2 animate-spin"
            style={{
              borderColor: `${pal.cssPrimary} transparent ${pal.cssSecondary} transparent`,
              animationDuration: '1.8s',
              boxShadow: `0 0 40px ${pal.cssPrimary}44`,
            }}
          />
          <div
            className="absolute h-24 w-24 rounded-full border animate-ping"
            style={{ borderColor: pal.cssAccent }}
          />
        </div>
      )}

      <div
        ref={flashRef}
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background: `radial-gradient(circle at 50% 44%, ${pal.cssPrimary}bb 0%, ${pal.cssSecondary}55 34%, transparent 68%)`,
        }}
        aria-hidden="true"
      />

      {/* Obsidian bottom scrim ensures razor-sharp title & progress contrast */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(2,4,9,0.35) 0%, transparent 20%, transparent 62%, rgba(2,4,9,0.88) 88%, rgba(2,4,9,0.96) 100%), radial-gradient(ellipse at center, transparent 48%, rgba(2,4,9,0.72) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Clean SR Emblem (no corner dot) visible from frame 0 */}
      <div className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 sm:top-7">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl border bg-[#060E1E]/85 backdrop-blur-sm"
          style={{
            borderColor: `${pal.cssPrimary}66`,
            boxShadow: `0 0 24px ${pal.cssPrimary}2e`,
          }}
        >
          <span className="font-display text-sm font-bold tracking-tight text-white">SR</span>
        </div>
      </div>

      {/* Lower-Center Title Lockup & Hairline Loader */}
      <div
        ref={titleWrapRef}
        className="pointer-events-none absolute bottom-10 left-1/2 w-full max-w-xl -translate-x-1/2 px-6 text-center opacity-0 sm:bottom-12"
        style={{ willChange: 'transform, opacity, letter-spacing' }}
      >
        <h2
          className="font-display text-3xl font-bold uppercase text-transparent bg-clip-text sm:text-5xl"
          style={{
            backgroundImage: `linear-gradient(110deg, #FFFFFF 0%, ${pal.cssPrimary} 44%, ${pal.cssSecondary} 78%, ${pal.cssAccent} 100%)`,
          }}
        >
          SUMIT RAJ
        </h2>
        <p className="mt-2 font-mono-tech text-[10px] tracking-[0.26em] text-slate-300/90 sm:text-[11px]">
          APPLIED AI {'\u00b7'} DATA ANALYTICS {'\u00b7'} FULL-STACK
        </p>

        <div className="mx-auto mt-4 w-56 sm:w-64">
          <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[9px] tracking-[0.22em] text-slate-400">
            <span ref={phaseTextRef}>IGNITING CORE</span>
            <span ref={pctRef} style={{ color: pal.cssPrimary }}>
              0%
            </span>
          </div>
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/15">
            <div
              ref={progressBarRef}
              className="h-full rounded-full"
              style={{
                width: '0%',
                background: `linear-gradient(90deg, ${pal.cssPrimary}, ${pal.cssSecondary}, ${pal.cssAccent})`,
                boxShadow: `0 0 10px ${pal.cssPrimary}88`,
              }}
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          triggerSkip();
        }}
        className="absolute right-5 bottom-5 rounded-full border border-white/18 bg-[#050811]/75 px-3.5 py-1.5 font-mono-tech text-[10px] tracking-[0.18em] text-slate-300 backdrop-blur-sm transition hover:border-white/40 hover:text-white cursor-pointer"
      >
        SKIP {'\u21b5'}
      </button>
    </motion.div>
  );
}
