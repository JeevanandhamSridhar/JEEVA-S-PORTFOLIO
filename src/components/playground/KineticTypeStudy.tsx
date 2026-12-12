import { useState } from 'react';

const GLYPHS = ['J', 'E', 'E', 'V', 'A', '0', '1', '×', '◈', '↗', 'A', 'I'];

export default function KineticTypeStudy() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: '0.45rem',
        padding: '1rem',
      }}
      onMouseLeave={() => setActiveIndex(null)}
    >
      {GLYPHS.map((glyph, idx) => {
        const isActive = activeIndex === idx;
        const isNeighbor =
          activeIndex !== null && Math.abs(activeIndex - idx) === 1;

        return (
          <button
            key={`${glyph}-${idx}`}
            type="button"
            onMouseEnter={() => setActiveIndex(idx)}
            onFocus={() => setActiveIndex(idx)}
            style={{
              borderRadius: '8px',
              border: `1px solid ${
                isActive
                  ? 'rgba(232, 255, 90, 0.7)'
                  : isNeighbor
                    ? 'rgba(244, 240, 232, 0.25)'
                    : 'rgba(244, 240, 232, 0.08)'
              }`,
              backgroundColor: isActive
                ? 'rgba(232, 255, 90, 0.14)'
                : 'rgba(17, 17, 21, 0.65)',
              color: isActive
                ? 'var(--accent)'
                : isNeighbor
                  ? 'var(--ink-primary)'
                  : 'var(--ink-secondary)',
              fontFamily: isActive ? 'var(--font-serif)' : 'var(--font-display)',
              fontStyle: isActive ? 'italic' : 'normal',
              fontSize: isActive ? '1.55rem' : '1.15rem',
              fontWeight: 700,
              transform: isActive ? 'scale(1.06)' : 'scale(1)',
              transition:
                'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), color 180ms ease, border-color 180ms ease, background-color 180ms ease',
            }}
            aria-label={`Kinetic typography glyph ${glyph}`}
          >
            {glyph}
          </button>
        );
      })}
    </div>
  );
}
