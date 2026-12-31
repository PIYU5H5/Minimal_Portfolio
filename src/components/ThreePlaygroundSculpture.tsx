import { memo, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { SPRINGS } from '../lib/motion';

const SCULPTURE_MOODS = {
  clay: { label: 'Morning Clay', color: 0xdfb295, roughness: 0.62, metalness: 0.04, clearcoat: 0.2 },
  sage: { label: 'Sage Glass', color: 0x8fb39b, roughness: 0.16, metalness: 0.08, clearcoat: 0.95 },
  gold: { label: 'Sunlit Gold', color: 0xe6c37a, roughness: 0.28, metalness: 0.48, clearcoat: 0.7 },
} as const;

type MoodKey = keyof typeof SCULPTURE_MOODS;
type MoodConfig = (typeof SCULPTURE_MOODS)[MoodKey];

function ThreePlaygroundSculptureInner() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mood, setMood] = useState<MoodKey>('clay');
  const targetMoodRef = useRef<MoodConfig>(SCULPTURE_MOODS.clay);

  useEffect(() => {
    targetMoodRef.current = SCULPTURE_MOODS[mood];
  }, [mood]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0, 4.6);

    scene.add(new THREE.AmbientLight(0xfff9f0, 1.3));
    const keyLight = new THREE.DirectionalLight(0xffead0, 1.7);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc7ded0, 0.92);
    rimLight.position.set(-4, -3, 3);
    scene.add(rimLight);

    const geo = new THREE.TorusKnotGeometry(0.92, 0.32, 144, 28);
    const initial = SCULPTURE_MOODS.clay;
    const mat = new THREE.MeshPhysicalMaterial({
      color: initial.color,
      roughness: initial.roughness,
      metalness: initial.metalness,
      clearcoat: initial.clearcoat,
      clearcoatRoughness: 0.2,
    });
    const targetColor = new THREE.Color(initial.color);

    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0.22;
    let velY = 0.42;
    let targetScale = 1;
    let currentScale = 1;
    let inViewport = true;
    let pageVisible = document.visibilityState === 'visible';
    let rafId = 0;
    let lastTime = performance.now();

    const el = renderer.domElement;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      targetScale = 0.92;
      el.setPointerCapture?.(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.48;
      velX = dy * 0.48;
      mesh.rotation.y += dx * 0.011;
      mesh.rotation.x += dy * 0.011;
    };

    const onUp = (e: PointerEvent) => {
      dragging = false;
      targetScale = 1;
      if (el.hasPointerCapture?.(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    const startLoop = () => {
      if (rafId || !inViewport || !pageVisible) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    };

    const stopLoop = () => {
      if (!rafId) return;
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const animate = (now: number) => {
      if (!inViewport || !pageVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Smooth damped material morph between Morning Clay / Sage Glass / Sunlit Gold
      const goal = targetMoodRef.current;
      targetColor.setHex(goal.color);
      const matLerp = 1 - Math.exp(-7 * dt);
      mat.color.lerp(targetColor, matLerp);
      mat.roughness += (goal.roughness - mat.roughness) * matLerp;
      mat.metalness += (goal.metalness - mat.metalness) * matLerp;
      mat.clearcoat += (goal.clearcoat - mat.clearcoat) * matLerp;

      if (!dragging && !prefersReduced) {
        const decay = 1 - Math.exp(-3.5 * dt);
        mesh.rotation.y += velY * dt;
        mesh.rotation.x += velX * dt;
        velY += (0.42 - velY) * decay;
        velX += (0.18 - velX) * decay;
      }

      const scaleLerp = 1 - Math.exp(-12 * dt);
      currentScale += (targetScale - currentScale) * scaleLerp;
      mesh.scale.setScalar(currentScale);

      renderer.render(scene, camera);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewport = Boolean(entries[0]?.isIntersecting);
        if (inViewport) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      pageVisible = document.visibilityState === 'visible';
      if (pageVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (el.parentNode === container) container.removeChild(el);
    };
  }, []);

  return (
    <div className="surface-calm rounded-[28px] border p-5 sm:p-6 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
          3D Tactile Object
        </span>
        <span className="text-[11px] text-[var(--muted)]">Click &amp; drag to spin</span>
      </div>

      <div
        ref={mountRef}
        role="img"
        aria-label={`Interactive 3D torus knot sculpture styled in ${SCULPTURE_MOODS[mood].label}`}
        className="w-full h-60 sm:h-64 rounded-2xl bg-[var(--bg)] border border-[var(--border)] cursor-grab active:cursor-grabbing overflow-hidden touch-none"
      />

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {(Object.entries(SCULPTURE_MOODS) as [MoodKey, (typeof SCULPTURE_MOODS)[MoodKey]][]).map(
          ([key, item]) => {
            const active = mood === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMood(key)}
                aria-pressed={active}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--btn-ink)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)] bg-[var(--sand)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sculptureMoodPill"
                    transition={SPRINGS.snappy}
                    className="absolute inset-0 rounded-full bg-[var(--btn-bg)] z-0"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          }
        )}
      </div>
    </div>
  );
}

export const ThreePlaygroundSculpture = memo(ThreePlaygroundSculptureInner);
export default ThreePlaygroundSculpture;
