import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Leaf, Sparkles } from 'lucide-react';
import { createNoise2D } from 'simplex-noise';

interface SpinePoint {
  x: number;
  y: number;
}

interface KoiMark {
  seg: number;
  radiusRatio: number;
  offsetX: number;
  color: string;
}

interface KoiFish {
  x: number;
  y: number;
  angle: number;
  speed: number;
  baseSpeed: number;
  length: number;
  bodyColor: string;
  finColor: string;
  marks: KoiMark[];
  spine: SpinePoint[];
  phase: number;
  noiseSeed: number;
  targetPellet: number | null;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  strength: number;
}

interface FoodPellet {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

interface FloatingLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  size: number;
  color: string;
  kind: 'maple' | 'ginkgo';
}

interface Pebble {
  xRatio: number;
  yRatio: number;
  rx: number;
  ry: number;
  rot: number;
  color: string;
}

const KOI_PRESETS = [
  {
    body: '#FBF7F0',
    fin: 'rgba(251, 247, 240, 0.62)',
    marks: [
      { seg: 1, radiusRatio: 0.78, offsetX: 0, color: '#C85E3D' },
      { seg: 4, radiusRatio: 0.85, offsetX: 0.08, color: '#C85E3D' },
      { seg: 7, radiusRatio: 0.55, offsetX: -0.08, color: '#C85E3D' },
    ],
  },
  {
    body: '#E8B55B',
    fin: 'rgba(232, 181, 91, 0.55)',
    marks: [{ seg: 2, radiusRatio: 0.55, offsetX: 0, color: '#D48C38' }],
  },
  {
    body: '#F7F3EC',
    fin: 'rgba(247, 243, 236, 0.6)',
    marks: [
      { seg: 2, radiusRatio: 0.72, offsetX: -0.05, color: '#BF5839' },
      { seg: 3, radiusRatio: 0.38, offsetX: 0.25, color: '#332E29' },
      { seg: 5, radiusRatio: 0.7, offsetX: 0.05, color: '#BF5839' },
      { seg: 6, radiusRatio: 0.34, offsetX: -0.22, color: '#332E29' },
    ],
  },
  {
    body: '#D67B52',
    fin: 'rgba(232, 175, 138, 0.55)',
    marks: [
      { seg: 1, radiusRatio: 0.68, offsetX: 0, color: '#FBF7F0' },
      { seg: 5, radiusRatio: 0.58, offsetX: 0.05, color: '#FBF7F0' },
    ],
  },
  {
    body: '#8BA0A8',
    fin: 'rgba(222, 165, 128, 0.52)',
    marks: [
      { seg: 2, radiusRatio: 0.58, offsetX: 0, color: '#647C87' },
      { seg: 4, radiusRatio: 0.52, offsetX: 0, color: '#C98A63' },
    ],
  },
  {
    body: '#F4EFE5',
    fin: 'rgba(244, 239, 229, 0.58)',
    marks: [
      { seg: 2, radiusRatio: 0.42, offsetX: 0.12, color: '#302B27' },
      { seg: 5, radiusRatio: 0.38, offsetX: -0.15, color: '#302B27' },
    ],
  },
];

const PEBBLES: Pebble[] = [
  { xRatio: 0.12, yRatio: 0.22, rx: 32, ry: 22, rot: 0.4, color: 'rgba(130, 142, 136, 0.26)' },
  { xRatio: 0.16, yRatio: 0.27, rx: 18, ry: 13, rot: -0.3, color: 'rgba(155, 146, 132, 0.24)' },
  { xRatio: 0.84, yRatio: 0.78, rx: 38, ry: 24, rot: -0.25, color: 'rgba(122, 136, 130, 0.26)' },
  { xRatio: 0.79, yRatio: 0.72, rx: 19, ry: 14, rot: 0.6, color: 'rgba(148, 138, 124, 0.22)' },
  { xRatio: 0.48, yRatio: 0.85, rx: 28, ry: 17, rot: 0.12, color: 'rgba(128, 138, 132, 0.2)' },
  { xRatio: 0.72, yRatio: 0.19, rx: 26, ry: 16, rot: 0.5, color: 'rgba(136, 146, 138, 0.22)' },
  { xRatio: 0.31, yRatio: 0.74, rx: 22, ry: 15, rot: -0.45, color: 'rgba(142, 138, 126, 0.22)' },
  { xRatio: 0.58, yRatio: 0.42, rx: 20, ry: 13, rot: 0.2, color: 'rgba(134, 145, 140, 0.18)' },
];

