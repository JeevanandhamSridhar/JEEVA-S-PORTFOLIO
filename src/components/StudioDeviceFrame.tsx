import { useEffect, useState } from 'react';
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
  const [tilt, setTilt] = useState({ rx: 4, ry: -8, mx: 35, my: 25 });
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || hovered || images.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [hovered, images.length, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 18,
      mx: px * 100,
      my: py * 100,
    });
  };

  const resetTilt = () => {
    setHovered(false);
    setTilt({ rx: 4, ry: -8, mx: 35, my: 25 });
  };

  const cycleImage = () => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div
      className="device-stage"
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <div className="device-stage__halo" aria-hidden="true" />
      <div className="device-stage__shadow" aria-hidden="true" />

      <div
        className="device-3d"
        style={{
          transform: reducedMotion
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          ['--mx' as string]: `${tilt.mx}%`,
          ['--my' as string]: `${tilt.my}%`,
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
            <div className="device-island" aria-hidden="true" />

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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
