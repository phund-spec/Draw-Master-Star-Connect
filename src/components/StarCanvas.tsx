import React, { useEffect, useRef } from 'react';
import { ConstellationLevel, edgeKey } from '../data/levels';

export interface StarBurstEvent {
  id: number;
  starIndex: number;
  label: string;
  isNewStar: boolean;
}

interface StarCanvasProps {
  level: ConstellationLevel;
  path: number[];
  hintEdge: { fromStar: number; toStar: number } | null;
  pulseStarIndex: number | null;
  lastEvent: StarBurstEvent | null;
  interactive: boolean;
  isCompleted: boolean;
  isTitleDemo?: boolean;
  onStartPath: (starIndex: number) => void;
  onConnectStar: (starIndex: number) => void;
  onUndoStep: () => void;
  onReleaseIncomplete: () => void;
}

interface BgStar {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  speed: number;
  phase: number;
  tint: string;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface ShockRing {
  x: number;
  y: number;
  age: number;
  duration: number;
  maxRadius: number;
  color: string;
}

interface FloatingNote {
  x: number;
  y: number;
  text: string;
  age: number;
  duration: number;
}

const PARTICLE_POOL_SIZE = 140;

export const StarCanvas: React.FC<StarCanvasProps> = ({
  level,
  path,
  hintEdge,
  pulseStarIndex,
  lastEvent,
  interactive,
  isCompleted,
  isTitleDemo = false,
  onStartPath,
  onConnectStar,
  onUndoStep,
  onReleaseIncomplete,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync latest props to refs so the 60fps loop never restarts on state updates
  const propsRef = useRef({
    level,
    path,
    hintEdge,
    pulseStarIndex,
    interactive,
    isCompleted,
    isTitleDemo,
    onStartPath,
    onConnectStar,
    onUndoStep,
    onReleaseIncomplete,
  });
  propsRef.current = {
    level,
    path,
    hintEdge,
    pulseStarIndex,
    interactive,
    isCompleted,
    isTitleDemo,
    onStartPath,
    onConnectStar,
    onUndoStep,
    onReleaseIncomplete,
  };

  const dragRef = useRef<{
    isDragging: boolean;
    pointerX: number;
    pointerY: number;
    hoveredStar: number | null;
    lastTransitionAt: number;
    completedInStroke: boolean;
    strokePath: number[];
  }>({
    isDragging: false,
    pointerX: 0,
    pointerY: 0,
    hoveredStar: null,
    lastTransitionAt: 0,
    completedInStroke: false,
    strokePath: [],
  });

  const fxRef = useRef<{
    bgStars: BgStar[];
    particles: Particle[];
    rings: ShockRing[];
    notes: FloatingNote[];
    starGlowScale: Map<number, number>;
    lastProcessedEventId: number;
    lastPulseStar: number | null;
  }>({
    bgStars: Array.from({ length: 130 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 0.7 + Math.random() * 1.8,
      baseAlpha: 0.18 + Math.random() * 0.55,
      speed: 0.7 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.82 ? '#FDE68A' : Math.random() > 0.5 ? '#E0E7FF' : '#FFFFFF',
    })),
    particles: Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: '#FFE853',
    })),
    rings: [],
    notes: [],
    starGlowScale: new Map(),
    lastProcessedEventId: -1,
    lastPulseStar: null,
  });

  const layoutRef = useRef<{
    width: number;
    height: number;
    boardX: number;
    boardY: number;
    boardSize: number;
    hitRadius: number;
  }>({
    width: 800,
    height: 600,
    boardX: 100,
    boardY: 100,
    boardSize: 400,
    hitRadius: 36,
  });

  const spawnBurstAtStar = (starIndex: number, label: string, isNewStar: boolean) => {
    const { level: curLevel } = propsRef.current;
    const star = curLevel.stars[starIndex];
    if (!star) return;
    const { boardX, boardY, boardSize } = layoutRef.current;
    const sx = boardX + star.x * boardSize;
    const sy = boardY + star.y * boardSize;

    const fx = fxRef.current;
    fx.starGlowScale.set(starIndex, isNewStar ? 1.55 : 1.28);

    fx.rings.push({
      x: sx,
      y: sy,
      age: 0,
      duration: isNewStar ? 0.58 : 0.4,
      maxRadius: isNewStar ? 56 : 36,
      color: isNewStar ? '#FFE853' : '#C4B5FD',
    });

    if (label) {
      fx.notes.push({
        x: sx,
        y: sy - 22,
        text: label,
        age: 0,
        duration: 1.05,
      });
    }

    const count = isNewStar ? 16 : 8;
    let spawned = 0;
    for (let i = 0; i < fx.particles.length && spawned < count; i++) {
      const p = fx.particles[i];
      if (!p.active) {
        const angle = (Math.PI * 2 * spawned) / count + (Math.random() - 0.5) * 0.45;
        const speed = (isNewStar ? 75 : 48) + Math.random() * 95;
        p.active = true;
        p.x = sx;
        p.y = sy;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        p.life = 0;
        p.maxLife = 0.42 + Math.random() * 0.35;
        p.size = (isNewStar ? 2.2 : 1.6) + Math.random() * 2.2;
        p.color = Math.random() > 0.3 ? '#FFE853' : '#FFFBEB';
        spawned++;
      }
    }
  };

  // Trigger particle/note burst whenever lastEvent updates
  useEffect(() => {
    if (!lastEvent) return;
    if (lastEvent.id === fxRef.current.lastProcessedEventId) return;
    fxRef.current.lastProcessedEventId = lastEvent.id;
    spawnBurstAtStar(lastEvent.starIndex, lastEvent.label, lastEvent.isNewStar);
  }, [lastEvent]);

  // Trigger pulse effect during melody replay
  useEffect(() => {
    if (pulseStarIndex === null) {
      fxRef.current.lastPulseStar = null;
      return;
    }
    if (pulseStarIndex !== fxRef.current.lastPulseStar) {
      fxRef.current.lastPulseStar = pulseStarIndex;
      spawnBurstAtStar(pulseStarIndex, '', true);
    }
  }, [pulseStarIndex]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const width = rect.width;
      const height = rect.height;

      // Reserve safe vertical margins for unobtrusive top/bottom HUD (~130px top, ~110px bottom)
      const topSafe = Math.min(130, height * 0.16);
      const bottomSafe = Math.min(120, height * 0.16);
      const availW = Math.max(220, width - 48);
      const availH = Math.max(220, height - topSafe - bottomSafe);
      const boardSize = Math.min(availW, availH, 540);

      const boardX = (width - boardSize) / 2;
      const boardY = topSafe + (availH - boardSize) / 2;

      layoutRef.current = {
        width,
        height,
        boardX,
        boardY,
        boardSize,
        hitRadius: Math.max(30, Math.min(44, boardSize * 0.088)),
      };
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    const handleWindowBlur = () => {
      if (dragRef.current.isDragging && !dragRef.current.completedInStroke && !propsRef.current.isCompleted) {
        dragRef.current.isDragging = false;
        dragRef.current.hoveredStar = null;
        if (propsRef.current.path.length > 0) {
          propsRef.current.onReleaseIncomplete();
        }
      } else {
        dragRef.current.isDragging = false;
        dragRef.current.hoveredStar = null;
      }
    };
    window.addEventListener('blur', handleWindowBlur);

    let rafId = 0;
    let prevTime = performance.now();

    const drawFourPointStar = (
      c: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      outerR: number,
      innerR: number,
      rotation = 0
    ) => {
      c.save();
      c.translate(cx, cy);
      c.rotate(rotation);
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.restore();
    };

    const renderFrame = (now: number) => {
      const rawDt = (now - prevTime) / 1000;
      prevTime = now;
      const dt = Math.min(rawDt, 0.05);
      const timeSec = now / 1000;

      const {
        level: curLevel,
        path: curPath,
        hintEdge: curHint,
        pulseStarIndex: curPulse,
        isTitleDemo: demoMode,
      } = propsRef.current;

      const { width, height, boardX, boardY, boardSize } = layoutRef.current;
      const fx = fxRef.current;

      // 1. Deep space backdrop
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.46,
        boardSize * 0.08,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      bgGrad.addColorStop(0, '#161646');
      bgGrad.addColorStop(0.48, '#0B0D29');
      bgGrad.addColorStop(1, '#050612');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric nebula wash behind constellation
      const nebulaGrad = ctx.createRadialGradient(
        boardX + boardSize * 0.5,
        boardY + boardSize * 0.5,
        boardSize * 0.05,
        boardX + boardSize * 0.5,
        boardY + boardSize * 0.5,
        boardSize * 0.62
      );
      nebulaGrad.addColorStop(0, 'rgba(99, 102, 241, 0.14)');
      nebulaGrad.addColorStop(0.55, 'rgba(76, 29, 149, 0.07)');
      nebulaGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = nebulaGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Twinkling background starfield
      for (let i = 0; i < fx.bgStars.length; i++) {
        const s = fx.bgStars[i];
        const twinkle = 0.45 + 0.55 * Math.sin(timeSec * s.speed + s.phase);
        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Build lit edge set and lit star set from path
      const litEdgeSet = new Set<string>();
      for (let i = 0; i < curPath.length - 1; i++) {
        litEdgeSet.add(edgeKey(curPath[i], curPath[i + 1]));
      }
      const litStarSet = new Set<number>(curPath);
      const activeTip = curPath.length > 0 ? curPath[curPath.length - 1] : null;

      // Precompute star screen coordinates
      const starPos = curLevel.stars.map((s) => ({
        x: boardX + s.x * boardSize,
        y: boardY + s.y * boardSize,
      }));

      // Valid next neighbor stars from activeTip
      const validNextStars = new Set<number>();
      if (activeTip !== null && !demoMode) {
        for (const [a, b] of curLevel.edges) {
          if (litEdgeSet.has(edgeKey(a, b))) continue;
          if (a === activeTip) validNextStars.add(b);
          else if (b === activeTip) validNextStars.add(a);
        }
      }

      // 3. Draw unlit constellation channels (deep violet-indigo glow tracks)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const [a, b] of curLevel.edges) {
        const key = edgeKey(a, b);
        if (litEdgeSet.has(key)) continue;

        const pa = starPos[a];
        const pb = starPos[b];

        // Outer indigo halo
        ctx.strokeStyle = 'rgba(88, 56, 175, 0.36)';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();

        // Dark channel core
        ctx.strokeStyle = 'rgba(20, 14, 52, 0.92)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();

        // Faint inner guide filament
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.34)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }

      // 4. Draw Hint beam if active
      if (curHint) {
        const pa = starPos[curHint.fromStar];
        const pb = starPos[curHint.toStar];
        if (pa && pb) {
          const pulse = 0.45 + 0.55 * Math.sin(timeSec * 5.2);
          ctx.save();
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.35 + 0.4 * pulse})`;
          ctx.lineWidth = 8;
          ctx.setLineDash([10, 8]);
          ctx.lineDashOffset = -timeSec * 28;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 5. Draw lit constellation beams (radiant white-gold)
      for (const [a, b] of curLevel.edges) {
        const key = edgeKey(a, b);
        if (!litEdgeSet.has(key)) continue;

        const pa = starPos[a];
        const pb = starPos[b];

        // Outer amber bloom
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();

        // Mid golden glow
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();

        // Crisp radiant white-gold core
        ctx.strokeStyle = '#FFFBEB';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }

      // 6. Active elastic drag thread
      if (dragRef.current.isDragging && activeTip !== null && !demoMode) {
        const tipPos = starPos[activeTip];
        let targetX = dragRef.current.pointerX;
        let targetY = dragRef.current.pointerY;
        const hovered = dragRef.current.hoveredStar;
        if (hovered !== null && validNextStars.has(hovered)) {
          targetX = starPos[hovered].x;
          targetY = starPos[hovered].y;
        }

        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(tipPos.x, tipPos.y);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 251, 235, 0.85)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(tipPos.x, tipPos.y);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();
        ctx.restore();
      }

      // 7. Shockwave rings
      for (let i = fx.rings.length - 1; i >= 0; i--) {
        const r = fx.rings[i];
        r.age += dt;
        if (r.age >= r.duration) {
          fx.rings.splice(i, 1);
          continue;
        }
        const progress = r.age / r.duration;
        const ease = 1 - Math.pow(1 - progress, 3);
        const radius = 10 + ease * r.maxRadius;
        ctx.save();
        ctx.globalAlpha = (1 - progress) * 0.72;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.5 * (1 - progress * 0.6);
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 8. Draw Stars
      for (let i = 0; i < starPos.length; i++) {
        const { x, y } = starPos[i];
        const isLit = litStarSet.has(i);
        const isTip = activeTip === i && !demoMode;
        const isValidTarget = validNextStars.has(i);
        const isHintNode =
          curHint && (curHint.fromStar === i || curHint.toStar === i);
        const isHovered = dragRef.current.hoveredStar === i;
        const isPulsed = curPulse === i;

        // Smooth decay for impact scale pop
        const curBoost = fx.starGlowScale.get(i) ?? 1;
        const nextBoost = 1 + (curBoost - 1) * Math.exp(-dt * 9);
        fx.starGlowScale.set(i, Math.abs(nextBoost - 1) < 0.005 ? 1 : nextBoost);

        const breath = isLit ? 1 + 0.05 * Math.sin(timeSec * 3.2 + i * 0.9) : 1;
        const scale = nextBoost * breath * (isPulsed ? 1.24 : 1) * (isHovered ? 1.12 : 1);

        // Valid move indicator ring
        if (isValidTarget && dragRef.current.isDragging) {
          const ringPulse = 0.5 + 0.5 * Math.sin(timeSec * 6);
          ctx.save();
          ctx.strokeStyle = `rgba(253, 224, 71, ${0.35 + 0.35 * ringPulse})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(x, y, 22 + ringPulse * 3, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Hint ring
        if (isHintNode) {
          const hPulse = 0.5 + 0.5 * Math.sin(timeSec * 5.5);
          ctx.save();
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.55 + 0.4 * hPulse})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(x, y, 24 + hPulse * 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Active tip orbital ring
        if (isTip) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(timeSec * 1.4);
          ctx.strokeStyle = 'rgba(255, 232, 83, 0.78)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, 25, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (isLit) {
          // Warm radial golden halo matching reference screenshot
          const haloRadius = 38 * scale;
          const halo = ctx.createRadialGradient(x, y, 2, x, y, haloRadius);
          halo.addColorStop(0, 'rgba(255, 251, 210, 0.95)');
          halo.addColorStop(0.28, 'rgba(255, 232, 83, 0.78)');
          halo.addColorStop(0.62, 'rgba(245, 158, 11, 0.25)');
          halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
          ctx.fill();

          // 4-point radiant gold star
          drawFourPointStar(ctx, x, y, 18 * scale, 4.6 * scale, 0);
          ctx.fillStyle = '#FFE853';
          ctx.fill();

          // Inner bright white flare
          drawFourPointStar(ctx, x, y, 11 * scale, 2.8 * scale, 0);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
        } else {
          // Soft cool-violet outer rim for unlit star
          const haloRadius = 21 * scale;
          const halo = ctx.createRadialGradient(x, y, 1, x, y, haloRadius);
          halo.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
          halo.addColorStop(0.42, 'rgba(167, 139, 250, 0.28)');
          halo.addColorStop(1, 'rgba(167, 139, 250, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
          ctx.fill();

          // Crisp white 4-point star
          drawFourPointStar(ctx, x, y, 14.5 * scale, 3.3 * scale, 0);
          ctx.fillStyle = '#F8FAFC';
          ctx.fill();
        }
      }

      // 9. Pooled particle sparks
      for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.vx *= Math.pow(0.18, dt);
        p.vy *= Math.pow(0.18, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 10. Floating musical note tags (♪ Đô, ♪ Rê...)
      for (let i = fx.notes.length - 1; i >= 0; i--) {
        const n = fx.notes[i];
        n.age += dt;
        if (n.age >= n.duration) {
          fx.notes.splice(i, 1);
          continue;
        }
        const t = n.age / n.duration;
        const yOffset = -t * 34;
        const alpha = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '600 15px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#07091A';
        ctx.fillText(n.text, n.x + 1, n.y + yOffset + 1);
        ctx.fillStyle = '#FDE68A';
        ctx.fillText(n.text, n.x, n.y + yOffset);
        ctx.restore();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, []);

  // Coordinate helpers for pointer events
  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const findNearestStar = (x: number, y: number): number | null => {
    const { level: curLevel } = propsRef.current;
    const { boardX, boardY, boardSize, hitRadius } = layoutRef.current;
    const densityFactor = curLevel.stars.length >= 13 ? 0.78 : curLevel.stars.length >= 10 ? 0.88 : 1;
    let bestIdx: number | null = null;
    let bestDist = Math.max(24, hitRadius * densityFactor);

    for (let i = 0; i < curLevel.stars.length; i++) {
      const sx = boardX + curLevel.stars[i].x * boardSize;
      const sy = boardY + curLevel.stars[i].y * boardSize;
      const dist = Math.hypot(x - sx, y - sy);
      if (dist <= bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const countLitEdges = (testPath: number[]): number => {
    const used = new Set<string>();
    for (let i = 0; i < testPath.length - 1; i++) {
      used.add(edgeKey(testPath[i], testPath[i + 1]));
    }
    return used.size;
  };

  const canConnectEdge = (fromStar: number, toStar: number, curPath: number[]): boolean => {
    if (fromStar === toStar) return false;
    const { level: curLevel } = propsRef.current;
    const key = edgeKey(fromStar, toStar);
    const exists = curLevel.edges.some(([a, b]) => edgeKey(a, b) === key);
    if (!exists) return false;

    for (let i = 0; i < curPath.length - 1; i++) {
      if (edgeKey(curPath[i], curPath[i + 1]) === key) {
        return false; // Already drawn
      }
    }
    return true;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!propsRef.current.interactive || propsRef.current.isCompleted) return;
    e.currentTarget.setPointerCapture(e.pointerId);

    const { x, y } = getLocalCoords(e);
    dragRef.current.pointerX = x;
    dragRef.current.pointerY = y;
    dragRef.current.completedInStroke = false;

    const hitStar = findNearestStar(x, y);
    dragRef.current.hoveredStar = hitStar;
    if (hitStar === null) return;

    dragRef.current.isDragging = true;
    dragRef.current.lastTransitionAt = performance.now();
    dragRef.current.strokePath = [hitStar];
    propsRef.current.onStartPath(hitStar);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!propsRef.current.interactive) return;
    const { x, y } = getLocalCoords(e);
    dragRef.current.pointerX = x;
    dragRef.current.pointerY = y;

    const hitStar = findNearestStar(x, y);
    dragRef.current.hoveredStar = hitStar;

    if (
      !dragRef.current.isDragging ||
      dragRef.current.completedInStroke ||
      propsRef.current.isCompleted ||
      hitStar === null
    ) {
      return;
    }

    const { level: curLevel, onConnectStar, onUndoStep } = propsRef.current;
    const curPath = dragRef.current.strokePath;
    if (curPath.length === 0) return;

    const activeTip = curPath[curPath.length - 1];
    if (hitStar === activeTip) return;

    if (canConnectEdge(activeTip, hitStar, curPath)) {
      dragRef.current.lastTransitionAt = performance.now();
      const nextStroke = [...curPath, hitStar];
      dragRef.current.strokePath = nextStroke;
      const nextLitEdges = countLitEdges(nextStroke);
      if (nextLitEdges >= curLevel.edges.length) {
        dragRef.current.completedInStroke = true;
        dragRef.current.isDragging = false;
      }
      onConnectStar(hitStar);
      return;
    }

    // Allow smooth backtracking onto previous star while still holding
    if (
      curPath.length >= 2 &&
      hitStar === curPath[curPath.length - 2] &&
      performance.now() - dragRef.current.lastTransitionAt > 220
    ) {
      dragRef.current.lastTransitionAt = performance.now();
      dragRef.current.strokePath = curPath.slice(0, -1);
      onUndoStep();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const wasDragging = dragRef.current.isDragging;
    const finished = dragRef.current.completedInStroke || propsRef.current.isCompleted;
    const hadStarted = dragRef.current.strokePath.length > 0 || propsRef.current.path.length > 0;
    dragRef.current.isDragging = false;
    dragRef.current.strokePath = [];

    // One-line rule: releasing before completing the whole shape resets all lit stars
    if (wasDragging && !finished && hadStarted) {
      propsRef.current.onReleaseIncomplete();
    }
  };

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`block h-full w-full touch-none ${
          interactive ? 'cursor-pointer' : 'cursor-default'
        }`}
        aria-label="Bảng nối các ngôi sao phát nhạc"
      />
    </div>
  );
};
