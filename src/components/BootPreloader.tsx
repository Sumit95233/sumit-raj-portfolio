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
    core: 0xe6fcff,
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
    float ring1 = smoothstep(0.015, 0.0, abs(r - 0.56 - sin(angle * 6.0 + uTime * 2.8) * 0.009));
    float ring2 = smoothstep(0.014, 0.0, abs(r - 0.37 + cos(angle * 9.0 - uTime * 3.4) * 0.007));
    float aura = exp(-r * r * 12.0) * 0.36;
    float sweep = smoothstep(0.76, 1.0, sin(angle * 2.0 - uTime * 3.4)) * smoothstep(0.66, 0.52, r) * smoothstep(0.28, 0.42, r) * 0.34;
    float alpha = (aura + ring1 * 0.58 + ring2 * 0.46 + sweep) * uIntensity * smoothstep(0.98, 0.64, r);
    vec3 col = mix(uColorA, uColorB, clamp(r * 1.35 + 0.14 * sin(angle * 3.0 + uTime * 2.0), 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.78));
  }
`;

const FLARE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLARE_FRAG = /* glsl */ `
  uniform float uIntensity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float beam = exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 2.1);
    float hot = exp(-abs(p.y) * 58.0) * exp(-abs(p.x) * 3.6);
    float halo = exp(-(p.x * p.x * 18.0 + p.y * p.y * 55.0)) * 0.55;
    vec3 col = mix(uColorA, uColorB, smoothstep(0.0, 0.9, abs(p.x)));
    col = col * (beam * 0.72 + halo) + vec3(1.0) * hot * 0.62;
    float alpha = clamp((beam * 0.62 + hot * 0.55 + halo * 0.5) * uIntensity, 0.0, 0.85);
    gl_FragColor = vec4(col, alpha);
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
    gl_PointSize = clamp(aSize * uPixelRatio * (48.0 / dist), 1.0, 4.4);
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
  const c1 = 1.75;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const seg = (t: number, start: number, end: number) =>
  Math.min(1, Math.max(0, (t - start) / Math.max(0.0001, end - start)));

const PHASE_LABELS = [
  'IGNITING',
  'LOCKING CORE',
  'OVERDRIVE',
  'LAUNCH',
];

