import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const RING_VERT = /* glsl */ `
  attribute vec3 aPodPos;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;

  uniform float uTime;
  uniform float uMorph;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = mix(position, aPodPos, uMorph);
    float t = uTime * 0.85;
    float s = aSeed * 6.28;
    p.x += sin(p.y * 2.4 + t + s) * 0.04;
    p.y += cos(p.z * 2.4 - t + s) * 0.04;
    p.z += sin(p.x * 2.4 + t * 0.7) * 0.04;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(aSize * uPixelRatio * (24.0 / max(-mvPos.z, 1.0)), 1.3, 6.2);
    vColor = aColor;
    vAlpha = 0.45 + aSeed * 0.55;
  }
`;

const RING_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 1.7);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

export function ContactParticleRing3D() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setSize(container.clientWidth || 320, container.clientHeight || 240);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, (container.clientWidth || 320) / (container.clientHeight || 240), 0.1, 40);
    camera.position.set(0, 0, 5.2);

    const COUNT = 6500;
    const torusPos = new Float32Array(COUNT * 3);
    const podPos = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const seeds = new Float32Array(COUNT);

    const cDeep = new THREE.Color(0x07451b);
    const cMid = new THREE.Color(0x16b84e);
    const cLime = new THREE.Color(0x82ff33);
    const tmp = new THREE.Color();

    for (let i = 0; i < COUNT; i++) {
      const s = Math.random();
      seeds[i] = s;

      // Shape A: Sculptural dense DOTDNA torus ring (Frame 13!)
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const R = 1.18;
      const r = 0.42 * Math.sqrt(Math.random());
      torusPos[i * 3] = (R + r * Math.cos(v)) * Math.cos(u);
      torusPos[i * 3 + 1] = (R + r * Math.cos(v)) * Math.sin(u);
      torusPos[i * 3 + 2] = r * Math.sin(v) * 1.1;

      // Shape B: Twin floating bio-capsule pods (Frame 14!)
      const side = i % 2 === 0 ? -1 : 1;
      const pu = Math.random() * Math.PI * 2;
      const pv = Math.acos(2 * Math.random() - 1);
      const pr = 0.56 * (0.65 + Math.random() * 0.4);
      podPos[i * 3] = side * 0.92 + pr * Math.sin(pv) * Math.cos(pu) * 0.95;
      podPos[i * 3 + 1] = side * 0.25 + pr * Math.cos(pv) * 1.55;
      podPos[i * 3 + 2] = pr * Math.sin(pv) * Math.sin(pu) * 0.95;

      if (s < 0.4) tmp.copy(cDeep).lerp(cMid, s / 0.4);
      else tmp.copy(cMid).lerp(cLime, (s - 0.4) / 0.6);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
      sizes[i] = 0.8 + Math.random() * 0.9;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(torusPos, 3));
    geo.setAttribute('aPodPos', new THREE.BufferAttribute(podPos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const uniforms = { uTime: { value: 0 }, uMorph: { value: 0 }, uPixelRatio: { value: dpr } };
    const mat = new THREE.ShaderMaterial({
      vertexShader: RING_VERT,
      fragmentShader: RING_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);

    let inView = false;
    const vis = new IntersectionObserver((entries) => { inView = entries[0]?.isIntersecting ?? false; }, { threshold: 0.01 });
    vis.observe(container);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 240;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!inView || document.hidden) return;
      const t = clock.getElapsedTime();
      uniforms.uTime.value = t;
      // Gently morph Torus Ring <-> Twin Bio-Pods every ~9s!
      uniforms.uMorph.value = 0.5 - 0.5 * Math.cos(t * 0.65);
      pts.rotation.y = t * 0.28;
      pts.rotation.x = Math.sin(t * 0.4) * 0.25;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      vis.disconnect();
      ro.disconnect();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={ref} className="pointer-events-none mx-auto h-[220px] w-full max-w-[360px]" aria-hidden="true" />;
}