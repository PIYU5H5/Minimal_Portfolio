import { memo, useEffect, useRef } from 'react';
import * as THREE from 'three';

function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.38, 'rgba(255, 255, 255, 0.45)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function ThreeSilkBackdropInner({ isDark = false }: { isDark?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.1, 9.2);

    // 1. Delicate Zen raked-sand / topographic horizon contour ribbons
    const ribbonCount = 13;
    const pointsPerRibbon = 76;
    const ribbonSpanX = 18;

    interface RibbonEntry {
      line: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;
      positions: Float32Array;
      yBase: number;
      zBase: number;
      phase: number;
      amp: number;
    }

    const ribbons: RibbonEntry[] = [];
    const ribbonGroup = new THREE.Group();
    ribbonGroup.rotation.x = -0.18;
    ribbonGroup.rotation.z = -0.04;
    ribbonGroup.position.y = -0.35;
    scene.add(ribbonGroup);

    for (let r = 0; r < ribbonCount; r++) {
      const t = r / (ribbonCount - 1);
      const yBase = (t - 0.5) * 6.2;
      const zBase = -1.6 + Math.sin(t * Math.PI) * 1.1;
      const positions = new Float32Array(pointsPerRibbon * 3);

      for (let i = 0; i < pointsPerRibbon; i++) {
        const u = i / (pointsPerRibbon - 1);
        positions[i * 3] = (u - 0.5) * ribbonSpanX;
        positions[i * 3 + 1] = yBase;
        positions[i * 3 + 2] = zBase;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const edgeFade = Math.sin(t * Math.PI);
      const mat = new THREE.LineBasicMaterial({
        color: r % 4 === 0 ? 0xc16a47 : 0x8a7e6e,
        transparent: true,
        opacity: 0.055 + edgeFade * 0.075,
        depthWrite: false,
      });

      const line = new THREE.Line(geo, mat);
      ribbonGroup.add(line);
      ribbons.push({
        line,
        positions,
        yBase,
        zBase,
        phase: r * 0.52,
        amp: 0.28 + edgeFade * 0.22,
      });
    }

    // 2. Subtle floating sunlit pollen (day) / warm lantern fireflies (dusk)
    const moteCount = 42;
    const motePositions = new Float32Array(moteCount * 3);
    const moteSeeds = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 15;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 8.5;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 3.5;

      moteSeeds[i * 3] = Math.random() * Math.PI * 2;
      moteSeeds[i * 3 + 1] = 0.22 + Math.random() * 0.35; // gentle drift speed
      moteSeeds[i * 3 + 2] = 0.08 + Math.random() * 0.14; // soft vertical bob
    }

    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const glowTexture = createSoftGlowTexture();
    const moteMat = new THREE.PointsMaterial({
      color: 0xd0944d,
      size: 0.22,
      map: glowTexture,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Pre-allocated colors for zero per-frame GC allocations
    const dayLineNeutral = new THREE.Color(0x8a7e6e);
    const dayLineAccent = new THREE.Color(0xc16a47);
    const duskLineNeutral = new THREE.Color(0x7c7063);
    const duskLineAccent = new THREE.Color(0xe4ae6b);
    const dayMoteColor = new THREE.Color(0xc98b49);
    const duskMoteColor = new THREE.Color(0xf0bc74);

    let mouseX = 0;
    let mouseY = 0;
    let scrollDepth = Math.min(1, window.scrollY / 1100);
    let pageVisible = document.visibilityState === 'visible';
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onScroll = () => {
      scrollDepth = Math.min(1, window.scrollY / 1100);
    };

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReduced) renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    const renderFrame = (dt: number) => {
      elapsed += dt;
      const t = elapsed;
      const dark = isDarkRef.current;
      const themeLerp = 1 - Math.exp(-3.5 * dt);

      // Update sweeping Zen contour ribbons
      for (let r = 0; r < ribbons.length; r++) {
        const entry = ribbons[r];
        const attr = entry.line.geometry.attributes.position as THREE.BufferAttribute;
        const arr = entry.positions;
        const isAccent = r % 4 === 0;

        entry.line.material.color.lerp(
          dark ? (isAccent ? duskLineAccent : duskLineNeutral) : isAccent ? dayLineAccent : dayLineNeutral,
          themeLerp
        );

        const edgeFade = Math.sin((r / (ribbonCount - 1)) * Math.PI);
        const targetOpacity = dark
          ? (isAccent ? 0.17 : 0.08) + edgeFade * 0.05
          : (isAccent ? 0.12 : 0.05) + edgeFade * 0.05;
        entry.line.material.opacity += (targetOpacity - entry.line.material.opacity) * themeLerp;

        for (let i = 0; i < pointsPerRibbon; i++) {
          const x = arr[i * 3];
          const wave1 = Math.sin(x * 0.34 + t * 0.32 + entry.phase) * entry.amp;
          const wave2 = Math.cos(x * 0.18 - t * 0.21 + entry.phase * 0.7) * (entry.amp * 0.55);
          // Subtle soft ripple dip near pointer x
          const pointerDist = x - mouseX * 6.5;
          const ripple = Math.exp(-(pointerDist * pointerDist) / 9) * -mouseY * 0.28;
          arr[i * 3 + 1] = entry.yBase + wave1 + wave2 + ripple;
          arr[i * 3 + 2] = entry.zBase + Math.sin(x * 0.25 + t * 0.26 + entry.phase) * 0.24;
        }
        attr.needsUpdate = true;
      }

      // Gently drifting ambient motes / dusk fireflies
      const moteAttr = moteGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        const seed = moteSeeds[i * 3];
        const speed = moteSeeds[i * 3 + 1];
        const bob = moteSeeds[i * 3 + 2];
        motePositions[i * 3] += Math.sin(t * 0.28 + seed) * speed * dt * 0.65;
        motePositions[i * 3 + 1] += Math.cos(t * 0.24 + seed * 1.3) * bob * dt + speed * dt * 0.18;
        if (motePositions[i * 3 + 1] > 4.4) motePositions[i * 3 + 1] = -4.4;
        if (motePositions[i * 3] > 7.8) motePositions[i * 3] = -7.8;
        if (motePositions[i * 3] < -7.8) motePositions[i * 3] = 7.8;
      }
      moteAttr.needsUpdate = true;

      moteMat.color.lerp(dark ? duskMoteColor : dayMoteColor, themeLerp);
      const targetMoteOpacity = dark ? 0.58 : 0.26;
      moteMat.opacity += (targetMoteOpacity - moteMat.opacity) * themeLerp;
      moteMat.size += ((dark ? 0.26 : 0.2) - moteMat.size) * themeLerp;

      // Calm parallax camera drift
      const camLerp = 1 - Math.exp(-2.8 * dt);
      camera.position.x += (mouseX * 0.35 - camera.position.x) * camLerp;
      camera.position.y += (-mouseY * 0.22 + 0.1 - scrollDepth * 0.6 - camera.position.y) * camLerp;
      camera.lookAt(0, -scrollDepth * 0.3, 0);

      renderer.render(scene, camera);
    };

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      ribbons.forEach((entry) => {
        entry.line.geometry.dispose();
        entry.line.material.dispose();
      });
      moteGeo.dispose();
      moteMat.dispose();
      glowTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };

    if (prefersReduced) {
      renderFrame(0.016);
      return cleanup;
    }

    const animate = (now: number) => {
      if (!pageVisible) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      renderFrame(dt);
    };

    const onVisibilityChange = () => {
      pageVisible = document.visibilityState === 'visible';
      if (pageVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      cleanup();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-95"
    />
  );
}

export const ThreeSilkBackdrop = memo(ThreeSilkBackdropInner);
export default ThreeSilkBackdrop;
