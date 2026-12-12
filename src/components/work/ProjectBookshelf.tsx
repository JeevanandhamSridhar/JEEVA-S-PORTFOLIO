import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Code2,
  Globe,
  Layers,
  Pause,
  Play,
  RotateCw,
} from 'lucide-react';
import { PortfolioProject } from '@/data/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import './ProjectBookshelf.css';

interface ProjectBookshelfProps {
  projects: PortfolioProject[];
  onJumpToInteractive?: (slug: string) => void;
}

export function ProjectBookshelf({
  projects,
  onJumpToInteractive,
}: ProjectBookshelfProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isRackHovered, setIsRackHovered] = useState(false);
  const [isCoverTurned, setIsCoverTurned] = useState(false);
  const rackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const total = projects.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const activeProject = projects[safeIndex];

  useEffect(() => {
    setActiveIndex(0);
    setIsCoverTurned(false);
  }, [total]);

  // Continuously loop 01 -> 02 -> ... -> N -> 01 unless paused or user hovers a book directly
  useEffect(() => {
    if (reducedMotion || !autoPlay || isRackHovered || total <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setIsCoverTurned(false);
      setActiveIndex((prev) => (prev + 1) % total);
    }, 3600);

    return () => window.clearInterval(timer);
  }, [autoPlay, isRackHovered, total, reducedMotion]);

  // Smoothly keep the active volume centered in the shelf rack (and scroll smoothly back to start on Vol 01)
  useEffect(() => {
    const rack = rackRef.current;
    if (!rack) return;

    if (safeIndex === 0) {
      rack.scrollTo({
        left: 0,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
      return;
    }

    const activeBtn = rack.children[safeIndex] as HTMLElement | undefined;
    if (!activeBtn) return;

    const targetLeft =
      activeBtn.offsetLeft - rack.clientWidth / 2 + activeBtn.clientWidth / 2;
    rack.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [safeIndex, reducedMotion]);

  if (!activeProject) return null;

  const stepVolume = (delta: 1 | -1) => {
    setIsCoverTurned(false);
    setActiveIndex((prev) => (prev + delta + total) % total);
  };

  const selectVolume = (idx: number) => {
    if (idx === safeIndex) {
      setIsCoverTurned((prev) => !prev);
    } else {
      setIsCoverTurned(false);
      setActiveIndex(idx);
    }
  };

  return (
    <div className="bookshelf-wrapper">
      <div className="bookshelf-header">
        <span className="eyebrow">
          <BookOpen size={13} aria-hidden="true" />
          <span>3D Project Bookshelf // Volumes auto-turn or step manually</span>
        </span>

        <div className="bookshelf-controls">
          <button
            type="button"
            className="bookshelf-ctrl-btn"
            onClick={() => stepVolume(-1)}
            aria-label="Previous project volume"
          >
            <ChevronLeft size={13} aria-hidden="true" />
            <span>Prev</span>
          </button>

          <span className="mono-label" style={{ paddingInline: '0.35rem' }}>
            {String(safeIndex + 1).padStart(2, '0')} /{' '}
            {String(total).padStart(2, '0')}
          </span>

          <button
            type="button"
            className="bookshelf-ctrl-btn"
            onClick={() => stepVolume(1)}
            aria-label="Next project volume"
          >
            <span>Next</span>
            <ChevronRight size={13} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={`bookshelf-ctrl-btn ${
              isCoverTurned ? 'bookshelf-ctrl-btn--active' : ''
            }`}
            onClick={() => setIsCoverTurned((prev) => !prev)}
            aria-pressed={isCoverTurned}
          >
            <RotateCw size={12} aria-hidden="true" />
            <span>Turn Cover</span>
          </button>

          <button
            type="button"
            className={`bookshelf-ctrl-btn ${
              autoPlay ? 'bookshelf-ctrl-btn--active' : ''
            }`}
            onClick={() => setAutoPlay((prev) => !prev)}
            aria-pressed={autoPlay}
          >
            {autoPlay ? (
              <>
                <Pause size={12} aria-hidden="true" />
                <span>Auto</span>
              </>
            ) : (
              <>
                <Play size={12} aria-hidden="true" />
                <span>Paused</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="bookshelf-stage">
        {/* 3D Bookshelf Rack — pauses only when cursor is directly over the books */}
        <div
          ref={rackRef}
          className="bookshelf-rack"
          role="listbox"
          aria-label="3D Project Bookshelf"
          onMouseEnter={() => setIsRackHovered(true)}
          onMouseLeave={() => setIsRackHovered(false)}
        >
          {projects.map((project, idx) => {
            const isActive = idx === safeIndex;
            const isWip = project.stage !== 'published';

            return (
              <button
                key={project.slug}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => selectVolume(idx)}
                className={`book-slot ${isActive ? 'book-slot--active' : ''} ${
                  isActive && isCoverTurned ? 'book-slot--turned' : ''
                }`}
                aria-label={`${project.title} — ${project.category}`}
              >
                <span className="book-3d__body">
                  {/* Book Spine */}
                  <span className="book-3d__spine">
                    <span className="book-3d__spine-index">{project.index}</span>
                    <span className="book-3d__spine-title">{project.title}</span>
                    <span
                      className={`book-3d__spine-dot ${
                        isWip ? 'book-3d__spine-dot--wip' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </span>

                  {/* 3D Turned Front Cover */}
                  <span className="book-3d__cover">
                    {project.coverMedia?.type === 'image' && (
                      <img
                        src={project.coverMedia.src}
                        alt=""
                        className="book-3d__cover-img"
                        loading="lazy"
                      />
                    )}
                    <span className="book-3d__cover-scrim">
                      <span
                        className="mono-label"
                        style={{ color: 'var(--accent)' }}
                      >
                        VOL {project.index} // {project.stageBadge}
                      </span>
                      <div>
                        <div className="book-3d__cover-title">
                          {project.title}
                        </div>
                        <span
                          className="mono-label"
                          style={{
                            display: 'block',
                            marginTop: '0.35rem',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          {project.category}
                        </span>
                      </div>
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Book Detail Inspector */}
        <div className="bookshelf-inspector" aria-live="polite">
          <div className="bookshelf-inspector__top">
            <div className="project-row__meta">
              <span className="mono-label">VOLUME {activeProject.index}</span>
              <span aria-hidden="true">/</span>
              <span
                className={`project-stage-badge ${
                  activeProject.stage !== 'published'
                    ? 'project-stage-badge--wip'
                    : ''
                }`}
              >
                {activeProject.stageBadge}
              </span>
            </div>
          </div>

          <h3 className="bookshelf-inspector__title">{activeProject.title}</h3>
          <p className="bookshelf-inspector__desc">
            {activeProject.shortDescription}
          </p>

          <ul className="project-row__tags" aria-label="Technologies">
            {activeProject.technologies.map((tech) => (
              <li key={tech} className="project-tag">
                {tech}
              </li>
            ))}
          </ul>

          <div className="project-row__actions">
            {activeProject.interactiveDemo && onJumpToInteractive && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => onJumpToInteractive(activeProject.slug)}
              >
                <ArrowDown size={15} aria-hidden="true" />
                <span>Interactive Demo</span>
              </button>
            )}

            <Link
              to={`/work/${activeProject.slug}`}
              className={
                activeProject.interactiveDemo ? 'btn-secondary' : 'btn-primary'
              }
            >
              <Layers size={15} aria-hidden="true" />
              <span>Case Study</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>

            {activeProject.previewUrl && (
              <a
                href={activeProject.previewUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                <Globe size={15} aria-hidden="true" />
                <span>Live</span>
              </a>
            )}

            {activeProject.repositoryUrl && (
              <a
                href={activeProject.repositoryUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                <Code2 size={15} aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
          </div>

          {!reducedMotion && autoPlay && total > 1 && (
            <div className="bookshelf-progress" aria-hidden="true">
              <div
                key={safeIndex}
                className={`bookshelf-progress__fill ${
                  isRackHovered ? 'bookshelf-progress__fill--paused' : ''
                }`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
