import { Suspense, lazy, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/config/siteConfig';
import { useAvailability } from '@/context/AvailabilityContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';
import './HeroSection.css';

gsap.registerPlugin(ScrollTrigger);

const HeroSculptureCanvas = lazy(
  () => import('@/components/three/HeroSculptureCanvas')
);

function HeroStaticVisual() {
  return (
    <div className="hero__static-fallback" aria-hidden="true">
      <svg viewBox="0 0 480 480" fill="none">
        <circle
          cx="240"
          cy="240"
          r="185"
          stroke="#F4F0E8"
          strokeOpacity="0.14"
          strokeWidth="1"
        />
        <circle
          cx="240"
          cy="240"
          r="138"
          stroke="#E8FF5A"
          strokeOpacity="0.52"
          strokeWidth="1.25"
          strokeDasharray="6 8"
        />
        <polygon
          points="240,88 372,164 372,316 240,392 108,316 108,164"
          fill="#16161B"
          fillOpacity="0.72"
          stroke="#F4F0E8"
          strokeOpacity="0.24"
          strokeWidth="1.25"
        />
        <polygon
          points="240,124 340,182 340,298 240,356 140,298 140,182"
          stroke="#9B9A94"
          strokeOpacity="0.3"
          strokeWidth="1"
        />
        <circle cx="240" cy="240" r="8" fill="#E8FF5A" />
      </svg>
    </div>
  );
}

interface HeroSectionProps {
  onNavigateSection: (sectionId: string) => void;
}

export function HeroSection({ onNavigateSection }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const reducedMotion = useReducedMotion();
  const { shouldUseLightweightFallback } = useWebGLSupport();
  const { availability } = useAvailability();

  useEffect(() => {
    if (reducedMotion || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-reveal]', {
        y: 34,
        opacity: 0,
        duration: 0.95,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      if (wordmarkRef.current && stageRef.current) {
        gsap.to(wordmarkRef.current, {
          yPercent: 18,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        gsap.to(stageRef.current, {
          yPercent: -12,
          scale: 0.92,
          opacity: 0.22,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="home" ref={heroRef} className="hero" aria-label="Introduction">
      <div className="hero__grid-backdrop" aria-hidden="true" />

      <div ref={stageRef} className="hero__stage">
        {shouldUseLightweightFallback ? (
          <HeroStaticVisual />
        ) : (
          <Suspense fallback={<HeroStaticVisual />}>
            <HeroSculptureCanvas reducedMotion={reducedMotion} />
          </Suspense>
        )}
      </div>

      <div className="container hero__content">
        <div className="hero__top-meta" data-hero-reveal>
          <span className="eyebrow">01 // {siteConfig.brand.title}</span>
          <div className="hero__status-pill">
            <span
              className={`hero__status-dot ${
                !availability.active ? 'hero__status-dot--booked' : ''
              }`}
              aria-hidden="true"
            />
            <span>
              {availability.active
                ? `${siteConfig.brand.fullName} // AVAILABLE`
                : `${siteConfig.brand.fullName} // BOOKED`}
            </span>
          </div>
        </div>

        <div className="hero__title-block">
          <h1 ref={wordmarkRef} className="hero__wordmark" data-hero-reveal>
            {siteConfig.brand.monogram}
          </h1>
          <p
            className="mono-label"
            data-hero-reveal
            style={{
              marginTop: '0.85rem',
              color: 'var(--ink-secondary)',
              letterSpacing: '0.2em',
            }}
          >
            {siteConfig.brand.fullName}
          </p>

          <div className="hero__editorial-row">
            <p className="hero__headline" data-hero-reveal>
              Creative Developer building digital experiences at the intersection
              of{' '}
              <span className="serif-italic">
                design, technology and intelligence.
              </span>
            </p>

            <div className="hero__support-col" data-hero-reveal>
              <p className="hero__supporting-copy">
                {siteConfig.brand.supportingStatement}
              </p>

              <div className="hero__actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onNavigateSection('work')}
                >
                  <span>View Projects</span>
                  <ArrowDownRight size={16} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onNavigateSection('contact')}
                >
                  <span>Contact</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container hero__bottom-bar">
        <span className="mono-label">{siteConfig.brand.foundationNotice}</span>

        <button
          type="button"
          className="hero__scroll-cue"
          onClick={() => onNavigateSection('work')}
        >
          <span>Scroll to explore</span>
          <ArrowDownRight size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
