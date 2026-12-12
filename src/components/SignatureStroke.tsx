import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import './SignatureStroke.css';

interface SignatureStrokeProps {
  text?: string;
  caption?: string;
}

export function SignatureStroke({
  text = 'S.Jeevanandham',
  caption = 'Digital Signature · Tap to rewrite',
}: SignatureStrokeProps) {
  const [drawn, setDrawn] = useState(false);
  const blockRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setDrawn(true);
      return;
    }

    const node = blockRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setDrawn(true);
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const handleReplay = () => {
    if (reducedMotion) return;
    setDrawn(false);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => setDrawn(true), 60);
    });
  };

  return (
    <button
      ref={blockRef}
      type="button"
      onClick={handleReplay}
      className={`signature-block ${drawn ? 'signature-block--drawn' : ''}`}
      aria-label={`Animated digital signature of ${text}. Click to replay animation.`}
    >
      <span className="signature-canvas">
        <span className="signature-text">{text}</span>
        <svg
          className="signature-flourish"
          viewBox="0 0 260 24"
          aria-hidden="true"
        >
          <path
            className="signature-flourish__path"
            d="M 8 15 C 62 4, 156 5, 242 12 C 206 16, 134 19, 86 17"
          />
          <circle className="signature-flourish__dot" cx="250" cy="11" r="2.4" />
        </svg>
      </span>
      <span className="signature-caption">{caption}</span>
    </button>
  );
}
