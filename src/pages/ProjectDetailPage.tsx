import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Code2, Globe } from 'lucide-react';
import { getAdjacentProjects, getProjectBySlug } from '@/data/projects';
import './ProjectDetailPage.css';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = slug ? getProjectBySlug(slug) : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  if (!project) {
    return (
      <main className="case-study">
        <div className="container">
          <Link to="/" className="case-study__back">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>
          <h1 className="case-study__title">Project slot not found</h1>
          <p className="case-study__lead" style={{ marginTop: '1rem' }}>
            No matching project entry exists in <code>src/data/projects.ts</code>.
          </p>
        </div>
      </main>
    );
  }

  const { next } = getAdjacentProjects(project.slug);

  return (
    <main className="case-study">
      <div className="container">
        <Link to="/#work" className="case-study__back">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Selected Work</span>
        </Link>

        <header className="case-study__header">
          <div className="hero__actions">
            <span className="eyebrow">
              {project.index} // {project.category}
            </span>
            <span
              className={`project-stage-badge ${
                project.stage !== 'published' ? 'project-stage-badge--wip' : ''
              }`}
            >
              {project.stageBadge}
            </span>
          </div>

          <h1 className="case-study__title">{project.title}</h1>
          <p className="case-study__lead">{project.narrative}</p>

          <div className="hero__actions">
            {project.previewUrl ? (
              <a
                href={project.previewUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                <Globe size={15} aria-hidden="true" />
                <span>Launch Live Project</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            ) : (
              <span className="btn-secondary" aria-disabled="true">
                <Globe size={15} aria-hidden="true" />
                <span>Live URL Pending Deployment</span>
              </span>
            )}

            {project.repositoryUrl ? (
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                <Code2 size={15} aria-hidden="true" />
                <span>GitHub Repository</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            ) : (
              <span className="btn-secondary" aria-disabled="true">
                <Code2 size={15} aria-hidden="true" />
                <span>Repository Link Optional</span>
              </span>
            )}
          </div>
        </header>

        <div className="case-study__meta-grid">
          <div>
            <span className="case-study__meta-label">Discipline</span>
            <span className="case-study__meta-value">{project.category}</span>
          </div>
          <div>
            <span className="case-study__meta-label">Phase / Year</span>
            <span className="case-study__meta-value">{project.yearOrPhase}</span>
          </div>
          <div>
            <span className="case-study__meta-label">Status</span>
            <span className="case-study__meta-value">{project.stageBadge}</span>
          </div>
          <div>
            <span className="case-study__meta-label">Stack</span>
            <span className="case-study__meta-value">
              {project.technologies.join(' · ')}
            </span>
          </div>
        </div>

        {/* Hero Cover Stage */}
        <div className="case-study__hero-cover">
          {project.coverMedia ? (
            project.coverMedia.type === 'video' ? (
              <video
                src={project.coverMedia.src}
                autoPlay
                muted
                loop
                playsInline
                aria-label={project.coverMedia.alt}
              />
            ) : (
              <img src={project.coverMedia.src} alt={project.coverMedia.alt} />
            )
          ) : (
            <div className="case-study__cover-placeholder">
              <span className="mono-label">HERO COVER STAGE // 16:9</span>
              <div>
                <p className="hero__headline" style={{ maxWidth: '34ch' }}>
                  Ready for high-resolution cover artwork or WebM showcase reel.
                </p>
                <p
                  className="mono-label"
                  style={{ marginTop: '0.75rem', color: 'var(--ink-secondary)' }}
                >
                  Configure <code>coverMedia</code> in <code>src/data/projects.ts</code>
                </p>
              </div>
              <span className="mono-label">{project.slug}</span>
            </div>
          )}
        </div>

        <div className="case-study__sections">
          <section className="case-study__block">
            <div>
              <span className="eyebrow">01 // Introduction</span>
              <h2 className="case-study__block-title">Project Context</h2>
            </div>
            <div className="case-study__block-body">
              <p>{project.caseStudy.introduction}</p>
            </div>
          </section>

          <section className="case-study__block">
            <div>
              <span className="eyebrow">02 // Problem & Objective</span>
              <h2 className="case-study__block-title">The Challenge</h2>
            </div>
            <div className="case-study__block-body">
              <p>{project.caseStudy.problemAndObjective}</p>
            </div>
          </section>

          <section className="case-study__block">
            <div>
              <span className="eyebrow">03 // Creative Direction</span>
              <h2 className="case-study__block-title">Concept & Tone</h2>
            </div>
            <div className="case-study__block-body">
              <p>{project.caseStudy.conceptAndDirection}</p>
              {project.caseStudy.researchBasis && (
                <div className="case-study__research-callout">
                  <span
                    className="case-study__meta-label"
                    style={{ color: 'var(--accent)' }}
                  >
                    Paper &amp; Research Reference
                  </span>
                  <p>{project.caseStudy.researchBasis}</p>
                </div>
              )}
            </div>
          </section>

          <section className="case-study__block">
            <div>
              <span className="eyebrow">04 // Design & Engineering</span>
              <h2 className="case-study__block-title">Decisions & Process</h2>
            </div>
            <div className="case-study__block-body">
              <div>
                <span className="case-study__meta-label">Design Decisions</span>
                <ul className="case-study__list">
                  {project.caseStudy.designDecisions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <span className="case-study__meta-label">Development Process</span>
                <ul className="case-study__list">
                  {project.caseStudy.developmentProcess.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="case-study__block">
            <div>
              <span className="eyebrow">05 // Capabilities</span>
              <h2 className="case-study__block-title">Feature Showcase</h2>
            </div>
            <div className="case-study__features">
              {project.caseStudy.featureShowcase.map((feature) => (
                <div key={feature.title} className="case-study__feature-card">
                  <h3>{feature.title}</h3>
                  <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                    {feature.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="case-study__block">
            <div>
              <span className="eyebrow">06 // Architecture</span>
              <h2 className="case-study__block-title">Technology Stack</h2>
            </div>
            <ul className="project-row__tags">
              {project.technologies.map((tech) => (
                <li key={tech} className="project-tag">
                  {tech}
                </li>
              ))}
            </ul>
          </section>

          <section className="case-study__block">
            <div>
              <span className="eyebrow">07 // Visual Archive</span>
              <h2 className="case-study__block-title">Gallery & Motion</h2>
            </div>
            {project.gallery.length > 0 ? (
              <div className="case-study__gallery">
                {project.gallery.map((media) => (
                  <figure key={media.src}>
                    {media.type === 'video' ? (
                      <video
                        src={media.src}
                        controls
                        muted
                        playsInline
                        aria-label={media.alt}
                      />
                    ) : (
                      <img src={media.src} alt={media.alt} loading="lazy" />
                    )}
                    {media.caption && (
                      <figcaption
                        className="mono-label"
                        style={{ marginTop: '0.5rem' }}
                      >
                        {media.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            ) : (
              <div className="case-study__gallery-empty">
                <p className="mono-label">GALLERY MEDIA SLOT</p>
                <p style={{ marginTop: '0.5rem' }}>
                  Add image or video objects to <code>gallery</code> in{' '}
                  <code>src/data/projects.ts</code> to render a multi-column
                  case-study gallery here.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Next Project Navigation */}
        <Link to={`/work/${next.slug}`} className="case-study__next">
          <div>
            <span className="eyebrow">Next Project Slot // {next.index}</span>
            <div className="case-study__next-title">{next.title}</div>
          </div>
          <span className="btn-primary">
            <span>Next Case Study</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </span>
        </Link>
      </div>
    </main>
  );
}
