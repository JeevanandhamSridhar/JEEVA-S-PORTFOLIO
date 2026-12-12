import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  ArrowUpRight,
  Code2,
  Globe,
  Layers,
  MessageSquare,
  Plus,
} from 'lucide-react';
import {
  PortfolioProject,
  ProjectCategory,
  projectCategories,
  projects,
} from '@/data/projects';
import { ProjectBookshelf } from '@/components/work/ProjectBookshelf';
import { InteractiveProjectWalkthrough } from '@/components/work/InteractiveProjectWalkthrough';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import './WorkShowcase.css';

gsap.registerPlugin(ScrollTrigger);

function CustomProjectVisual({ project }: { project: PortfolioProject }) {
  if (project.customVisual === 'viktron') {
    return (
      <div className="custom-visual">
        <div className="project-blueprint__top">
          <span className="project-stage-badge">{project.stageBadge}</span>
          <span className="mono-label">STARTUP OPS TRACKER</span>
        </div>

        <div className="viktron-rows">
          <div className="viktron-row">
            <span>09:30 IST · DAILY CHECK-IN</span>
            <span style={{ color: 'var(--accent)' }}>SESSION ACTIVE</span>
          </div>
          <div className="viktron-row">
            <span>WORK LOG · SPRINT TASKS</span>
            <span style={{ color: 'var(--ink-primary)' }}>MONITORED</span>
          </div>
          <div className="viktron-row">
            <span>TEAM ATTENDANCE TELEMETRY</span>
            <span style={{ color: 'var(--ink-secondary)' }}>SYNCED</span>
          </div>
        </div>

        <div className="project-blueprint__bottom">
          <span
            className="mono-label"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Activity size={13} aria-hidden="true" />
            <span>Viktron Tracker</span>
          </span>
          <span className="mono-label">Inspect case study</span>
        </div>
      </div>
    );
  }

  if (project.customVisual === 'insta-flow') {
    return (
      <div className="custom-visual">
        <div className="project-blueprint__top">
          <span className="project-stage-badge project-stage-badge--wip">
            {project.stageBadge}
          </span>
          <span className="mono-label">AUTOMATION FLOW</span>
        </div>

        <div className="flow-nodes">
          <div className="flow-node">
            <span className="mono-label" style={{ color: 'var(--ink-muted)' }}>
              TRIGGER
            </span>
            <span style={{ fontSize: '0.84rem' }}>Post Comment</span>
          </div>
          <div className="flow-connector" aria-hidden="true" />
          <div className="flow-node flow-node--accent">
            <span className="mono-label" style={{ color: 'var(--accent)' }}>
              RULE
            </span>
            <span style={{ fontSize: '0.84rem' }}>Keyword Match</span>
          </div>
          <div className="flow-connector" aria-hidden="true" />
          <div className="flow-node">
            <span className="mono-label" style={{ color: 'var(--ink-muted)' }}>
              ACTION
            </span>
            <span
              style={{
                fontSize: '0.84rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <MessageSquare size={13} aria-hidden="true" />
              Auto-DM
            </span>
          </div>
        </div>

        <div className="project-blueprint__bottom">
          <span className="mono-label">ManyChat-style Automation (WIP)</span>
          <span className="mono-label">Inspect case study</span>
        </div>
      </div>
    );
  }

  return (
    <div className="project-blueprint">
      <div className="project-blueprint__top">
        <span className="project-stage-badge project-stage-badge--wip">
          {project.stageBadge}
        </span>
        <span className="mono-label">{project.category}</span>
      </div>

      <div className="project-blueprint__center">
        <span className="project-blueprint__numeral" aria-hidden="true">
          {project.index}
        </span>
        <div className="project-blueprint__reticle" aria-hidden="true">
          <Plus size={22} />
        </div>
      </div>

      <div className="project-blueprint__bottom">
        <span className="mono-label">{project.yearOrPhase}</span>
        <span className="mono-label">Prototype baseline</span>
      </div>
    </div>
  );
}

function ProjectPreviewVisual({ project }: { project: PortfolioProject }) {
  const imageGallery = useMemo(
    () => project.gallery.filter((m) => m.type === 'image'),
    [project.gallery]
  );
  const [slideIdx, setSlideIdx] = useState(0);

  const activeMedia =
    imageGallery.length > 0
      ? imageGallery[slideIdx % imageGallery.length]
      : project.coverMedia;

  if (activeMedia && activeMedia.type === 'image') {
    return (
      <div className="project-card-frame">
        <img
          className="project-row__media"
          src={activeMedia.src}
          alt={activeMedia.alt}
          loading="lazy"
        />

        <div className="project-card-caption-bar">
          <span className="project-stage-badge">{project.stageBadge}</span>

          {imageGallery.length > 1 && (
            <div
              className="project-card-dots"
              onClick={(e) => e.preventDefault()}
            >
              {imageGallery.map((media, idx) => (
                <button
                  key={media.src}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSlideIdx(idx);
                  }}
                  className={`project-card-dot ${
                    idx === slideIdx ? 'project-card-dot--active' : ''
                  }`}
                  aria-label={`Preview screen ${idx + 1}: ${
                    media.caption || media.alt
                  }`}
                >
                  0{idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return <CustomProjectVisual project={project} />;
}

export function WorkShowcase() {
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ProjectCategory
  >('All');
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const availableCategories = useMemo(() => {
    const used = new Set(projects.map((p) => p.category));
    return projectCategories.filter((cat) => cat === 'All' || used.has(cat));
  }, []);

  const filteredProjects = useMemo(
    () =>
      selectedCategory === 'All'
        ? projects
        : projects.filter((p) => p.category === selectedCategory),
    [selectedCategory]
  );

  const { walkthroughProjects, archiveProjects } = useMemo(
    () => ({
      walkthroughProjects: filteredProjects.filter((p) =>
        Boolean(p.interactiveDemo)
      ),
      archiveProjects: filteredProjects.filter((p) => !p.interactiveDemo),
    }),
    [filteredProjects]
  );

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-project-row]');
      cards.forEach((card) => {
        gsap.from(card, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [archiveProjects, reducedMotion]);

  const handleJumpToInteractive = (slug: string) => {
    const el = document.getElementById(`interactive-${slug}`);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="section-shell"
      aria-labelledby="work-heading"
    >
      <div className="container">
        <div className="work-section__header">
          <div>
            <span className="eyebrow">02 // Selected Works &amp; Builds</span>
            <h2 id="work-heading" className="work-section__title">
              Project <span className="serif-italic">Showcase</span>
            </h2>
          </div>

          <p className="work-section__intro">
            Pull any volume from the 3D bookshelf to inspect its cover and
            architecture, or scroll below into the live interactive walkthroughs
            and college/freelance project index.
          </p>
        </div>

        <div
          className="work-filters"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {availableCategories.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`work-filter-btn ${
                selectedCategory === category ? 'work-filter-btn--active' : ''
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* 3D Bookshelf Portfolio of Book Spines */}
        <ProjectBookshelf
          projects={filteredProjects}
          onJumpToInteractive={handleJumpToInteractive}
        />

        {/* Scroll-synced Interactive Walkthroughs */}
        {walkthroughProjects.length > 0 && (
          <InteractiveProjectWalkthrough featuredProjects={walkthroughProjects} />
        )}

        {/* Remaining Repositories in the active filter */}
        {archiveProjects.length > 0 && (
          <>
            <div className="work-archive-header">
              <span className="eyebrow">
                Additional Builds &amp; Repositories ({archiveProjects.length})
              </span>
              <span className="mono-label" style={{ color: 'var(--ink-muted)' }}>
                College Research · Startup Freelance · In-Progress Work
              </span>
            </div>

            <div className="work-list">
              {archiveProjects.map((project, idx) => {
                const isReversed = idx % 2 === 1;
                return (
                  <article
                    key={project.slug}
                    data-project-row
                    className={`project-row ${
                      isReversed ? 'project-row--reversed' : ''
                    }`}
                  >
                    <Link
                      to={`/work/${project.slug}`}
                      className="project-row__visual"
                      aria-label={`Open ${project.title} case study`}
                    >
                      <ProjectPreviewVisual project={project} />
                    </Link>

                    <div className="project-row__info">
                      <div className="project-row__meta">
                        <span className="mono-label">{project.index}</span>
                        <span aria-hidden="true">/</span>
                        <span className="mono-label">{project.category}</span>
                        <span aria-hidden="true">/</span>
                        <span className="mono-label">{project.yearOrPhase}</span>
                      </div>

                      <h3 className="project-row__title">{project.title}</h3>
                      <p className="project-row__desc">{project.shortDescription}</p>

                      <ul className="project-row__tags" aria-label="Technologies">
                        {project.technologies.map((tech) => (
                          <li key={tech} className="project-tag">
                            {tech}
                          </li>
                        ))}
                      </ul>

                      <div className="project-row__actions">
                        <Link to={`/work/${project.slug}`} className="btn-primary">
                          <Layers size={15} aria-hidden="true" />
                          <span>Case Study</span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>

                        {project.previewUrl && (
                          <a
                            href={project.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-secondary"
                          >
                            <Globe size={15} aria-hidden="true" />
                            <span>Live Site</span>
                            <ArrowUpRight size={15} aria-hidden="true" />
                          </a>
                        )}

                        {project.repositoryUrl && (
                          <a
                            href={project.repositoryUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-secondary"
                          >
                            <Code2 size={15} aria-hidden="true" />
                            <span>GitHub</span>
                            <ArrowUpRight size={15} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
