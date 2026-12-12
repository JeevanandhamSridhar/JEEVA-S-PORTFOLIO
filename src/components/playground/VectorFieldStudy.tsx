import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export default function VectorFieldStudy() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const cols = 13;
      const rows = 8;
      const cellW = width / (cols + 1);
      const cellH = height / (rows + 1);

      const targetX = pointerRef.current.x * width;
      const targetY = pointerRef.current.y * height;

      for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
          const x = c * cellW;
          const y = r * cellH;
          const dx = targetX - x;
          const dy = targetY - y;
          const dist = Math.hypot(dx, dy);

          const baseAngle =
            Math.sin(c * 0.45 + time) * 0.5 + Math.cos(r * 0.45 - time) * 0.5;
          const pointerAngle = Math.atan2(dy, dx);
          const influence = pointerRef.current.active
            ? Math.max(0, 1 - dist / 220)
            : 0;

          const angle = baseAngle * (1 - influence) + pointerAngle * influence;
          const len = 10 + influence * 10;

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(-len * 0.5, 0);
          ctx.lineTo(len * 0.5, 0);
          ctx.strokeStyle =
            influence > 0.35
              ? 'rgba(232, 255, 90, 0.92)'
              : 'rgba(244, 240, 232, 0.32)';
          ctx.lineWidth = influence > 0.35 ? 1.8 : 1.1;
          ctx.stroke();
          ctx.restore();
        }
      }

      if (!reducedMotion) {
        time += 0.018;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width,
          y: (e.clientY - rect.top) / rect.height,
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      aria-label="Interactive harmonic vector field canvas"
    />
  );
}
