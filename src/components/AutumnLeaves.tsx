import { memo, useEffect, useRef } from 'react';
import { createNoise2D } from 'simplex-noise';

type LeafKind = 'maple' | 'ginkgo' | 'birch';

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  tiltPhase: number;
  tiltSpeed: number;
  depth: number; // 0.35 (distant) -> 1 (foreground)
  opacity: number;
  color: string;
  veinColor: string;
  kind: LeafKind;
  noiseOffset: number;
}

const LEAF_PALETTE: { color: string; vein: string }[] = [
  { color: '#C16A47', vein: '#94472B' }, // warm terracotta maple
  { color: '#D0944D', vein: '#A16B2D' }, // golden ginkgo
  { color: '#B4563B', vein: '#853823' }, // muted rust
  { color: '#A88959', vein: '#7D633A' }, // cedar ochre
  { color: '#C97F52', vein: '#9A5934' }, // soft persimmon
  { color: '#8F6F4E', vein: '#664B30' }, // warm bark sienna
];

const LEAF_KINDS: LeafKind[] = ['maple', 'ginkgo', 'birch'];

function drawLeafShape(ctx: CanvasRenderingContext2D, kind: LeafKind, size: number) {
  ctx.beginPath();
  if (kind === 'ginkgo') {
    // Graceful fan-shaped ginkgo leaf
    ctx.moveTo(0, size * 0.65);
    ctx.quadraticCurveTo(-size * 0.12, size * 0.15, -size * 0.88, -size * 0.12);
    ctx.bezierCurveTo(-size * 0.75, -size * 0.78, -size * 0.18, -size * 0.85, -size * 0.05, -size * 0.56);
    ctx.lineTo(0, -size * 0.72);
    ctx.lineTo(size * 0.05, -size * 0.56);
    ctx.bezierCurveTo(size * 0.18, -size * 0.85, size * 0.75, -size * 0.78, size * 0.88, -size * 0.12);
    ctx.quadraticCurveTo(size * 0.12, size * 0.15, 0, size * 0.65);
  } else if (kind === 'maple') {
    // Soft stylized Kyoto Japanese maple
    ctx.moveTo(0, size * 0.75);
    ctx.lineTo(-size * 0.14, size * 0.25);
    ctx.lineTo(-size * 0.62, size * 0.32);
    ctx.lineTo(-size * 0.42, -size * 0.02);
    ctx.lineTo(-size * 0.88, -size * 0.18);
    ctx.lineTo(-size * 0.4, -size * 0.34);
    ctx.lineTo(-size * 0.26, -size * 0.72);
    ctx.lineTo(0, -size * 0.5);
    ctx.lineTo(size * 0.26, -size * 0.72);
    ctx.lineTo(size * 0.4, -size * 0.34);
    ctx.lineTo(size * 0.88, -size * 0.18);
    ctx.lineTo(size * 0.42, -size * 0.02);
    ctx.lineTo(size * 0.62, size * 0.32);
    ctx.lineTo(size * 0.14, size * 0.25);
    ctx.closePath();
  } else {
    // Gentle elongated birch/willow autumn leaf
    ctx.moveTo(0, size * 0.85);
    ctx.bezierCurveTo(-size * 0.68, size * 0.32, -size * 0.55, -size * 0.45, 0, -size * 0.88);
    ctx.bezierCurveTo(size * 0.55, -size * 0.45, size * 0.68, size * 0.32, 0, size * 0.85);
  }
  ctx.fill();

  // Delicate center vein & stem
  ctx.beginPath();
  ctx.moveTo(0, size * 0.92);
  ctx.lineTo(0, -size * 0.48);
  ctx.lineWidth = Math.max(0.6, size * 0.055);
  ctx.stroke();
}