const LEAF_COLORS = ['#C16A47', '#D0944D', '#B4563B', '#A88959'];

const SEGMENT_COUNT = 11;

function createFish(width: number, height: number, presetIdx: number): KoiFish {
  const preset = KOI_PRESETS[presetIdx % KOI_PRESETS.length];
  const length = 54 + (presetIdx % 3) * 14 + Math.random() * 8;
  const segDist = length / SEGMENT_COUNT;
  const x = width * (0.18 + Math.random() * 0.64);
  const y = height * (0.2 + Math.random() * 0.6);
  const angle = Math.random() * Math.PI * 2;
  const spine: SpinePoint[] = Array.from({ length: SEGMENT_COUNT }, (_, i) => ({
    x: x - Math.cos(angle) * segDist * i,
    y: y - Math.sin(angle) * segDist * i,
  }));

  return {
    x,
    y,
    angle,
    speed: 34 + Math.random() * 14,
    baseSpeed: 32 + Math.random() * 12,
    length,
    bodyColor: preset.body,
    finColor: preset.fin,
    marks: preset.marks,
    spine,
    phase: Math.random() * Math.PI * 2,
    noiseSeed: presetIdx * 37.13 + Math.random() * 100,
    targetPellet: null,
  };
}

function segmentWidth(t: number, maxWidth: number): number {
  // Natural koi teardrop silhouette: rounded snout -> broad shoulders -> tapering tail
  if (t < 0.18) {
    return maxWidth * Math.sin((t / 0.18) * (Math.PI / 2)) * 0.9;
  }
  return maxWidth * Math.pow(1 - (t - 0.18) / 0.88, 1.15);
}

function normalizeAngle(a: number): number {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function drawPondLeaf(ctx: CanvasRenderingContext2D, leaf: FloatingLeaf) {
  ctx.save();
  ctx.translate(leaf.x, leaf.y);
  ctx.rotate(leaf.angle);

  // Soft underwater leaf shadow
  ctx.save();
  ctx.translate(4, 7);
  ctx.fillStyle = 'rgba(42, 58, 56, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 0, leaf.size * 0.72, leaf.size * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = leaf.color;
  ctx.strokeStyle = 'rgba(85, 45, 25, 0.45)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  const s = leaf.size;
  if (leaf.kind === 'ginkgo') {
    ctx.moveTo(0, s * 0.6);
    ctx.quadraticCurveTo(-s * 0.1, s * 0.1, -s * 0.82, -s * 0.15);
    ctx.bezierCurveTo(-s * 0.68, -s * 0.72, -s * 0.15, -s * 0.78, -s * 0.05, -s * 0.5);
    ctx.lineTo(0, -s * 0.66);
    ctx.lineTo(s * 0.05, -s * 0.5);
    ctx.bezierCurveTo(s * 0.15, -s * 0.78, s * 0.68, -s * 0.72, s * 0.82, -s * 0.15);
    ctx.quadraticCurveTo(s * 0.1, s * 0.1, 0, s * 0.6);
  } else {
    ctx.moveTo(0, s * 0.72);
    ctx.lineTo(-s * 0.16, s * 0.2);
    ctx.lineTo(-s * 0.64, s * 0.28);
    ctx.lineTo(-s * 0.38, -s * 0.05);
    ctx.lineTo(-s * 0.82, -s * 0.22);
    ctx.lineTo(-s * 0.35, -s * 0.35);
    ctx.lineTo(-s * 0.22, -s * 0.7);
    ctx.lineTo(0, -s * 0.46);
    ctx.lineTo(s * 0.22, -s * 0.7);
    ctx.lineTo(s * 0.35, -s * 0.35);
    ctx.lineTo(s * 0.82, -s * 0.22);
    ctx.lineTo(s * 0.38, -s * 0.05);
    ctx.lineTo(s * 0.64, s * 0.28);
    ctx.lineTo(s * 0.16, s * 0.2);
    ctx.closePath();
  }
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, s * 0.82);
  ctx.lineTo(0, -s * 0.4);
  ctx.stroke();
  ctx.restore();
}

