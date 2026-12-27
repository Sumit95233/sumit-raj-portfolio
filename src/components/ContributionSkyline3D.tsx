import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import rawData from '../data/contributions.json';

interface ContributionDay {
  date: string;
  contributionCount: number;
  weekday: number;
}

interface ContributionWeek {
  firstDay: string;
  contributionDays: ContributionDay[];
}

export interface ContributionsPayload {
  syncedAt: string;
  totalContributions: number;
  totalCommits: number;
  totalReposCreated: number;
  followers: number;
  following: number;
  weeks: ContributionWeek[];
}

export const GITHUB_CONTRIBUTIONS = rawData as ContributionsPayload;

type CameraPreset = 'iso' | 'peak' | 'top';

function getTowerColor(count: number): number {
  if (count === 0) return 0x162238;
  if (count <= 5) return 0x0891b2;
  if (count <= 15) return 0x00f0ff;
  if (count <= 40) return 0x8b5cf6;
  if (count <= 85) return 0xff6b35;
  return 0xffd166;
}

export function ContributionSkyline3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const presetRef = useRef<{ yaw: number; pitch: number; dist: number; targetX: number; targetZ: number }>({
    yaw: -0.62,
    pitch: 0.56,
    dist: 24,
    targetX: 0,
    targetZ: 0,
  });
  const [activePreset, setActivePreset] = useState<CameraPreset>('iso');
  const [hovered, setHovered] = useState<{ date: string; count: number; x: number; y: number } | null>(null);
  const [fallback, setFallback] = useState(false);

  const flatDays = useMemo(() => {
    const out: (ContributionDay & { weekIdx: number })[] = [];
    GITHUB_CONTRIBUTIONS.weeks.forEach((w, weekIdx) => {
      w.contributionDays.forEach((d) => {
        out.push({ ...d, weekIdx });
      });
    });
    return out;
  }, []);

  const maxDay = useMemo(() => {
    let best = { date: '2026-12-26', contributionCount: 112, weekIdx: 51 };
    flatDays.forEach((d) => {
      if (d.contributionCount > best.contributionCount) {
        best = { date: d.date, contributionCount: d.contributionCount, weekIdx: d.weekIdx };
      }
    });
    return best;
  }, [flatDays]);

  const applyPreset = (p: CameraPreset) => {
    setActivePreset(p);
    const totalWeeks = GITHUB_CONTRIBUTIONS.weeks.length;
    const peakX = (maxDay.weekIdx - totalWeeks / 2) * 0.48;
    if (p === 'iso') {
      presetRef.current = { yaw: -0.62, pitch: 0.56, dist: 24, targetX: 0, targetZ: 0 };
    } else if (p === 'peak') {
      presetRef.current = { yaw: 0.58, pitch: 0.42, dist: 11.5, targetX: peakX, targetZ: 0.6 };
    } else {
      presetRef.current = { yaw: 0, pitch: 1.38, dist: 25.5, targetX: 0, targetZ: 0 };
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFallback(true);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 380;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040711, 0.018);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 120);

    // Lighting
    scene.add(new THREE.AmbientLight(0x334155, 1.3));
    const dir1 = new THREE.DirectionalLight(0x00f0ff, 2.0);
    dir1.position.set(14, 22, 12);
    scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0xff6b35, 1.8);
    dir2.position.set(-12, 14, -10);
    scene.add(dir2);
    const rim = new THREE.PointLight(0x8b5cf6, 18, 30);
    rim.position.set(10, 6, 4);
    scene.add(rim);

    // Obsidian base plate + subtle grid
    const totalWeeks = GITHUB_CONTRIBUTIONS.weeks.length;
    const step = 0.48;
    const plateW = totalWeeks * step + 1.4;
    const plateD = 7 * step + 1.4;

    const plateGeo = new THREE.BoxGeometry(plateW, 0.24, plateD);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x060b18,
      metalness: 0.72,
      roughness: 0.28,
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = -0.12;
    scene.add(plate);

    const plateEdgeGeo = new THREE.EdgesGeometry(plateGeo);
    const plateEdgeMat = new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.5 });
    const plateEdges = new THREE.LineSegments(plateEdgeGeo, plateEdgeMat);
    plateEdges.position.y = -0.12;
    scene.add(plateEdges);

    // Towers
    const towerGeo = new THREE.BoxGeometry(0.36, 1, 0.36);
    const towers: {
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      targetH: number;
      date: string;
      count: number;
      delay: number;
      baseEmissive: number;
    }[] = [];
    const pickables: THREE.Mesh[] = [];

    const maxCount = Math.max(maxDay.contributionCount, 1);

    flatDays.forEach((d) => {
      const count = d.contributionCount;
      const ratio = count > 0 ? Math.pow(count / maxCount, 0.62) : 0;
      const targetH = count === 0 ? 0.12 : 0.42 + ratio * 5.6;
      const color = getTowerColor(count);
      const baseEmissive = count === 0 ? 0 : count <= 10 ? 0.3 : count <= 40 ? 0.55 : 0.9;

      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: baseEmissive,
        metalness: count === 0 ? 0.35 : 0.5,
        roughness: count === 0 ? 0.65 : 0.22,
      });
      const mesh = new THREE.Mesh(towerGeo, mat);
      const x = (d.weekIdx - totalWeeks / 2 + 0.5) * step;
      const z = (d.weekday - 3) * step;
      mesh.position.set(x, 0.01, z);
      mesh.scale.set(1, 0.01, 1);
      mesh.userData = { date: d.date, count };
      scene.add(mesh);

      towers.push({
        mesh,
        mat,
        targetH,
        date: d.date,
        count,
        delay: d.weekIdx * 0.012,
        baseEmissive,
      });
      pickables.push(mesh);
    });

    // Camera orbit interaction
    const camState = { yaw: -0.62, pitch: 0.56, dist: 24, targetX: 0, targetZ: 0 };
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let hoveredMesh: THREE.Mesh | null = null;
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-10, -10);

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        presetRef.current.yaw -= dx * 0.007;
        presetRef.current.pitch = Math.max(0.22, Math.min(1.42, presetRef.current.pitch + dy * 0.006));
      }

      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object as THREE.Mesh;
        if (hoveredMesh !== hitMesh) {
          if (hoveredMesh) {
            const prev = towers.find((t) => t.mesh === hoveredMesh);
            if (prev) prev.mat.emissiveIntensity = prev.baseEmissive;
          }
          hoveredMesh = hitMesh;
          const curr = towers.find((t) => t.mesh === hoveredMesh);
          if (curr) curr.mat.emissiveIntensity = Math.max(curr.baseEmissive + 0.9, 1.1);
        }
        setHovered({
          date: hitMesh.userData.date as string,
          count: hitMesh.userData.count as number,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      } else {
        if (hoveredMesh) {
          const prev = towers.find((t) => t.mesh === hoveredMesh);
          if (prev) prev.mat.emissiveIntensity = prev.baseEmissive;
          hoveredMesh = null;
        }
        setHovered(null);
      }
    };

    const onUp = () => {
      isDragging = false;
    };

    const onLeave = () => {
      isDragging = false;
      setHovered(null);
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerleave', onLeave);

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    let rafId = 0;
    let paused = false;
    let inView = false;
    const visObs = new IntersectionObserver((entries) => { inView = entries[0]?.isIntersecting ?? false; }, { threshold: 0.01 });
    visObs.observe(container);
    const onVisibility = () => { paused = document.hidden; };
    document.addEventListener('visibilitychange', onVisibility);
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (paused || !inView) return;
      const t = clock.getElapsedTime();

      // Gentle ambient auto-sway when not dragging
      const sway = isDragging ? 0 : Math.sin(t * 0.25) * 0.14;
      const target = presetRef.current;
      camState.yaw += (target.yaw + sway - camState.yaw) * 0.06;
      camState.pitch += (target.pitch - camState.pitch) * 0.06;
      camState.dist += (target.dist - camState.dist) * 0.06;
      camState.targetX += (target.targetX - camState.targetX) * 0.06;
      camState.targetZ += (target.targetZ - camState.targetZ) * 0.06;

      camera.position.set(
        camState.targetX + Math.sin(camState.yaw) * Math.cos(camState.pitch) * camState.dist,
        Math.sin(camState.pitch) * camState.dist,
        camState.targetZ + Math.cos(camState.yaw) * Math.cos(camState.pitch) * camState.dist
      );
      camera.lookAt(camState.targetX, 1.0, camState.targetZ);

      towers.forEach((tw) => {
        const progress = Math.max(0, Math.min(1, (t - tw.delay) * 1.4));
        const eased = 1 - Math.pow(1 - progress, 3);
        const h = tw.targetH * eased;
        tw.mesh.scale.y = Math.max(0.01, h);
        tw.mesh.position.y = Math.max(0.005, h / 2);
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      resizeObs.disconnect();
      visObs.disconnect();

      plateGeo.dispose();
      plateMat.dispose();
      plateEdgeGeo.dispose();
      plateEdgeMat.dispose();
      towerGeo.dispose();
      towers.forEach((tw) => tw.mat.dispose());
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [flatDays, maxDay]);

  if (fallback) {
    return (
      <div className="glass-panel rounded-2xl p-5">
        <div className="mb-3 flex items-center justify-between text-xs font-mono-tech text-slate-400">
          <span>53-Week Contribution Matrix</span>
          <span>Peak: {maxDay.date} ({maxDay.contributionCount})</span>
        </div>
        <div className="overflow-x-auto pb-2">
          <div className="inline-flex gap-1">
            {GITHUB_CONTRIBUTIONS.weeks.map((w) => (
              <div key={w.firstDay} className="flex flex-col gap-1">
                {w.contributionDays.map((d) => {
                  const bg =
                    d.contributionCount === 0
                      ? 'bg-slate-900'
                      : d.contributionCount <= 10
                        ? 'bg-cyan-500/70'
                        : d.contributionCount <= 40
                          ? 'bg-violet-500/80'
                          : 'bg-orange-500';
                  return (
                    <div
                      key={d.date}
                      title={`${d.date}: ${d.contributionCount} contributions`}
                      className={`h-3 w-3 rounded-[2px] ${bg}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel-strong relative overflow-hidden rounded-3xl border-white/10">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-xs font-mono-tech text-slate-300">
          <span className="h-2 w-2 rounded-full bg-[#10B981] shadow-[0_0_10px_#10B981]" />
          <span>3D CONTRIBUTION SKYLINE</span>
          <span className="hidden text-slate-500 sm:inline">
            {'\u00b7'} Drag to orbit 360° {'\u00b7'} Hover towers
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {([
            ['iso', 'Isometric'],
            ['peak', 'Peak (112)'],
            ['top', 'Top-Down'],
          ] as [CameraPreset, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className={`rounded-full px-3 py-1 text-[11px] font-mono-tech transition-all cursor-pointer ${
                activePreset === key
                  ? 'border border-[#00F0FF]/55 bg-[#00F0FF]/15 text-[#00F0FF] shadow-[0_0_14px_rgba(0,240,255,0.2)]'
                  : 'border border-white/10 bg-white/5 text-slate-400 hover:border-white/25 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* WebGL canvas */}
      <div className="relative h-[320px] w-full sm:h-[390px]">
        <div ref={containerRef} className="h-full w-full" />

        {hovered && (
          <div
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-xl border border-[#00F0FF]/45 bg-[#050914]/95 px-3 py-2 text-xs shadow-[0_0_24px_rgba(0,240,255,0.25)] backdrop-blur-md"
            style={{
              left: Math.max(76, Math.min(hovered.x, 700)),
              top: Math.max(52, hovered.y - 12),
            }}
          >
            <div className="font-mono-tech text-[10px] text-slate-400">{hovered.date}</div>
            <div className="font-display text-sm font-bold text-[#ECF2FF]">
              {hovered.count}{' '}
              <span className="font-normal text-[#00F0FF]">
                {hovered.count === 1 ? 'contribution' : 'contributions'}
              </span>
            </div>
          </div>
        )}

        {/* Color legend */}
        <div className="pointer-events-none absolute bottom-3 left-4 flex items-center gap-2 rounded-full border border-white/10 bg-[#040711]/80 px-3 py-1 text-[10px] font-mono-tech text-slate-400 backdrop-blur-md">
          <span>Low</span>
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#0f172a] border border-white/10" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#0891b2]" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#00f0ff]" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#8b5cf6]" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#ff6b35]" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#ffd166]" />
          <span>Peak (112)</span>
        </div>

        <div className="pointer-events-none absolute bottom-3 right-4 hidden rounded-full border border-white/10 bg-[#040711]/80 px-3 py-1 text-[10px] font-mono-tech text-slate-400 backdrop-blur-md sm:block">
          Synced {GITHUB_CONTRIBUTIONS.syncedAt} UTC
        </div>
      </div>
    </div>
  );
}