export function BootPreloader({ theme, onReveal, onComplete }: BootPreloaderProps) {
  const pal = INTRO_PALETTES[theme];
  const mountRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const phaseTextRef = useRef<HTMLSpanElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const sweepLineRef = useRef<HTMLDivElement>(null);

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
      }, 850);
      const t2 = window.setTimeout(() => {
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current();
        }
        setUnmounted(true);
      }, 1150);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(p.bg, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(p.bg);
    scene.fog = new THREE.FogExp2(p.bg, 0.022);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    camera.position.set(0, 0, 14.2);

    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2))),
        0.36,
        0.4,
        0.56
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    } catch {
      composer = null;
      bloomPass = null;
    }

    scene.add(new THREE.AmbientLight(0x23304d, 0.88));
    const keyLight = new THREE.DirectionalLight(0xd9f2ff, 1.55);
    keyLight.position.set(5, 7, 10);
    scene.add(keyLight);
    const coreLight = new THREE.PointLight(p.primary, 2.5, 22, 1.7);
    scene.add(coreLight);
    const rimA = new THREE.PointLight(p.secondary, 2.8, 28, 1.4);
    rimA.position.set(-7, 4, 6);
    scene.add(rimA);
    const rimB = new THREE.PointLight(p.accent, 2.3, 26, 1.4);
    rimB.position.set(7, -4, 5);
    scene.add(rimB);

    const reactor = new THREE.Group();
    const isNarrow = width < 640;
    reactor.position.y = isNarrow ? 0.78 : 0.62;
    reactor.scale.setScalar(isNarrow ? 0.62 : 0.86);
    scene.add(reactor);

    // 1. Horizontal Anamorphic IMAX Lens Flare Beam
    const flareUniforms = {
      uIntensity: { value: 0 },
      uColorA: { value: new THREE.Color(p.primary) },
      uColorB: { value: new THREE.Color(p.secondary) },
    };
    const flareMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(18.5, 2.6)),
      track(
        new THREE.ShaderMaterial({
          vertexShader: FLARE_VERT,
          fragmentShader: FLARE_FRAG,
          uniforms: flareUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    flareMesh.position.z = -0.18;
    const crossFlareUniforms = {
      uIntensity: { value: 0 },
      uColorA: { value: new THREE.Color(p.secondary) },
      uColorB: { value: new THREE.Color(p.accent) },
    };
    const crossFlareMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(14.5, 1.85)),
      track(
        new THREE.ShaderMaterial({
          vertexShader: FLARE_VERT,
          fragmentShader: FLARE_FRAG,
          uniforms: crossFlareUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    crossFlareMesh.rotation.z = 0.46;
    crossFlareMesh.position.z = -0.2;
    reactor.add(flareMesh, crossFlareMesh);

    // 2. Subtle Precision Energy Halo Disc
    const haloUniforms = {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uColorA: { value: new THREE.Color(p.primary) },
      uColorB: { value: new THREE.Color(p.secondary) },
    };
    const haloMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(9.2, 9.2)),
      track(
        new THREE.ShaderMaterial({
          vertexShader: HALO_VERT,
          fragmentShader: HALO_FRAG,
          uniforms: haloUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    haloMesh.position.z = -0.58;
    reactor.add(haloMesh);

    // 3. Faceted Obsidian-Cyan Crystal Core + Wireframe Geodesic Cage
    const coreGroup = new THREE.Group();
    reactor.add(coreGroup);

    const innerSpark = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(0.24, 2)),
      track(new THREE.MeshBasicMaterial({ color: p.core, transparent: true, opacity: 0.94 }))
    );
    coreGroup.add(innerSpark);

    const crystalMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0b1a2e,
        emissive: p.primary,
        emissiveIntensity: 0.48,
        metalness: 0.86,
        roughness: 0.14,
        flatShading: true,
        transparent: true,
        opacity: 0.9,
      })
    );
    const crystal = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.84, 1)), crystalMat);
    coreGroup.add(crystal);

    const cage = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(1.06, 1)),
      track(new THREE.MeshBasicMaterial({ color: p.primary, wireframe: true, transparent: true, opacity: 0.78 }))
    );
    coreGroup.add(cage);

    // 4. Machined Dark Titanium & Emissive Gimbal Rings + 24 Micro-Rivets
    const outerRingGroup = new THREE.Group();
    const midRingGroup = new THREE.Group();
    const innerRingGroup = new THREE.Group();
    reactor.add(outerRingGroup, midRingGroup, innerRingGroup);

    const metalMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x162235,
        metalness: 0.96,
        roughness: 0.18,
        emissive: p.primary,
        emissiveIntensity: 0.07,
      })
    );

    const outerChassis = new THREE.Mesh(track(new THREE.TorusGeometry(3.15, 0.14, 18, 96)), metalMat);
    const outerRimBack = new THREE.Mesh(track(new THREE.TorusGeometry(3.15, 0.09, 12, 96)), metalMat);
    outerRimBack.position.z = -0.24;
    const outerCoil = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.92, 0.028, 10, 96)),
      track(new THREE.MeshBasicMaterial({ color: p.primary, transparent: true, opacity: 0.94 }))
    );
    outerCoil.position.z = 0.07;
    outerRingGroup.add(outerChassis, outerRimBack, outerCoil);

    // 36 radial precision tick marks
    const notchCount = 36;
    const notches = new THREE.InstancedMesh(
      track(new THREE.BoxGeometry(0.044, 0.22, 0.18)),
      track(new THREE.MeshBasicMaterial({ color: p.primary, transparent: true, opacity: 0.82 })),
      notchCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < notchCount; i++) {
      const a = (i / notchCount) * Math.PI * 2;
      const tall = i % 3 === 0 ? 1.55 : 0.72;
      dummy.position.set(Math.cos(a) * 3.42, Math.sin(a) * 3.42, 0);
      dummy.rotation.set(0, 0, a - Math.PI / 2);
      dummy.scale.set(1, tall, 1);
      dummy.updateMatrix();
      notches.setMatrixAt(i, dummy.matrix);
    }
    notches.instanceMatrix.needsUpdate = true;
    outerRingGroup.add(notches);

    // 24 micro-rivet accents along front bezel face
    const rivetCount = 24;
    const rivets = new THREE.InstancedMesh(
      track(new THREE.CylinderGeometry(0.036, 0.036, 0.05, 8)),
      track(new THREE.MeshBasicMaterial({ color: p.core, transparent: true, opacity: 0.78 })),
      rivetCount
    );
    for (let i = 0; i < rivetCount; i++) {
      const a = (i / rivetCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 3.15, Math.sin(a) * 3.15, 0.14);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      rivets.setMatrixAt(i, dummy.matrix);
    }
    rivets.instanceMatrix.needsUpdate = true;
    outerRingGroup.add(rivets);

    // Mid violet gimbal ring with 3 crisp glowing segmented arcs
    const midMetal = new THREE.Mesh(track(new THREE.TorusGeometry(2.38, 0.075, 14, 84)), metalMat);
    const midArcMat = track(
      new THREE.MeshBasicMaterial({ color: p.secondary, transparent: true, opacity: 0.94 })
    );
    for (let k = 0; k < 3; k++) {
      const arc = new THREE.Mesh(
        track(new THREE.TorusGeometry(2.55, 0.034, 10, 36, Math.PI * 0.45)),
        midArcMat
      );
      arc.rotation.z = k * ((Math.PI * 2) / 3);
      arc.position.z = 0.04;
      midRingGroup.add(arc);
    }
    midRingGroup.add(midMetal);

    // Inner ember harmonic stabilizer ring
    const innerRingMat = track(
      new THREE.MeshBasicMaterial({ color: p.accent, transparent: true, opacity: 0.94 })
    );
    const innerCoilA = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.52, 0.034, 10, 64, Math.PI * 0.72)),
      innerRingMat
    );
    const innerCoilB = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.52, 0.034, 10, 64, Math.PI * 0.72)),
      innerRingMat
    );
    innerCoilB.rotation.z = Math.PI;
    const innerSteel = new THREE.Mesh(track(new THREE.TorusGeometry(1.36, 0.03, 10, 64)), metalMat);
    innerRingGroup.add(innerCoilA, innerCoilB, innerSteel);

    // 5. 12 Dual-Material Arc-Reactor Capacitor Blades
    const bladeCount = 12;
    const bladeMetal = new THREE.InstancedMesh(
      track(new THREE.BoxGeometry(0.28, 0.56, 0.16)),
      track(new THREE.MeshStandardMaterial({ color: 0x16243a, metalness: 0.94, roughness: 0.22 })),
      bladeCount
    );
    const bladeGlow = new THREE.InstancedMesh(
      track(new THREE.BoxGeometry(0.068, 0.46, 0.035)),
      track(new THREE.MeshBasicMaterial({ color: p.primary, transparent: true, opacity: 0.96 })),
      bladeCount
    );
    const bladesGroup = new THREE.Group();
    bladesGroup.add(bladeMetal, bladeGlow);
    reactor.add(bladesGroup);

    // 6. Crisp Iron-Man Triangular Core Frame + Hex Aperture Gate
    const makePolyGate = (sides: number, radius: number, color: number, opacity: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
      }
      return new THREE.Line(
        track(new THREE.BufferGeometry().setFromPoints(pts)),
        track(new THREE.LineBasicMaterial({ color, transparent: true, opacity }))
      );
    };
    const triGate = makePolyGate(3, 1.32, p.core, 0.72);
    triGate.rotation.z = Math.PI;
    triGate.position.z = 0.24;
    const hexGateA = makePolyGate(6, 4.05, p.primary, 0.55);
    const hexGateB = makePolyGate(6, 4.58, p.secondary, 0.38);
    hexGateB.rotation.z = Math.PI / 6;
    // 16 outer precision compass ticks orbiting outside hex frame
    const compassGroup = new THREE.Group();
    const compassTicks = new THREE.InstancedMesh(
      track(new THREE.BoxGeometry(0.025, 0.3, 0.02)),
      track(new THREE.MeshBasicMaterial({ color: p.core, transparent: true, opacity: 0.65 })),
      16
    );
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 4.32, Math.sin(a) * 4.32, 0);
      dummy.rotation.set(0, 0, a - Math.PI / 2);
      dummy.scale.set(1, i % 4 === 0 ? 1.8 : 0.8, 1);
      dummy.updateMatrix();
      compassTicks.setMatrixAt(i, dummy.matrix);
    }
    compassTicks.instanceMatrix.needsUpdate = true;
    compassGroup.add(compassTicks);
    reactor.add(triGate, hexGateA, hexGateB, compassGroup);

    // 7. Three Razor-Thin Expanding Shockwave Rings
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

    // 8. 900 Ultra-Fine Pinpoint Starlight Dust Particles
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
      pSpeed[i] = 0.55 + Math.random() * 1.4;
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
      uAlpha: { value: 0.88 },
      uColorA: { value: new THREE.Color(p.primary) },
      uColorB: { value: new THREE.Color(p.secondary) },
      uColorC: { value: new THREE.Color(p.accent) },
    };
    scene.add(
      new THREE.Points(
        dustGeo,
        track(
          new THREE.ShaderMaterial({
            vertexShader: DUST_VERT,
            fragmentShader: DUST_FRAG,
            uniforms: dustUniforms,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        )
      )
    );

    // 9. 280 HDR Hyperspace Warp Laser Streaks
    const streakCount = 340;
    const streakPos = new Float32Array(streakCount * 6);
    const streakCol = new Float32Array(streakCount * 6);
    const streakMeta = Array.from({ length: streakCount }, () => {
      const a = Math.random() * Math.PI * 2;
      const r = 1.6 + Math.random() * 14.0;
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        z: -62 + Math.random() * 76,
        speed: 26 + Math.random() * 44,
        baseLen: 1.5 + Math.random() * 2.5,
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
      reactor.position.y = narrow ? 0.78 : 0.62;
      reactor.scale.setScalar(narrow ? 0.62 : 0.86);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let elapsed = 0;
    let lastStamp = performance.now();
    let lastPct = -1;
    let lastPhase = -1;
    let skipSpeedBoost = 1;

    // Ultra-snappy ~1.98s IMAX sequence!
    const animate = (now: number) => {
      if (completedRef.current) return;
      rafId = requestAnimationFrame(animate);

      const rawDt = (now - lastStamp) * 0.001;
      lastStamp = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      if (skipRef.current) {
        skipSpeedBoost = 6.0;
        if (elapsed < 0.76) elapsed = 0.76;
      }
      elapsed += dt * skipSpeedBoost;

      const tWake = easeOutCubic(seg(elapsed, 0.0, 0.32));
      const tAssemble = easeOutQuint(seg(elapsed, 0.06, 0.66));
      const tBlades = easeOutBack(seg(elapsed, 0.12, 0.64));
      const tHex = easeOutCubic(seg(elapsed, 0.16, 0.68));
      const tCharge = easeInCubic(seg(elapsed, 0.64, 1.06));
      const tIris = easeInCubic(seg(elapsed, 0.8, 1.28));

      const rawPct = Math.min(100, Math.round(seg(elapsed, 0.0, 0.94) * 100));
      if (rawPct !== lastPct) {
        lastPct = rawPct;
        if (pctRef.current) pctRef.current.textContent = `${rawPct}%`;
        if (progressBarRef.current) progressBarRef.current.style.width = `${rawPct}%`;
      }
      const phaseIdx = elapsed < 0.28 ? 0 : elapsed < 0.58 ? 1 : elapsed < 0.84 ? 2 : 3;
      if (phaseIdx !== lastPhase && phaseTextRef.current) {
        lastPhase = phaseIdx;
        phaseTextRef.current.textContent = PHASE_LABELS[phaseIdx];
      }

      if (titleWrapRef.current) {
        const titleIn = easeOutCubic(seg(elapsed, 0.08, 0.42));
        const titleFadeOut = 1 - easeInCubic(seg(elapsed, 0.92, 1.16));
        const trackEm = 0.42 - easeOutQuint(seg(elapsed, 0.08, 0.66)) * 0.26;
        titleWrapRef.current.style.opacity = String(titleIn * titleFadeOut);
        titleWrapRef.current.style.letterSpacing = `${trackEm}em`;
        titleWrapRef.current.style.transform = `translate3d(0, ${(1 - titleIn) * 12 - tCharge * 10}px, 0)`;
      }
      if (sweepLineRef.current) {
        const sw = easeOutQuint(seg(elapsed, 0.14, 0.72));
        sweepLineRef.current.style.transform = `scaleX(${sw})`;
        sweepLineRef.current.style.opacity = String(0.45 + sw * 0.55);
      }

      if (flashRef.current) {
        const peak = Math.sin(seg(elapsed, 0.86, 1.22) * Math.PI);
        flashRef.current.style.opacity = String(Math.max(0, peak * 0.36));
      }

      if (elapsed >= 0.94 && !revealedRef.current) {
        revealedRef.current = true;
        onRevealRef.current();
        setExiting(true);
      }

      if (elapsed >= 1.28 && !completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
        setUnmounted(true);
        return;
      }

      // Dramatic 3/4 metallic tilt -> locks straight into camera before warp jump
      reactor.rotation.x = (0.32 - 0.1 * tAssemble) * (1 - tCharge * 0.9);
      reactor.rotation.y = (-0.4 + 0.16 * Math.sin(elapsed * 1.4)) * (1 - tCharge);

      haloUniforms.uTime.value = elapsed;
      haloUniforms.uIntensity.value = 0.34 + tWake * 0.56 + tCharge * 0.42;
      flareUniforms.uIntensity.value = tWake * 0.65 + tCharge * 0.72;
      flareMesh.scale.set(0.6 + tWake * 0.65 + tCharge * 0.65, 0.85 + tCharge * 0.5, 1);
      crossFlareUniforms.uIntensity.value = tWake * 0.4 + tCharge * 0.85;
      crossFlareMesh.scale.set(0.5 + tAssemble * 0.65 + tCharge * 0.5, 0.75 + tCharge * 0.45, 1);

      const coreScale = (0.28 + tWake * 0.74) * (1 + Math.sin(elapsed * 11) * 0.035 + tCharge * 0.34);
      coreGroup.scale.setScalar(coreScale);
      crystal.rotation.x = elapsed * (1.25 + tCharge * 5.2);
      crystal.rotation.y = elapsed * (1.65 + tCharge * 5.8);
      cage.rotation.x = -elapsed * (0.95 + tCharge * 4.4);
      cage.rotation.y = elapsed * (1.35 + tCharge * 4.8);
      crystalMat.emissiveIntensity = 0.44 + tWake * 0.38 + tCharge * 1.05;
      coreLight.intensity = 1.9 + tWake * 1.6 + tCharge * 3.8;

      // High-velocity Gimbal Ring Assembly -> Mechanical Iris Portal Expansion!
      const irisBoost = 1 + tIris * 2.8;
      const invA = 1 - tAssemble;
      outerRingGroup.position.z = -11.2 * invA + tIris * 3.8;
      outerRingGroup.scale.setScalar((2.15 - 1.15 * tAssemble) * irisBoost);
      outerRingGroup.rotation.x = invA * 1.2 + (1 - tCharge) * Math.sin(elapsed * 1.4) * 0.16;
      outerRingGroup.rotation.y = invA * -0.85;
      outerRingGroup.rotation.z = elapsed * (0.48 + tAssemble * 0.85 + tCharge * 5.2);

      const invM = 1 - easeOutQuint(seg(elapsed, 0.1, 0.66));
      midRingGroup.position.z = 8.4 * invM + tIris * 2.9;
      midRingGroup.scale.setScalar((0.25 + 0.75 * (1 - invM)) * (1 + tIris * 2.2));
      midRingGroup.rotation.x = invM * -1.35 + 0.5 * (1 - tCharge) + Math.sin(elapsed * 2.2) * 0.16 * (1 - tCharge);
      midRingGroup.rotation.y = elapsed * (0.95 + tCharge * 5.8) * (1 - tCharge * 0.4);
      midRingGroup.rotation.z = -elapsed * (0.88 + tAssemble * 1.2 + tCharge * 6.8);

      const invI = 1 - easeOutQuint(seg(elapsed, 0.15, 0.64));
      innerRingGroup.position.z = -6.8 * invI + tIris * 2.0;
      innerRingGroup.scale.setScalar((0.18 + 0.82 * (1 - invI)) * (1 + tIris * 1.8));
      innerRingGroup.rotation.x = -0.42 * (1 - tCharge) + Math.cos(elapsed * 2.8) * 0.2 * (1 - tCharge);
      innerRingGroup.rotation.y = -elapsed * (1.45 + tCharge * 6.8) * (1 - tCharge * 0.5);
      innerRingGroup.rotation.z = elapsed * (1.65 + tCharge * 7.6);

      // 12 Dual-Material Arc-Reactor Blades Snap Into Place
      const clampedBlade = Math.max(0.01, Math.min(1.14, tBlades));
      const bladeRadius = 6.8 - 4.82 * clampedBlade + tIris * 5.2;
      for (let i = 0; i < bladeCount; i++) {
        const a = (i / bladeCount) * Math.PI * 2 + (1 - clampedBlade) * 1.4;
        const z = (1 - clampedBlade) * (i % 2 === 0 ? 3.8 : -3.8);
        dummy.position.set(Math.cos(a) * bladeRadius, Math.sin(a) * bladeRadius, z);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        const s = 0.26 + 0.74 * Math.min(1, clampedBlade);
        dummy.scale.set(s, s, 1);
        dummy.updateMatrix();
        bladeMetal.setMatrixAt(i, dummy.matrix);

        dummy.position.set(Math.cos(a) * (bladeRadius - 0.02), Math.sin(a) * (bladeRadius - 0.02), z + 0.085);
        dummy.updateMatrix();
        bladeGlow.setMatrixAt(i, dummy.matrix);
      }
      bladeMetal.instanceMatrix.needsUpdate = true;
      bladeGlow.instanceMatrix.needsUpdate = true;
      bladesGroup.rotation.z = -elapsed * (0.35 + tAssemble * 0.6 + tCharge * 4.2);

      // Triangular Core Homage + Hex Aperture Gates
      triGate.scale.setScalar((0.35 + 0.65 * tHex) * (1 + tIris * 1.9));
      triGate.rotation.z = Math.PI + elapsed * (0.5 + tCharge * 3.8);
      hexGateA.scale.setScalar((2.1 - 1.1 * tHex) * (1 + tIris * 2.5));
      hexGateA.rotation.z = elapsed * (0.32 + tCharge * 2.8);
      hexGateB.scale.setScalar((0.4 + 0.6 * tHex) * (1 + tIris * 3.0));
      hexGateB.rotation.z = Math.PI / 6 - elapsed * (0.24 + tCharge * 2.2);
      compassGroup.scale.setScalar((1.65 - 0.65 * tHex) * (1 + tIris * 2.6));
      compassGroup.rotation.z = -elapsed * (0.6 + tCharge * 3.6);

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
        w.mat.opacity = (1 - k) * 0.72;
      };
      updateWave(wave1, 0.03, 0.34, 8.2);
      updateWave(wave2, 0.58, 0.32, 10.6);
      updateWave(wave3, 0.74, 0.34, 13.8);

      // Fine Pinpoint Starlight Dust
      dustUniforms.uAlpha.value = Math.max(0.2, 0.88 - tIris * 0.52);
      const vArr = dustPosAttr.array as Float32Array;
      for (let i = 0; i < dustCount; i++) {
        const swirl = pAngle[i] + elapsed * pSpeed[i] * (0.85 + tCharge * 3.2);
        const r = pRadius[i] * (1.12 - 0.3 * tWake) + tCharge * (2.8 + pSeeds[i] * 5.2);
        const z = pZOffset[i] + tCharge * (elapsed - 0.62) * (24.0 + pSeeds[i] * 26.0);
        const idx = i * 3;
        vArr[idx] = Math.cos(swirl) * r;
        vArr[idx + 1] = Math.sin(swirl) * r * (0.8 + 0.2 * tCharge);
        vArr[idx + 2] = z > 15 ? z - 34 : z;
      }
      dustPosAttr.needsUpdate = true;

      // 280 HDR Hyperspace Warp Laser Streaks
      streakMat.opacity = Math.min(1.0, tAssemble * 0.42 + tCharge * 0.72);
      const sPos = streakPosAttr.array as Float32Array;
      const sCol = streakColAttr.array as Float32Array;
      const streakMult = 0.58 + tAssemble * 0.9 + tCharge * 10.5;

      for (let i = 0; i < streakCount; i++) {
        const s = streakMeta[i];
        s.z += s.speed * dt * streakMult;
        if (s.z > 14) s.z = -62 - Math.random() * 14;
        const len = s.baseLen * (0.85 + tCharge * 16.0);
        const idx = i * 6;
        sPos[idx] = s.x;
        sPos[idx + 1] = s.y;
        sPos[idx + 2] = s.z;
        sPos[idx + 3] = s.x;
        sPos[idx + 4] = s.y;
        sPos[idx + 5] = s.z - len;

        const col = s.tint === 0 ? cPrimary : s.tint === 1 ? cSecondary : cAccent;
        const hBoost = 1.05 + tCharge * 1.25;
        sCol[idx] = col.r * hBoost;
        sCol[idx + 1] = col.g * hBoost;
        sCol[idx + 2] = col.b * hBoost;
        sCol[idx + 3] = col.r * 0.04;
        sCol[idx + 4] = col.g * 0.04;
        sCol[idx + 5] = col.b * 0.04;
      }
      streakPosAttr.needsUpdate = true;
      streakColAttr.needsUpdate = true;

      // Cinema Camera Push + Iris Dive
      const shake = tCharge * (1 - tIris * 0.5) * 0.095;
      const camZ =
        14.2 -
        easeOutCubic(seg(elapsed, 0.0, 0.66)) * 5.6 -
        easeInCubic(seg(elapsed, 0.68, 1.24)) * 6.8;

      camera.position.set(
        Math.sin(elapsed * 1.1) * 0.25 * (1 - tCharge) + Math.sin(elapsed * 59) * shake,
        Math.cos(elapsed * 0.9) * 0.16 * (1 - tCharge) + Math.cos(elapsed * 51) * shake,
        camZ
      );
      camera.rotation.z = -0.15 * (1 - tWake) + 0.06 * tCharge;
      camera.fov = 45 + tCharge * 37;
      camera.updateProjectionMatrix();
      camera.lookAt(0, reactor.position.y * (1 - tCharge * 0.65), camZ - 12.0);

      if (bloomPass) {
        bloomPass.strength = 0.38 + tWake * 0.1 + tCharge * 0.38;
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
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      onClick={triggerSkip}
      className="screen-only fixed inset-0 z-[200] flex select-none items-center justify-center overflow-hidden cursor-pointer"
      style={{ background: `radial-gradient(circle at 50% 44%, ${pal.cssPrimary}18 0%, ${pal.cssBg} 48%)`, backgroundColor: pal.cssBg }}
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
              animationDuration: '1.2s',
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
          background: `radial-gradient(circle at 50% 44%, ${pal.cssPrimary}cc 0%, ${pal.cssSecondary}55 34%, transparent 68%)`,
        }}
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(2,4,9,0.28) 0%, transparent 18%, transparent 64%, rgba(2,4,9,0.88) 88%, rgba(2,4,9,0.97) 100%), radial-gradient(ellipse at center, transparent 48%, rgba(2,4,9,0.72) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Pure unobstructed top — zero SR badge clutter! */}
      <div
        ref={titleWrapRef}
        className="pointer-events-none absolute bottom-10 left-1/2 w-full max-w-xl -translate-x-1/2 px-6 text-center opacity-0 sm:bottom-11"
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
        <div
          ref={sweepLineRef}
          className="mx-auto mt-2.5 h-[1px] w-44 origin-center rounded-full sm:w-56"
          style={{
            transform: 'scaleX(0)',
            background: `linear-gradient(90deg, transparent, ${pal.cssPrimary}, ${pal.cssSecondary}, ${pal.cssAccent}, transparent)`,
          }}
        />

        <div className="mx-auto mt-4 w-56 sm:w-64">
          <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[9px] tracking-[0.22em] text-slate-400">
            <span ref={phaseTextRef}>IGNITING</span>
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