function drawKoi(ctx: CanvasRenderingContext2D, fish: KoiFish, shadowOnly: boolean) {
  const spine = fish.spine;
  const maxW = fish.length * 0.155;
  const leftPts: SpinePoint[] = [];
  const rightPts: SpinePoint[] = [];

  for (let i = 0; i < spine.length; i++) {
    const prev = spine[Math.max(0, i - 1)];
    const next = spine[Math.min(spine.length - 1, i + 1)];
    const dx = prev.x - next.x;
    const dy = prev.y - next.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const t = i / (spine.length - 1);
    const w = segmentWidth(t, maxW);
    leftPts.push({ x: spine[i].x + nx * w, y: spine[i].y + ny * w });
    rightPts.push({ x: spine[i].x - nx * w, y: spine[i].y - ny * w });
  }

  ctx.save();
  if (shadowOnly) {
    ctx.translate(9, 13);
    ctx.fillStyle = 'rgba(34, 52, 52, 0.13)';
  }

  // Flowing pectoral fins near shoulder (segment 2)
  const shoulder = spine[2];
  const head = spine[0];
  const heading = Math.atan2(head.y - shoulder.y, head.x - shoulder.x);
  const finFlutter = Math.sin(fish.phase * 1.1) * 0.16;

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(shoulder.x, shoulder.y);
    ctx.rotate(heading + side * (Math.PI * 0.62 + finFlutter));
    ctx.fillStyle = shadowOnly ? 'rgba(34, 52, 52, 0.08)' : fish.finColor;
    ctx.beginPath();
    ctx.ellipse(maxW * 1.15, 0, maxW * 1.2, maxW * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Flowing translucent tail fin (caudal fin)
  const tailBase = spine[spine.length - 2];
  const tailTip = spine[spine.length - 1];
  const tailAngle = Math.atan2(tailTip.y - tailBase.y, tailTip.x - tailBase.x);
  const tailWag = Math.sin(fish.phase * 1.35) * 0.24;

  ctx.save();
  ctx.translate(tailTip.x, tailTip.y);
  ctx.rotate(tailAngle + tailWag);
  ctx.fillStyle = shadowOnly ? 'rgba(34, 52, 52, 0.08)' : fish.finColor;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(maxW * 1.25, -maxW * 1.05, maxW * 2.05, -maxW * 0.62);
  ctx.quadraticCurveTo(maxW * 1.35, 0, maxW * 2.05, maxW * 0.62);
  ctx.quadraticCurveTo(maxW * 1.25, maxW * 1.05, 0, 0);
  ctx.fill();
  ctx.restore();

  // Main koi body contour
  ctx.beginPath();
  ctx.moveTo(head.x, head.y);
  for (let i = 0; i < leftPts.length; i++) {
    const p = leftPts[i];
    const next = leftPts[Math.min(leftPts.length - 1, i + 1)];
    ctx.quadraticCurveTo(p.x, p.y, (p.x + next.x) * 0.5, (p.y + next.y) * 0.5);
  }
  const end = spine[spine.length - 1];
  ctx.lineTo(end.x, end.y);
  for (let i = rightPts.length - 1; i >= 0; i--) {
    const p = rightPts[i];
    const next = rightPts[Math.max(0, i - 1)];
    ctx.quadraticCurveTo(p.x, p.y, (p.x + next.x) * 0.5, (p.y + next.y) * 0.5);
  }
  ctx.closePath();

  if (shadowOnly) {
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.fillStyle = fish.bodyColor;
  ctx.fill();

  // Clip organic koi markings strictly inside the fish silhouette
  ctx.save();
  ctx.clip();
  for (const mark of fish.marks) {
    const pt = spine[Math.min(spine.length - 1, mark.seg)];
    const prev = spine[Math.max(0, mark.seg - 1)];
    const next = spine[Math.min(spine.length - 1, mark.seg + 1)];
    const ang = Math.atan2(prev.y - next.y, prev.x - next.x);
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(ang);
    ctx.fillStyle = mark.color;
    ctx.beginPath();
    ctx.ellipse(0, mark.offsetX * maxW * 2, maxW * mark.radiusRatio * 1.15, maxW * mark.radiusRatio * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Soft dorsal highlight ridge for realistic underwater roundness
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = Math.max(1.2, maxW * 0.24);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(spine[1].x, spine[1].y);
  for (let i = 2; i < spine.length - 3; i++) {
    ctx.lineTo(spine[i].x, spine[i].y);
  }
  ctx.stroke();

  // Tiny calm eyes
  const eyeBase = spine[1];
  const eyeAng = Math.atan2(head.y - eyeBase.y, head.x - eyeBase.x);
  for (const side of [-1, 1]) {
    const ex = eyeBase.x + Math.cos(eyeAng + side * 1.25) * maxW * 0.62;
    const ey = eyeBase.y + Math.sin(eyeAng + side * 1.25) * maxW * 0.62;
    ctx.fillStyle = 'rgba(36, 31, 27, 0.72)';
    ctx.beginPath();
    ctx.arc(ex, ey, Math.max(1.2, maxW * 0.14), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function InteractiveKoiPondInner({ isDark = false }: { isDark?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDarkRef = useRef(isDark);
  const [rippleCount, setRippleCount] = useState(0);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  const actionsRef = useRef<{
    feed: () => void;
    dropLeaf: () => void;
  }>({ feed: () => {}, dropLeaf: () => {} });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const noise2D = createNoise2D();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = Math.max(300, container.clientWidth);
    let height = Math.max(260, container.clientHeight);

    const resize = () => {
      width = Math.max(300, container.clientWidth);
      height = Math.max(260, container.clientHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const fishCount = width < 640 ? 5 : 8;
    const fishes: KoiFish[] = Array.from({ length: fishCount }, (_, i) =>
      createFish(width, height, i)
    );
    const ripples: Ripple[] = [];
    const pellets: FoodPellet[] = [];
    const leaves: FloatingLeaf[] = Array.from({ length: width < 640 ? 3 : 5 }, (_, i) => ({
      x: width * (0.14 + Math.random() * 0.72),
      y: height * (0.15 + Math.random() * 0.7),
      vx: (Math.random() - 0.5) * 3,
      vy: (Math.random() - 0.5) * 3,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.14,
      size: 11 + Math.random() * 6,
      color: LEAF_COLORS[i % LEAF_COLORS.length],
      kind: i % 2 === 0 ? 'maple' : 'ginkgo',
    }));

    const addRipple = (x: number, y: number, strength = 1) => {
      ripples.push({
        x,
        y,
        radius: 4,
        maxRadius: 65 + strength * 58,
        alpha: 0.34 * Math.min(1.2, strength),
        strength,
      });
      if (ripples.length > 26) ripples.shift();
    };

    const scatterFood = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const r = Math.random() * 26;
        pellets.push({
          x: Math.max(24, Math.min(width - 24, cx + Math.cos(ang) * r)),
          y: Math.max(24, Math.min(height - 24, cy + Math.sin(ang) * r)),
          radius: 3.1,
          alpha: 0.95,
        });
      }
      if (pellets.length > 18) pellets.splice(0, pellets.length - 18);
    };

    actionsRef.current = {
      feed: () => {
        const cx = width * (0.28 + Math.random() * 0.44);
        const cy = height * (0.28 + Math.random() * 0.44);
        addRipple(cx, cy, 1.15);
        scatterFood(cx, cy, 4);
        setRippleCount((c) => c + 1);
      },
      dropLeaf: () => {
        const x = width * (0.15 + Math.random() * 0.7);
        const y = height * (0.18 + Math.random() * 0.64);
        addRipple(x, y, 0.9);
        leaves.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.25,
          size: 12 + Math.random() * 5,
          color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
          kind: Math.random() > 0.45 ? 'maple' : 'ginkgo',
        });
        if (leaves.length > 10) leaves.shift();
      },
    };

    let lastRippleTime = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const now = performance.now();
      if (now - lastRippleTime > 120) {
        lastRippleTime = now;
        addRipple(x, y, 0.52);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      addRipple(x, y, 1.25);
      addRipple(x, y, 0.78);
      scatterFood(x, y, 1);
      setRippleCount((c) => c + 1);
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReduced) renderScene(0.016);
    });
    resizeObserver.observe(container);

    let inViewport = true;
    let pageVisible = document.visibilityState === 'visible';
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderScene = (dt: number) => {
      elapsed += dt;
      const dark = isDarkRef.current;

      // 1. Water gradient — sunlit celadon by day, moonlit lantern pond by dusk
      const waterGrad = ctx.createRadialGradient(
        width * 0.35,
        height * 0.25,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.8
      );
      if (dark) {
        waterGrad.addColorStop(0, '#2C3D3C');
        waterGrad.addColorStop(0.55, '#202D2D');
        waterGrad.addColorStop(1, '#171F20');
      } else {
        waterGrad.addColorStop(0, '#DFE8E2');
        waterGrad.addColorStop(0.55, '#C4D2CB');
        waterGrad.addColorStop(1, '#A6B9B3');
      }
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Smooth river pebbles on pond bed
      for (const pebble of PEBBLES) {
        ctx.save();
        ctx.translate(pebble.xRatio * width, pebble.yRatio * height);
        ctx.rotate(pebble.rot);
        ctx.fillStyle = dark ? 'rgba(18, 22, 22, 0.42)' : pebble.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, pebble.rx, pebble.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Soft dappled sunlit caustics (warm lantern reflections in dusk mode)
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const cx = width * (0.2 + i * 0.22) + Math.sin(elapsed * 0.32 + i * 1.9) * 32;
        const cy = height * (0.32 + (i % 2) * 0.36) + Math.cos(elapsed * 0.27 + i * 1.4) * 24;
        const caustic = ctx.createRadialGradient(cx, cy, 4, cx, cy, 118);
        if (dark) {
          caustic.addColorStop(0, 'rgba(228, 174, 107, 0.14)');
          caustic.addColorStop(1, 'rgba(228, 174, 107, 0)');
        } else {
          caustic.addColorStop(0, 'rgba(255, 250, 238, 0.22)');
          caustic.addColorStop(1, 'rgba(255, 250, 238, 0)');
        }
        ctx.fillStyle = caustic;
        ctx.beginPath();
        ctx.arc(cx, cy, 118, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. Update fish kinematics (unless reduced motion)
      if (!prefersReduced) {
        for (let i = 0; i < fishes.length; i++) {
          const fish = fishes[i];
          let targetAngle = fish.angle + noise2D(fish.noiseSeed, elapsed * 0.22) * 0.032;
          let desiredSpeed = fish.baseSpeed;

          // Gently steer toward closest floating pellet
          if (pellets.length > 0) {
            let bestIdx = -1;
            let bestDist = 210;
            for (let pIdx = 0; pIdx < pellets.length; pIdx++) {
              const d = Math.hypot(pellets[pIdx].x - fish.x, pellets[pIdx].y - fish.y);
              if (d < bestDist) {
                bestDist = d;
                bestIdx = pIdx;
              }
            }
            if (bestIdx >= 0) {
              const pellet = pellets[bestIdx];
              targetAngle = Math.atan2(pellet.y - fish.y, pellet.x - fish.x);
              desiredSpeed = fish.baseSpeed * 1.65;
              if (bestDist < 12) {
                pellets.splice(bestIdx, 1);
                addRipple(pellet.x, pellet.y, 0.45);
              }
            }
          }

          // Calm schooling separation so fish don't stack on top of each other
          for (let j = 0; j < fishes.length; j++) {
            if (i === j) continue;
            const other = fishes[j];
            const dx = fish.x - other.x;
            const dy = fish.y - other.y;
            const d = Math.hypot(dx, dy);
            if (d < 46 && d > 0.1) {
              const away = Math.atan2(dy, dx);
              const diff = normalizeAngle(away - targetAngle);
              targetAngle += diff * 0.08;
            }
          }

          // Soft curved boundary avoidance
          const margin = 68;
          if (fish.x < margin) targetAngle = normalizeAngle(targetAngle + normalizeAngle(0 - targetAngle) * 0.12);
          if (fish.x > width - margin) targetAngle = normalizeAngle(targetAngle + normalizeAngle(Math.PI - targetAngle) * 0.12);
          if (fish.y < margin) targetAngle = normalizeAngle(targetAngle + normalizeAngle(Math.PI / 2 - targetAngle) * 0.12);
          if (fish.y > height - margin) targetAngle = normalizeAngle(targetAngle + normalizeAngle(-Math.PI / 2 - targetAngle) * 0.12);

          const turnRate = 1 - Math.exp(-2.8 * dt);
          fish.angle = normalizeAngle(fish.angle + normalizeAngle(targetAngle - fish.angle) * turnRate);
          fish.speed += (desiredSpeed - fish.speed) * (1 - Math.exp(-3.0 * dt));

          fish.x += Math.cos(fish.angle) * fish.speed * dt;
          fish.y += Math.sin(fish.angle) * fish.speed * dt;
          fish.phase += dt * (4.2 + fish.speed * 0.05);

          // Update articulated spine chain with natural sinusoidal swimming sway
          const segDist = fish.length / SEGMENT_COUNT;
          fish.spine[0].x = fish.x;
          fish.spine[0].y = fish.y;
          for (let s = 1; s < SEGMENT_COUNT; s++) {
            const prev = fish.spine[s - 1];
            const cur = fish.spine[s];
            let ang = Math.atan2(cur.y - prev.y, cur.x - prev.x);
            const sway = Math.sin(fish.phase - s * 0.58) * (0.012 + s * 0.004);
            ang += sway;
            cur.x = prev.x + Math.cos(ang) * segDist;
            cur.y = prev.y + Math.sin(ang) * segDist;
          }
        }
      }

      // 5. Render soft underwater shadows first, then articulated koi
      for (const fish of fishes) drawKoi(ctx, fish, true);
      for (const fish of fishes) drawKoi(ctx, fish, false);

      // 6. Floating food pellets
      for (const pellet of pellets) {
        ctx.fillStyle = `rgba(196, 138, 66, ${pellet.alpha})`;
        ctx.beginPath();
        ctx.arc(pellet.x, pellet.y, pellet.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Expanding concentric water ripples (also gently push floating leaves)
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (52 + r.strength * 28) * dt;
        r.alpha *= Math.exp(-1.55 * dt);

        if (!prefersReduced) {
          for (const leaf of leaves) {
            const dx = leaf.x - r.x;
            const dy = leaf.y - r.y;
            const dist = Math.hypot(dx, dy) || 1;
            if (Math.abs(dist - r.radius) < 16) {
              leaf.vx += (dx / dist) * 18 * r.strength * dt;
              leaf.vy += (dy / dist) * 18 * r.strength * dt;
              leaf.spin += (Math.random() - 0.5) * 0.04;
            }
          }
        }

        ctx.strokeStyle = dark
          ? `rgba(235, 198, 148, ${r.alpha * 1.15})`
          : `rgba(255, 252, 245, ${r.alpha})`;
        ctx.lineWidth = Math.max(0.8, 1.8 * (1 - r.radius / r.maxRadius));
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (r.radius >= r.maxRadius || r.alpha < 0.01) {
          ripples.splice(i, 1);
        }
      }

      // 8. Floating autumn leaves resting on top of the water surface
      for (const leaf of leaves) {
        if (!prefersReduced) {
          const driftX = noise2D(leaf.size, elapsed * 0.14) * 5;
          const driftY = noise2D(leaf.size + 40, elapsed * 0.14) * 5;
          leaf.vx *= Math.exp(-1.6 * dt);
          leaf.vy *= Math.exp(-1.6 * dt);
          leaf.spin *= Math.exp(-0.9 * dt);
          leaf.x += (leaf.vx + driftX) * dt;
          leaf.y += (leaf.vy + driftY) * dt;
          leaf.angle += leaf.spin * dt;

          // Keep leaves comfortably inside pond walls
          if (leaf.x < 22) { leaf.x = 22; leaf.vx = Math.abs(leaf.vx) * 0.6; }
          if (leaf.x > width - 22) { leaf.x = width - 22; leaf.vx = -Math.abs(leaf.vx) * 0.6; }
          if (leaf.y < 22) { leaf.y = 22; leaf.vy = Math.abs(leaf.vy) * 0.6; }
          if (leaf.y > height - 22) { leaf.y = height - 22; leaf.vy = -Math.abs(leaf.vy) * 0.6; }
        }
        drawPondLeaf(ctx, leaf);
      }

      // 9. Soft water surface specular sheen across top edge
      const sheen = ctx.createLinearGradient(0, 0, 0, height);
      if (dark) {
        sheen.addColorStop(0, 'rgba(228, 174, 107, 0.08)');
        sheen.addColorStop(0.32, 'rgba(0, 0, 0, 0)');
        sheen.addColorStop(1, 'rgba(12, 16, 17, 0.28)');
      } else {
        sheen.addColorStop(0, 'rgba(255, 252, 246, 0.2)');
        sheen.addColorStop(0.28, 'rgba(255, 252, 246, 0)');
        sheen.addColorStop(1, 'rgba(72, 96, 94, 0.12)');
      }
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, width, height);
    };

    const startLoop = () => {
      if (rafId || prefersReduced || !inViewport || !pageVisible) return;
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
      renderScene(dt);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewport = Boolean(entries[0]?.isIntersecting);
        if (inViewport) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      pageVisible = document.visibilityState === 'visible';
      if (pageVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    renderScene(0.016);
    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const handleFeed = useCallback(() => actionsRef.current.feed(), []);
  const handleDropLeaf = useCallback(() => actionsRef.current.dropLeaf(), []);

  return (
    <div className="surface-calm rounded-[30px] border p-4 sm:p-5 backdrop-blur-md">
      <div
        ref={containerRef}
        className="relative w-full h-[240px] sm:h-[320px] lg:h-[370px] rounded-[20px] sm:rounded-[22px] overflow-hidden border border-[var(--border)] shadow-[inset_0_2px_22px_rgba(18,22,22,0.22)]"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Interactive serene koi pond with swimming fish, ripples, and floating autumn leaves. Click or move over the water to create ripples and feed the koi."
          className="w-full h-full block cursor-pointer touch-none"
        />
      </div>

      <div className="mt-4 px-1 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--muted)]">
          Move or tap the water to ripple · Koi swim toward clicks
          {rippleCount > 0 && (
            <span className="font-mono text-[var(--sage)] ml-2">· {rippleCount} ripples</span>
          )}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDropLeaf}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-[var(--sand)] hover:bg-[var(--sand-hover)] text-xs font-medium text-[var(--ink)] transition-colors cursor-pointer"
          >
            <Leaf className="w-3.5 h-3.5 text-[var(--clay)]" aria-hidden="true" /> Drop leaf
          </button>
          <button
            type="button"
            onClick={handleFeed}
            className="btn-primary inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Feed koi
          </button>
        </div>
      </div>
    </div>
  );
}

export const InteractiveKoiPond = memo(InteractiveKoiPondInner);
export default InteractiveKoiPond;
