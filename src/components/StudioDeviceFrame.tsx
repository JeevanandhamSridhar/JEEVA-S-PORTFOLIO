import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import './StudioDeviceFrame.css';

interface StudioDeviceFrameProps {
  images: { src: string; alt: string }[];
  name: string;
  designation: string;
}

export function StudioDeviceFrame({
  images,
  name,
  designation,
}: StudioDeviceFrameProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [tilt, setTilt] = useState({ rx: 3, ry: -6, mx: 35, my: 25 });
  const isInteractingRef = useRef(false);
  const reducedMotion = useReducedMotion();

  // Auto-cycle portrait images inside the phone
  useEffect(() => {
    if (reducedMotion || images.length <= 1) return;

    const timer = window.setInterval(() => {
      if (!isInteractingRef.current) {
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
    }, 4500);

    return () => window.clearInterval(timer);
  }, [images.length, reducedMotion]);

  // Smooth ambient 3D floating motion when not actively dragging/hovering (works on both mobile and desktop)
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    const start = performance.now();

    const animate = (now: number) => {
      if (!isInteractingRef.current) {
        const t = (now - start) / 1000;
        const ry = Math.sin(t * 0.9) * 8;
        const rx = Math.cos(t * 0.7) * 4 + 2;
        const mx = 50 + Math.sin(t * 0.9) * 26;
        const my = 32 + Math.cos(t * 0.7) * 16;
        setTilt({ rx, ry, mx, my });
      }
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const updateTiltFromPointer = (clientX: number, clientY: number, rect: DOMRect) => {
    if (reducedMotion) return;
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setTilt({
      rx: (0.5 - py) * 16,
      ry: (px - 0.5) * 20,
      mx: px * 100,
      my: py * 100,
    });
  };

  const cycleImage = () => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div
      className="device-stage"
      onPointerEnter={() => {
        isInteractingRef.current = true;
      }}
      onPointerMove={(e) => {
        isInteractingRef.current = true;
        updateTiltFromPointer(
          e.clientX,
          e.clientY,
          e.currentTarget.getBoundingClientRect()
        );
      }}
      onPointerLeave={() => {
        isInteractingRef.current = false;
      }}
      onTouchStart={() => {
        isInteractingRef.current = true;
      }}
      onTouchMove={(e) => {
        const touch = e.touches[0];
        if (!touch) return;
        updateTiltFromPointer(
          touch.clientX,
          touch.clientY,
          e.currentTarget.getBoundingClientRect()
        );
      }}
      onTouchEnd={() => {
        isInteractingRef.current = false;
      }}
    >
      <div className="device-stage__halo" aria-hidden="true" />
      <div className="device-stage__shadow" aria-hidden="true" />

      <div
        className="device-3d"
        style={{
          transform: reducedMotion
            ? undefined
            : `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          ['--mx' as string]: `${tilt.mx.toFixed(1)}%`,
          ['--my' as string]: `${tilt.my.toFixed(1)}%`,
        }}
      >
        <div className="device-chassis">
          <span className="device-btn device-btn--power" aria-hidden="true" />
          <span className="device-btn device-btn--vol-up" aria-hidden="true" />
          <span className="device-btn device-btn--vol-down" aria-hidden="true" />

          <div
            className="device-screen"
            onClick={cycleImage}
            role="img"
            aria-label={`${name} — ${designation}`}
          >
            <div className="device-island" aria-hidden="true">
              <span className="device-island__lens" />
            </div>

            {images.map((img, idx) => (
              <div
                key={img.src}
                className={`device-slide ${
                  idx === activeIndex ? 'device-slide--active' : ''
                }`}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className="device-photo"
                  draggable={false}
                  loading="lazy"
                />
              </div>
            ))}

            <div className="device-glass-sheen" aria-hidden="true" />

            <div className="device-caption">
              <div className="device-caption__name">{name}</div>
              <div className="device-caption__role">{designation}</div>
              <div className="device-home-bar" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
