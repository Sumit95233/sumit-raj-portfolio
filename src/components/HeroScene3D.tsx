import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export type ReactorTheme = 'cyan' | 'crimson' | 'emerald';

interface ThemePalette {
  primary: number;
  secondary: number;
  accent: number;
  core: number;
  bgTint: number;
}

const THEMES: Record<ReactorTheme, ThemePalette> = {
  cyan: {
    primary: 0x00f0ff,
    secondary: 0x8b5cf6,
    accent: 0xff6b35,
    core: 0xdffbff,
    bgTint: 0x03050a,
  },
  crimson: {
    primary: 0xff1e56,
    secondary: 0xff9f1c,
    accent: 0xb5179e,
    core: 0xffe6eb,
    bgTint: 0x080206,
  },
  emerald: {
    primary: 0x00ff87,
    secondary: 0x00d2ff,
    accent: 0x7c3aed,
    core: 0xe6fff3,
    bgTint: 0x020706,
  },
};

const RIBBON_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uWarp;
  varying vec2 vUv;
  varying float vWave;
  void main() {
    vUv = uv;
    vec3 p = position;
    float speed = 0.8 + uWarp * 2.2;
    float w = sin(p.x * 0.28 + uTime * speed) * 1.45
            + cos(p.x * 0.14 - uTime * 0.55) * 0.95;
    float twist = sin(p.x * 0.22 + uTime * 0.9) * p.y * 0.55;
    p.z += w;
    p.y += twist;
    vWave = (w + 2.4) / 4.8;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const RIBBON_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uTime;
  uniform float uWarp;
  varying vec2 vUv;
  varying float vWave;
  void main() {
    float edgeFade = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
    float band = pow(1.0 - abs(vUv.y - 0.5) * 2.0, 2.6);
    float streak = smoothstep(0.86, 1.0, sin(vUv.x * 36.0 - uTime * (2.6 + uWarp * 6.0) + vUv.y * 6.0));
    float scanLine = 0.5 + 0.5 * sin(vUv.y * 60.0);
    vec3 col = mix(uColorA, uColorB, clamp(vWave, 0.0, 1.0));
    col += vec3(1.0) * streak * 1.1;
    float alpha = edgeFade * (band * 0.34 + band * scanLine * 0.14 + streak * band * 0.55);
    gl_FragColor = vec4(col * (1.2 + uWarp * 0.55), alpha);
  }
`;

const PULSE_ARC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PULSE_ARC_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uWarp;
  uniform vec3 uColor;
  uniform float uOffset;
  varying vec2 vUv;
  void main() {
    float head = fract(vUv.x * 2.0 - uTime * (0.9 + uWarp * 2.6) + uOffset);
    float beam = pow(smoothstep(0.0, 0.85, head), 6.0) + 0.18;
    float tail = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
    gl_FragColor = vec4(uColor * (1.35 + beam * 1.5 + uWarp * 0.8), beam * tail * 0.9);
  }
`;

interface HeroScene3DProps {
  theme: ReactorTheme;
  onWarpChange?: (warping: boolean) => void;
  paused?: boolean;
}

export function HeroScene3D({ theme, onWarpChange, paused: externalPaused = false }: HeroScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<ReactorTheme>(theme);
  const warpCallbackRef = useRef(onWarpChange);
  const externalPausedRef = useRef(externalPaused);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    warpCallbackRef.current = onWarpChange;
  }, [onWarpChange]);

  useEffect(() => {
    externalPausedRef.current = externalPaused;
  }, [externalPaused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const initPalette = THEMES[themeRef.current];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initPalette.bgTint);
    scene.fog = new THREE.FogExp2(initPalette.bgTint, 0.032);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 140);
    camera.position.set(0, 0.2, 10.2);

    // Real-time GPU Bloom Post-Processing
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.44, // strength — razor cinema HDR glow
        0.34, // radius
        0.38  // threshold
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    } catch {
      composer = null;
    }

    // Track dynamic color targets for butter-smooth morphing
    const currPrimary = new THREE.Color(initPalette.primary);
    const currSecondary = new THREE.Color(initPalette.secondary);
    const currAccent = new THREE.Color(initPalette.accent);
    const currCore = new THREE.Color(initPalette.core);
    const currBg = new THREE.Color(initPalette.bgTint);

    const targetPrimary = currPrimary.clone();
    const targetSecondary = currSecondary.clone();
    const targetAccent = currAccent.clone();
    const targetCore = currCore.clone();
    const targetBg = currBg.clone();

    // Lights
    const ambLight = new THREE.AmbientLight(0x162238, 0.7);
    scene.add(ambLight);
    const keyLight = new THREE.PointLight(initPalette.primary, 42, 40, 1.3);
    keyLight.position.set(4, 3, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(initPalette.secondary, 36, 40, 1.3);
    rimLight.position.set(-5, 2, 3);
    scene.add(rimLight);
    const warmLight = new THREE.PointLight(initPalette.accent, 34, 36, 1.4);
    warmLight.position.set(1, -4, 4);
    scene.add(warmLight);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // =========================================================================
    // LAYER 1: MONUMENTAL STARK/DYSON HOLOGRAPHIC ARC-REACTOR
    // =========================================================================
    const reactor = new THREE.Group();
    const isDesktop = width >= 1024;
    reactor.position.set(isDesktop ? 2.55 : 0, isDesktop ? 0.15 : 0.65, -0.3);
    reactor.scale.setScalar(isDesktop ? 1.05 : 0.68);
    scene.add(reactor);

    // 1a. Blinding crystalline octahedron core + inner sphere
    const crystalGeo = track(new THREE.IcosahedronGeometry(0.64, 0));
    const crystalMat = track(
      new THREE.MeshStandardMaterial({
        color: initPalette.core,
        emissive: initPalette.primary,
        emissiveIntensity: 1.55,
        metalness: 0.85,
        roughness: 0.12,
        flatShading: true,
      })
    );
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    reactor.add(crystal);

    const crystalWireGeo = track(new THREE.OctahedronGeometry(0.95, 1));
    const crystalWireEdges = track(new THREE.EdgesGeometry(crystalWireGeo));
    const crystalWireMat = track(
      new THREE.LineBasicMaterial({
        color: initPalette.primary,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      })
    );
    const crystalCage = new THREE.LineSegments(crystalWireEdges, crystalWireMat);
    reactor.add(crystalCage);

    // 1b. Machined 24-coil Stark Arc Reactor turbine ring
    const turbineGroup = new THREE.Group();
    const coilGeo = track(new THREE.BoxGeometry(0.11, 0.44, 0.24));
    const coilMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0b1528,
        emissive: initPalette.primary,
        emissiveIntensity: 1.5,
        metalness: 0.9,
        roughness: 0.15,
      })
    );
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const coil = new THREE.Mesh(coilGeo, coilMat);
      coil.position.set(Math.cos(angle) * 1.48, Math.sin(angle) * 1.48, 0);
      coil.rotation.z = angle + Math.PI / 2;
      if (i % 3 === 0) coil.scale.set(1.45, 1.35, 1.5);
      turbineGroup.add(coil);
    }
    reactor.add(turbineGroup);

    // 1b-ii. Dark machined titanium armored bezel framing the turbine coils
    const bezelGeo = track(new THREE.TorusGeometry(1.74, 0.095, 16, 96));
    const bezelMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0a101d,
        metalness: 0.94,
        roughness: 0.22,
      })
    );
    const bezelRing = new THREE.Mesh(bezelGeo, bezelMat);
    reactor.add(bezelRing);

    // 1c. Segmented counter-rotating sci-fi HUD iris arcs
    const arcGroupA = new THREE.Group();
    const arcGroupB = new THREE.Group();
    const arcGroupC = new THREE.Group();
    const arcMatPrimary = track(
      new THREE.MeshBasicMaterial({
        color: initPalette.primary,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
      })
    );
    const arcMatSecondary = track(
      new THREE.MeshBasicMaterial({
        color: initPalette.secondary,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
      })
    );
    const arcMatAccent = track(
      new THREE.MeshBasicMaterial({
        color: initPalette.accent,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      })
    );

    const makeArc = (r: number, tube: number, start: number, len: number, mat: THREE.Material) => {
      const geo = track(new THREE.TorusGeometry(r, tube, 10, 64, len));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.z = start;
      return mesh;
    };

    // Inner precision segmented iris
    for (let i = 0; i < 3; i++) {
      arcGroupA.add(makeArc(1.92, 0.045, i * ((Math.PI * 2) / 3), Math.PI * 0.42, arcMatPrimary));
    }
    // Mid tilted armored arcs
    arcGroupB.rotation.set(0.62, -0.35, 0);
    for (let i = 0; i < 4; i++) {
      arcGroupB.add(makeArc(2.42, 0.032, i * (Math.PI / 2), Math.PI * 0.3, arcMatSecondary));
    }
    // Outer sweeping ember arcs
    arcGroupC.rotation.set(-0.55, 0.72, 0.2);
    for (let i = 0; i < 2; i++) {
      arcGroupC.add(makeArc(3.05, 0.038, i * Math.PI, Math.PI * 0.56, arcMatAccent));
    }
    reactor.add(arcGroupA, arcGroupB, arcGroupC);

    // 1d. 72 crisp radial compass degree ticks (J.A.R.V.I.S. dial)
    const tickGroup = new THREE.Group();
    const tickPositions: number[] = [];
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const inner = i % 6 === 0 ? 2.68 : 2.76;
      const outer = i % 6 === 0 ? 2.98 : 2.88;
      tickPositions.push(
        Math.cos(a) * inner, Math.sin(a) * inner, 0,
        Math.cos(a) * outer, Math.sin(a) * outer, 0
      );
    }
    const tickGeo = track(new THREE.BufferGeometry());
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPositions, 3));
    const tickMat = track(
      new THREE.LineBasicMaterial({
        color: initPalette.primary,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
      })
    );
    tickGroup.add(new THREE.LineSegments(tickGeo, tickMat));
    reactor.add(tickGroup);

    // 1e. Floating Dyson hexagonal holo-plates orbiting core
    const hexGroup = new THREE.Group();
    const hexGeo = track(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 6));
    const hexEdgesGeo = track(new THREE.EdgesGeometry(hexGeo));
    const hexEdgeMat = track(
      new THREE.LineBasicMaterial({
        color: initPalette.primary,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      })
    );
    const hexFillMat = track(
      new THREE.MeshBasicMaterial({
        color: initPalette.secondary,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    const plateCount = 22;
    for (let i = 0; i < plateCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / plateCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 3.55;
      const holder = new THREE.Group();
      holder.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
      holder.lookAt(0, 0, 0);
      holder.rotateX(Math.PI / 2);
      holder.add(new THREE.Mesh(hexGeo, hexFillMat));
      holder.add(new THREE.LineSegments(hexEdgesGeo, hexEdgeMat));
      hexGroup.add(holder);
    }
    reactor.add(hexGroup);

    // 1f. Racing GLSL plasma arcs wrapping around the core
    const pulseUniforms: { uTime: { value: number }; uWarp: { value: number }; uColor: { value: THREE.Color }; uOffset: { value: number } }[] = [];
    const plasmaCurves = [
      { r: 2.15, tilt: [0.4, 0.2, 0], colorRef: currPrimary, offset: 0.0 },
      { r: 2.55, tilt: [-0.8, 0.9, 0.5], colorRef: currSecondary, offset: 0.37 },
      { r: 3.18, tilt: [1.1, -0.5, 0.2], colorRef: currAccent, offset: 0.71 },
    ];
    const plasmaMeshes: THREE.Mesh[] = [];
    plasmaCurves.forEach((cfg) => {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 40; k++) {
        const a = (k / 40) * Math.PI * 1.45;
        const wobble = Math.sin(a * 6.0) * 0.14;
        pts.push(new THREE.Vector3(Math.cos(a) * (cfg.r + wobble), Math.sin(a) * (cfg.r + wobble), Math.cos(a * 4.0) * 0.18));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tGeo = track(new THREE.TubeGeometry(curve, 80, 0.032, 6, false));
      const u = {
        uTime: { value: 0 },
        uWarp: { value: 0 },
        uColor: { value: cfg.colorRef.clone() },
        uOffset: { value: cfg.offset },
      };
      pulseUniforms.push(u);
      const tMat = track(
        new THREE.ShaderMaterial({
          vertexShader: PULSE_ARC_VERT,
          fragmentShader: PULSE_ARC_FRAG,
          uniforms: u,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      const m = new THREE.Mesh(tGeo, tMat);
      m.rotation.set(cfg.tilt[0], cfg.tilt[1], cfg.tilt[2]);
      reactor.add(m);
      plasmaMeshes.push(m);
    });

    // =========================================================================
    // LAYER 2: FULL-BLEED 3D CYBER-GATE WARP TUNNEL (12 receding hexagonal gates)
    // =========================================================================
    const gates: { mesh: THREE.LineSegments; mat: THREE.LineBasicMaterial; z: number }[] = [];
    const gateGeo = track(new THREE.EdgesGeometry(new THREE.RingGeometry(8.6, 8.85, 6)));
    for (let i = 0; i < 12; i++) {
      const z = -i * 5.2 + 4;
      const gMat = track(
        new THREE.LineBasicMaterial({
          color: i % 2 === 0 ? initPalette.primary : initPalette.secondary,
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
        })
      );
      const g = new THREE.LineSegments(gateGeo, gMat);
      g.position.set(isDesktop ? 0.6 : 0, 0, z);
      g.rotation.z = Math.PI / 6 + i * 0.06;
      scene.add(g);
      gates.push({ mesh: g, mat: gMat, z });
    }

    // =========================================================================
    // LAYER 3: 2,600 FULL-VIEWPORT HYPERSPACE WARP STREAKS (LineSegments!)
    // =========================================================================
    const streakCount = 1200;
    const streakPos = new Float32Array(streakCount * 6);
    const streakColors = new Float32Array(streakCount * 6);
    const streakMeta: { x: number; y: number; z: number; speed: number; baseLen: number; tint: 0 | 1 | 2 }[] = [];

    for (let i = 0; i < streakCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 2.6 + Math.pow(Math.random(), 0.72) * 18;
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist * 0.72;
      const z = -Math.random() * 68 + 8;
      const speed = 7 + Math.random() * 14;
      const baseLen = 0.6 + Math.random() * 1.4;
      const tint = (i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0) as 0 | 1 | 2;
      streakMeta.push({ x, y, z, speed, baseLen, tint });
    }

    const streakGeo = track(new THREE.BufferGeometry());
    streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
    streakGeo.setAttribute('color', new THREE.BufferAttribute(streakColors, 3));
    const streakMat = track(
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const streaks = new THREE.LineSegments(streakGeo, streakMat);
    scene.add(streaks);

    // =========================================================================
    // LAYER 4: TWO SWEEPING FULL-SCREEN 3D AURORA PLASMA RIBBONS
    // =========================================================================
    const ribbonUniformsA = {
      uTime: { value: 0 },
      uWarp: { value: 0 },
      uColorA: { value: currPrimary.clone() },
      uColorB: { value: currSecondary.clone() },
    };
    const ribbonUniformsB = {
      uTime: { value: 0 },
      uWarp: { value: 0 },
      uColorA: { value: currAccent.clone() },
      uColorB: { value: currPrimary.clone() },
    };

    const ribbonGeo = track(new THREE.PlaneGeometry(42, 3.2, 120, 8));
    const ribbonMatA = track(
      new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERT,
        fragmentShader: RIBBON_FRAG,
        uniforms: ribbonUniformsA,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    const ribbonA = new THREE.Mesh(ribbonGeo, ribbonMatA);
    ribbonA.position.set(0, -3.2, -9.5);
    ribbonA.rotation.set(-0.35, 0.1, 0.08);
    scene.add(ribbonA);

    const ribbonMatB = track(
      new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERT,
        fragmentShader: RIBBON_FRAG,
        uniforms: ribbonUniformsB,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    const ribbonB = new THREE.Mesh(ribbonGeo, ribbonMatB);
    ribbonB.position.set(0, 3.8, -14.5);
    ribbonB.rotation.set(0.32, -0.14, -0.1);
    scene.add(ribbonB);

    // =========================================================================
    // LAYER 5: INTERACTIVE SHOCKWAVE BLAST RING
    // =========================================================================
    const waveGeo = track(new THREE.TorusGeometry(1.0, 0.06, 12, 96));
    const waveMat = track(
      new THREE.MeshBasicMaterial({
        color: initPalette.primary,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const shockwave = new THREE.Mesh(waveGeo, waveMat);
    reactor.add(shockwave);
    let waveLife = 0;

    // Interaction state
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollFactor = 0;
    let warpTarget = 0;
    let warpValue = 0;
    let burstLife = 0;
    let lastWarpReported = false;

    const raycaster = new THREE.Raycaster();
    const ndcPointer = new THREE.Vector2();
    const isInteractive = (el: EventTarget | null) =>
      (el as HTMLElement | null)?.closest?.('a, button, input, textarea, [role="dialog"]');

    // Pixel-exact 3D raycast strictly against the central glowing hexagon (crystal) mesh only
    const hitsCenterHexagon = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;
      ndcPointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndcPointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndcPointer, camera);
      return raycaster.intersectObject(crystal, false).length > 0;
    };

    const setHoverCursor = (active: boolean) => {
      const host = container.parentElement;
      if (!host) return;
      host.style.cursor = active ? 'pointer' : '';
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;
      if (externalPausedRef.current || isInteractive(e.target) || window.scrollY > window.innerHeight * 0.85) {
        setHoverCursor(false);
        return;
      }
      setHoverCursor(hitsCenterHexagon(e.clientX, e.clientY));
    };

    const onPointerDown = (e: PointerEvent) => {
      if (externalPausedRef.current || isInteractive(e.target) || window.scrollY > window.innerHeight * 0.85) return;
      if (!hitsCenterHexagon(e.clientX, e.clientY)) return;
      warpTarget = 1;
      burstLife = 1.0;
      waveLife = 1.0;
      if (!lastWarpReported) {
        lastWarpReported = true;
        warpCallbackRef.current?.(true);
      }
    };
    const onPointerUp = () => {
      warpTarget = 0;
    };
    const onScroll = () => {
      scrollFactor = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
      bloomPass?.resolution.set(w, h);
      const desktop = w >= 1024;
      reactor.position.x = desktop ? 2.55 : 0;
      reactor.position.y = desktop ? 0.15 : 0.65;
      reactor.scale.setScalar(desktop ? 1.05 : 0.68);
    });
    resizeObs.observe(container);

    let rafId = 0;
    let paused = false;
    const smoothScrollRef = { v: 0 };
    const onVisibility = () => {
      paused = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);
    const clock = new THREE.Clock();
    let lastTime = 0;
    let warmedUp = false;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (paused || scrollFactor > 1.08) return;
      if (externalPausedRef.current && warmedUp) return;
      warmedUp = true;

      const t = clock.getElapsedTime();
      const dt = Math.min(t - lastTime, 0.05);
      lastTime = t;
      const speed = prefersReduced ? 0.25 : 1.0;

      // Smoothly morph theme colors
      const pal = THEMES[themeRef.current];
      targetPrimary.setHex(pal.primary);
      targetSecondary.setHex(pal.secondary);
      targetAccent.setHex(pal.accent);
      targetCore.setHex(pal.core);
      targetBg.setHex(pal.bgTint);

      const lerpRate = Math.min(dt * 4.5, 1);
      currPrimary.lerp(targetPrimary, lerpRate);
      currSecondary.lerp(targetSecondary, lerpRate);
      currAccent.lerp(targetAccent, lerpRate);
      currCore.lerp(targetCore, lerpRate);
      currBg.lerp(targetBg, lerpRate);

      (scene.background as THREE.Color).copy(currBg);
      (scene.fog as THREE.FogExp2).color.copy(currBg);
      keyLight.color.copy(currPrimary);
      rimLight.color.copy(currSecondary);
      warmLight.color.copy(currAccent);

      crystalMat.color.copy(currCore);
      crystalMat.emissive.copy(currPrimary);
      crystalWireMat.color.copy(currPrimary);
      coilMat.emissive.copy(currPrimary);
      arcMatPrimary.color.copy(currPrimary);
      arcMatSecondary.color.copy(currSecondary);
      arcMatAccent.color.copy(currAccent);
      tickMat.color.copy(currPrimary);
      hexEdgeMat.color.copy(currPrimary);
      hexFillMat.color.copy(currSecondary);
      waveMat.color.copy(currPrimary);

      ribbonUniformsA.uColorA.value.copy(currPrimary);
      ribbonUniformsA.uColorB.value.copy(currSecondary);
      ribbonUniformsB.uColorA.value.copy(currAccent);
      ribbonUniformsB.uColorB.value.copy(currPrimary);
      pulseUniforms[0].uColor.value.copy(currPrimary);
      pulseUniforms[1].uColor.value.copy(currSecondary);
      pulseUniforms[2].uColor.value.copy(currAccent);

      // Interaction smoothing
      const dampP = 1 - Math.exp(-5.5 * dt);
      const dampW = 1 - Math.exp(-6.2 * dt);
      pointer.x += (pointer.tx - pointer.x) * dampP;
      pointer.y += (pointer.ty - pointer.y) * dampP;
      if (burstLife > 0) burstLife = Math.max(0, burstLife - dt * 0.92);
      const activeWarp = warpTarget > 0 || burstLife > 0.08 ? 1 : 0;
      if ((activeWarp === 1) !== lastWarpReported) {
        lastWarpReported = activeWarp === 1;
        warpCallbackRef.current?.(lastWarpReported);
      }
      warpValue += (activeWarp - warpValue) * dampW;

      if (bloomPass) {
        bloomPass.strength = 0.44 + warpValue * 0.66 + waveLife * 0.4;
      }

      // Spin Stark Arc-Reactor precision layers
      const turbo = (1 + warpValue * 3.8) * speed;
      crystal.rotation.y = t * 0.9 * turbo;
      crystal.rotation.x = t * 0.65 * turbo;
      const corePulse = 1 + Math.sin(t * 3.2) * 0.06 + warpValue * 0.14;
      crystal.scale.setScalar(corePulse);

      crystalCage.rotation.y = -t * 0.5 * turbo;
      crystalCage.rotation.z = t * 0.32 * turbo;

      turbineGroup.rotation.z = t * 0.24 * turbo;
      arcGroupA.rotation.z = -t * 0.58 * turbo;
      arcGroupB.rotation.z = t * 0.42 * turbo;
      arcGroupB.rotation.y = -0.35 + Math.sin(t * 0.45) * 0.25;
      arcGroupC.rotation.z = -t * 0.31 * turbo;
      arcGroupC.rotation.x = -0.55 + Math.cos(t * 0.38) * 0.2;
      tickGroup.rotation.z = t * 0.1 * turbo;
      hexGroup.rotation.y = t * 0.16 * turbo;
      hexGroup.rotation.x = Math.sin(t * 0.25) * 0.2;

      plasmaMeshes[0].rotation.z = t * 0.5 * turbo;
      plasmaMeshes[1].rotation.z = -t * 0.4 * turbo;
      plasmaMeshes[2].rotation.z = t * 0.28 * turbo;
      pulseUniforms.forEach((u) => {
        u.uTime.value = t * speed;
        u.uWarp.value = warpValue;
      });
      ribbonUniformsA.uTime.value = t * speed;
      ribbonUniformsA.uWarp.value = warpValue;
      ribbonUniformsB.uTime.value = t * 0.85 * speed;
      ribbonUniformsB.uWarp.value = warpValue;

      // Shockwave ring blast
      if (waveLife > 0.01) {
        waveLife *= 0.935;
        const progress = 1 - waveLife;
        shockwave.scale.setScalar(1 + progress * 9.5);
        waveMat.opacity = waveLife * 0.95;
      } else {
        waveMat.opacity = 0;
      }

      // Move hexagonal cyber-gates forward (fly-through tunnel!)
      const gateSpeed = (3.6 + warpValue * 18.0) * speed;
      gates.forEach((g, idx) => {
        g.z += dt * gateSpeed;
        if (g.z > 12) g.z -= 62.4;
        g.mesh.position.z = g.z;
        g.mesh.rotation.z += dt * 0.06 * (idx % 2 === 0 ? 1 : -1) * (1 + warpValue * 2);
        const fade = THREE.MathUtils.clamp(1 - Math.abs(g.z + 18) / 38, 0.02, 0.34);
        g.mat.color.copy(idx % 2 === 0 ? currPrimary : currSecondary);
        g.mat.opacity = fade * (0.7 + warpValue * 0.5);
      });

      // Animate hyperspace warp laser streaks
      const posAttr = streakGeo.getAttribute('position') as THREE.BufferAttribute;
      const colAttr = streakGeo.getAttribute('color') as THREE.BufferAttribute;
      const pArr = posAttr.array as Float32Array;
      const cArr = colAttr.array as Float32Array;
      const speedMult = (1 + warpValue * 4.8) * speed;

      for (let i = 0; i < streakCount; i++) {
        const s = streakMeta[i];
        s.z += s.speed * dt * speedMult;
        if (s.z > 12) {
          s.z = -60 - Math.random() * 12;
        }
        const len = s.baseLen * (1 + warpValue * 5.2);
        const idx = i * 6;
        pArr[idx] = s.x;
        pArr[idx + 1] = s.y;
        pArr[idx + 2] = s.z;
        pArr[idx + 3] = s.x;
        pArr[idx + 4] = s.y;
        pArr[idx + 5] = s.z - len;

        const c = s.tint === 0 ? currPrimary : s.tint === 1 ? currSecondary : currAccent;
        // Bright head, darker tail for realistic laser streaks
        cArr[idx] = c.r;
        cArr[idx + 1] = c.g;
        cArr[idx + 2] = c.b;
        cArr[idx + 3] = c.r * 0.08;
        cArr[idx + 4] = c.g * 0.08;
        cArr[idx + 5] = c.b * 0.08;
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      // Dynamic gimbal camera + scroll fly-through
      const desktop = (container.clientWidth || window.innerWidth) >= 1024;
      reactor.position.y = (desktop ? 0.15 : 0.65) + Math.sin(t * 0.9) * 0.12 - scrollFactor * 0.45;
      reactor.rotation.y = pointer.x * 0.28;
      reactor.rotation.x = -pointer.y * 0.2;

      camera.fov = 52 + warpValue * 16;
      camera.updateProjectionMatrix();
      camera.position.x = pointer.x * 0.72;
      camera.position.y = 0.2 + pointer.y * 0.46;
      smoothScrollRef.v += (scrollFactor - smoothScrollRef.v) * (1 - Math.exp(-7.0 * dt));
      camera.position.z = 10.2 - smoothScrollRef.v * 4.8 - warpValue * 1.65;
      camera.rotation.z = -pointer.x * 0.045;
      camera.lookAt(desktop ? 0.95 : 0, 0, -2.0);

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      setHoverCursor(false);
      resizeObs.disconnect();

      disposables.forEach((d) => d.dispose());
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        className="absolute inset-0 overflow-hidden"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 72% 45%, rgba(0,240,255,0.28), transparent 40%), radial-gradient(circle at 25% 75%, rgba(139,92,246,0.26), transparent 46%), #03050A',
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}