function createLeaf(width: number, height: number, scatterY: boolean): LeafParticle {
  const depth = 0.38 + Math.random() * 0.62;
  const swatch = LEAF_PALETTE[Math.floor(Math.random() * LEAF_PALETTE.length)];
  const kind = LEAF_KINDS[Math.floor(Math.random() * LEAF_KINDS.length)];
  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -36 - Math.random() * 80,
    vx: 0,
    vy: (18 + Math.random() * 24) * depth,
    size: (7 + Math.random() * 7) * (0.65 + depth * 0.55),
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.9,
    tiltPhase: Math.random() * Math.PI * 2,
    tiltSpeed: 1.0 + Math.random() * 1.4,
    depth,
    opacity: 0.24 + depth * 0.34, // whisper-gentle so text always stays crisp
    color: swatch.color,
    veinColor: swatch.vein,
    kind,
    noiseOffset: Math.random() * 1000,
  };
}

function AutumnLeavesInner({
  enabled = true,
  isDark = false,
}: {
  enabled?: boolean;
  isDark?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const noise2D = createNoise2D();
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Keep count restrained for serene, uncluttered elegance
    const leafCount = width < 640 ? 10 : 17;
    const leaves: LeafParticle[] = Array.from({ length: leafCount }, () =>
      createLeaf(width, height, true)
    );

    let pointerX = -999;
    let pointerY = -999;
    let pointerVx = 0;
    let pointerVy = 0;
    let lastScrollY = window.scrollY;
    let scrollGust = 0;
    let pageVisible = document.visibilityState === 'visible';
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (pointerX > -500) {
        pointerVx = Math.max(-18, Math.min(18, (e.clientX - pointerX) * 0.45));
        pointerVy = Math.max(-18, Math.min(18, (e.clientY - pointerY) * 0.45));
      }
      pointerX = e.clientX;
      pointerY = e.clientY;
    };

    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollGust = Math.max(-40, Math.min(40, dy * 0.25));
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

    const animate = (now: number) => {
      if (!pageVisible) return;
      rafId = requestAnimationFrame(animate);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      scrollGust *= Math.exp(-3.5 * dt);
      pointerVx *= Math.exp(-6 * dt);
      pointerVy *= Math.exp(-6 * dt);

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < leaves.length; i++) {
        const leaf = leaves[i];
        // Organic simplex-noise wind turbulence
        const wind = noise2D(leaf.noiseOffset + elapsed * 0.18, leaf.y * 0.0025);
        const breezeX = (wind * 26 + 10) * leaf.depth;

        // Soft pointer breeze deflection
        const dx = leaf.x - pointerX;
        const dy = leaf.y - pointerY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 130 * 130 && distSq > 1) {
          const force = (1 - Math.sqrt(distSq) / 130) * 65 * leaf.depth;
          leaf.vx += (dx / Math.sqrt(distSq)) * force * dt + pointerVx * 0.08;
          leaf.vy += pointerVy * 0.04;
        }

        leaf.vx *= Math.exp(-2.8 * dt);
        leaf.x += (breezeX + leaf.vx) * dt;
        leaf.y += (leaf.vy + Math.sin(elapsed * 0.8 + leaf.noiseOffset) * 4 - scrollGust * leaf.depth * 0.28) * dt;
        leaf.rotation += (leaf.rotSpeed + wind * 0.35) * dt;
        leaf.tiltPhase += leaf.tiltSpeed * dt;

        // Recycle softly at edges
        if (leaf.y > height + 50) {
          Object.assign(leaf, createLeaf(width, height, false));
        } else if (leaf.x > width + 50) {
          leaf.x = -40;
        } else if (leaf.x < -50) {
          leaf.x = width + 40;
        }

        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rotation);
        // Gentle 3D leaf flutter scale
        const tumble = 0.38 + 0.62 * Math.abs(Math.cos(leaf.tiltPhase));
        ctx.scale(tumble, 1);
        ctx.globalAlpha = isDarkRef.current ? Math.min(0.66, leaf.opacity + 0.12) : leaf.opacity;
        ctx.fillStyle = leaf.color;
        ctx.strokeStyle = isDarkRef.current ? 'rgba(244, 198, 134, 0.42)' : leaf.veinColor;
        drawLeafShape(ctx, leaf.kind, leaf.size);
        ctx.restore();
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5]"
    />
  );
}

export const AutumnLeaves = memo(AutumnLeavesInner);
