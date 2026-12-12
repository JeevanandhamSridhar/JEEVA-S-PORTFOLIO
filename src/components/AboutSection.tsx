import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from '@/config/siteConfig';
import { StudioDeviceFrame } from '@/components/StudioDeviceFrame';
import { SignatureStroke } from '@/components/SignatureStroke';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import './AboutSection.css';

gsap.registerPlugin(ScrollTrigger);

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-about-reveal]', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const portraitImages = [
    {
      src: siteConfig.about.portraits.dark,
      alt: `Editorial portrait of ${siteConfig.brand.fullName}`,
    },
    {
      src: siteConfig.about.portraits.studio,
      alt: `Studio portrait of ${siteConfig.brand.fullName}`,
    },
  ];

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section-shell"
      aria-labelledby="about-heading"
    >
      <div className="container">
        {/* Aligned Studio Phone + Editorial Copy Row */}
        <div className="about__intro-grid">
          <div className="about__device-col">
            <div data-about-reveal>
              <StudioDeviceFrame
                images={portraitImages}
                name={siteConfig.brand.fullName}
                designation="Creative Developer"
              />
            </div>
            <SignatureStroke text="S.Jeevanandham" />
          </div>

          <div className="about__copy-col">
            <span className="eyebrow" data-about-reveal>
              03 // Independent Practice
            </span>

            <h2 id="about-heading" className="about__headline" data-about-reveal>
              {siteConfig.about.headline}
            </h2>

            <p className="about__manifesto" data-about-reveal>
              {siteConfig.about.manifesto}
            </p>

            <p className="about__secondary" data-about-reveal>
              {siteConfig.about.secondaryBio}
            </p>
          </div>
        </div>

        {/* Balanced Pillars + Experience Grid */}
        <div className="about__details-grid" data-about-reveal>
          <div>
            <span className="eyebrow">Core Capabilities</span>
            <div className="about__pillars">
              {siteConfig.about.pillars.map((pillar) => (
                <article key={pillar.index} className="about__pillar">
                  <span className="about__pillar-index">{pillar.index}</span>
                  <div>
                    <h3 className="about__pillar-title">{pillar.title}</h3>
                    <p className="about__pillar-summary">{pillar.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div>
            <span className="eyebrow">Experience &amp; Delivery</span>
            <div className="about__exp-grid">
              {siteConfig.about.experience.map((exp) => (
                <article key={exp.organization} className="about__exp-card">
                  <span className="mono-label" style={{ color: 'var(--accent)' }}>
                    {exp.period}
                  </span>
                  <h3 className="about__exp-role">{exp.role}</h3>
                  <p className="mono-label" style={{ color: 'var(--ink-secondary)' }}>
                    {exp.organization}
                  </p>
                  <ul className="about__exp-list">
                    {exp.summaryPoints.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
