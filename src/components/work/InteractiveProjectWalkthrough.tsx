import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Camera,
  Code2,
  Crosshair,
  Flame,
  Globe,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { PortfolioProject } from '@/data/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import './InteractiveProjectWalkthrough.css';

gsap.registerPlugin(ScrollTrigger);

const GARUDA_TARGETS = [
  { id: 1, x: 26, y: 38, label: 'Person #01', conf: 98, kind: 'person' },
  { id: 2, x: 46, y: 60, label: 'Person #02', conf: 94, kind: 'person' },
  { id: 3, x: 70, y: 34, label: 'Person #03', conf: 99, kind: 'person' },
  { id: 4, x: 75, y: 72, label: 'Vehicle #04', conf: 89, kind: 'vehicle' },
] as const;

type GarudaView = 'flood-video' | 'thermal-video' | 'yolo-screenshot' | 'diagram';

function GarudaInteractiveStage({
  activeStep,
  reducedMotion,
}: {
  activeStep: number;
  reducedMotion: boolean;
}) {
  const [view, setView] = useState<GarudaView>('flood-video');
  const [minConf, setMinConf] = useState(88);

  useEffect(() => {
    if (activeStep === 0) setView('flood-video');
    else if (activeStep === 1) setView('thermal-video');
    else if (activeStep === 2) setView('diagram');
  }, [activeStep]);

  const visible = GARUDA_TARGETS.filter((t) => t.conf >= minConf);

  return (
    <div className="sim-frame">
      <div className="sim-frame__bar">
        <span className="sim-frame__title">
          <Crosshair size={14} aria-hidden="true" />
          <span>GARUDA UAV · YOLOv8 TELEMETRY</span>
        </span>
        <div className="sim-frame__controls">
          <button
            type="button"
            className={`sim-chip ${view === 'flood-video' ? 'sim-chip--active' : ''}`}
            onClick={() => setView('flood-video')}
          >
            Flood Video
          </button>
          <button
            type="button"
            className={`sim-chip ${view === 'thermal-video' ? 'sim-chip--active' : ''}`}
            onClick={() => setView('thermal-video')}
          >
            <Flame size={11} style={{ display: 'inline', marginRight: 4 }} aria-hidden="true" />
            Thermal
          </button>
          <button
            type="button"
            className={`sim-chip ${view === 'yolo-screenshot' ? 'sim-chip--active' : ''}`}
            onClick={() => setView('yolo-screenshot')}
          >
            YOLOv8 Frame
          </button>
          <button
            type="button"
            className={`sim-chip ${view === 'diagram' ? 'sim-chip--active' : ''}`}
            onClick={() => setView('diagram')}
          >
            Architecture
          </button>
        </div>
      </div>

      <div className="sim-stage">
        <div
          className={`sim-media-box ${
            view === 'diagram' ? 'sim-media-box--contain' : ''
          }`}
        >
          {view === 'flood-video' &&
            (reducedMotion ? (
              <img
                src="/projects/garuda/detection-1.png"
                alt="PROJECT GARUDA optical flood detection output"
              />
            ) : (
              <video
                src="/projects/garuda/flood.webm"
                poster="/projects/garuda/detection-1.png"
                autoPlay
                muted
                loop
                playsInline
                aria-label="PROJECT GARUDA flood drone reconnaissance video"
              />
            ))}

          {view === 'thermal-video' &&
            (reducedMotion ? (
              <img
                src="/projects/garuda/detection-2.png"
                alt="PROJECT GARUDA YOLOv8 detection output"
              />
            ) : (
              <video
                src="/projects/garuda/thermal.mp4"
                poster="/projects/garuda/detection-2.png"
                autoPlay
                muted
                loop
                playsInline
                aria-label="PROJECT GARUDA thermal UAV video stream"
              />
            ))}

          {view === 'yolo-screenshot' && (
            <img
              src="/projects/garuda/detection-2.png"
              alt="PROJECT GARUDA YOLOv8 bounding box detection output"
            />
          )}

          {view === 'diagram' && (
            <img
              src="/projects/garuda/system-diagram.png"
              alt="PROJECT GARUDA system architecture diagram"
            />
          )}

          {view !== 'diagram' && (
            <div className="sim-media-overlay">
              <div className="sim-hud-row">
                <span className="sim-hud-pill">
                  {view === 'thermal-video' ? 'THERMAL UAV' : 'OPTICAL UAV'}
                </span>
                <span className="sim-hud-pill">YOLOv8s + tracker.py</span>
              </div>

              {!reducedMotion && view !== 'yolo-screenshot' && (
                <div className="garuda-radar-sweep" aria-hidden="true" />
              )}

              {view !== 'yolo-screenshot' &&
                visible.map((t) => (
                  <div
                    key={t.id}
                    className={`garuda-target ${
                      t.kind === 'person' ? 'garuda-target--alert' : ''
                    }`}
                    style={{ left: `${t.x}%`, top: `${t.y}%` }}
                  >
                    {t.label} · {t.conf}%
                  </div>
                ))}

              <div className="sim-hud-row">
                <span className="mono-label" style={{ color: 'var(--ink-primary)' }}>
                  TRACKED IDs: {visible.length}
                </span>
                <span className="mono-label" style={{ color: 'var(--accent)' }}>
                  BASE PAPER 2023 + GARUDA THESIS
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="sim-footer-bar">
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
            <span>CONFIDENCE &ge; {minConf}%</span>
            <input
              type="range"
              min={85}
              max={98}
              value={minConf}
              onChange={(e) => setMinConf(Number(e.target.value))}
              aria-label="Minimum YOLOv8 confidence threshold"
            />
          </label>
          <span>REAL REPO MEDIA · FLOOD &amp; THERMAL</span>
        </div>
      </div>
    </div>
  );
}

type AvoidAlert = 'nominal' | 'head-turn' | 'phone' | 'collusion';

function AvoidInteractiveStage({ activeStep }: { activeStep: number }) {
  const [state, setState] = useState<AvoidAlert>('nominal');

  useEffect(() => {
    if (activeStep === 0) setState('nominal');
    else if (activeStep === 1) setState('head-turn');
    else if (activeStep === 2) setState('phone');
  }, [activeStep]);

  const statusText: Record<
    AvoidAlert,
    { badge: string; log: string; alert: boolean }
  > = {
    nominal: {
      badge: 'FACEMESH LOCKED · NOMINAL',
      log: 'head_pose.py: PnP 6-landmark gaze aligned within monitor bounds.',
      alert: false,
    },
    'head-turn': {
      badge: 'WARNING · HEAD POSE DRIFT',
      log: 'head_pose.py: Yaw/pitch exceeded threshold; flagged to graph.py.',
      alert: true,
    },
    phone: {
      badge: 'ALERT · UNAUTHORIZED DEVICE',
      log: 'detection.py: Prohibited device signature intercepted in frame.',
      alert: true,
    },
    collusion: {
      badge: 'CRITICAL · AUDIO + SECONDARY FACE',
      log: 'audio.py + detection.py: Sound spike and secondary face detected.',
      alert: true,
    },
  };

  const current = statusText[state];

  return (
    <div className="sim-frame">
      <div className="sim-frame__bar">
        <span className="sim-frame__title">
          <Camera size={14} aria-hidden="true" />
          <span>AVOID MULTIMODAL SENTINEL</span>
        </span>

        <div className="sim-frame__controls">
          <button
            type="button"
            className={`sim-chip ${state === 'nominal' ? 'sim-chip--active' : ''}`}
            onClick={() => setState('nominal')}
          >
            <ShieldCheck size={11} style={{ display: 'inline', marginRight: 4 }} aria-hidden="true" />
            Nominal
          </button>
          <button
            type="button"
            className={`sim-chip ${state === 'head-turn' ? 'sim-chip--active' : ''}`}
            onClick={() => setState('head-turn')}
          >
            Head Pose
          </button>
          <button
            type="button"
            className={`sim-chip ${state === 'phone' ? 'sim-chip--active' : ''}`}
            onClick={() => setState('phone')}
          >
            <Smartphone size={11} style={{ display: 'inline', marginRight: 4 }} aria-hidden="true" />
            Device
          </button>
          <button
            type="button"
            className={`sim-chip ${state === 'collusion' ? 'sim-chip--active' : ''}`}
            onClick={() => setState('collusion')}
          >
            <Users size={11} style={{ display: 'inline', marginRight: 4 }} aria-hidden="true" />
            Audio/Collusion
          </button>
        </div>
      </div>

      <div className="sim-stage">
        <div className="sim-media-box" aria-label="AVOID AI proctoring monitor">
          <img
            src="/projects/avoid/cover.png"
            alt="AVOID proctoring system interface backdrop"
            className="avoid-backdrop"
          />

          <div className="avoid-hud-center">
            <div
              className={`avoid-reticle ${
                state === 'head-turn'
                  ? 'avoid-reticle--warning'
                  : state === 'phone' || state === 'collusion'
                    ? 'avoid-reticle--danger'
                    : ''
              }`}
            >
              {current.alert ? (
                <ShieldAlert size={24} color="#ff8e8e" aria-hidden="true" />
              ) : (
                <ShieldCheck size={24} color="#e8ff5a" aria-hidden="true" />
              )}
              <span className="mono-label" style={{ fontSize: '0.62rem' }}>
                {state.toUpperCase()}
              </span>
              <span className="mono-label" style={{ fontSize: '0.56rem', color: 'var(--ink-secondary)' }}>
                6-PT PNP MESH
              </span>
            </div>

            <div className="avoid-audio-bars" aria-hidden="true">
              {[0.1, 0.3, 0.5, 0.2, 0.6, 0.4].map((delay, i) => (
                <span
                  key={i}
                  className={`avoid-audio-bar ${
                    current.alert ? 'avoid-audio-bar--alert' : ''
                  }`}
                  style={{ animationDelay: `${delay}s` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="avoid-logs">
          <div className={`avoid-log-row ${current.alert ? 'avoid-log-row--alert' : ''}`}>
            {current.badge}
          </div>
          <div className="avoid-log-row">{current.log}</div>
        </div>
      </div>
    </div>
  );
}

type SscView = 'storefront' | 'cms' | 'live-frame';

function SSCollectionInteractiveStage({
  activeStep,
  previewUrl,
}: {
  activeStep: number;
  previewUrl?: string;
}) {
  const [view, setView] = useState<SscView>('storefront');

  useEffect(() => {
    if (activeStep === 0) setView('storefront');
    else if (activeStep === 1 || activeStep === 2) setView('cms');
  }, [activeStep]);

  return (
    <div className="sim-frame">
      <div className="sim-frame__bar">
        <span className="sim-frame__title">
          <Sparkles size={14} color="#e4c15a" aria-hidden="true" />
          <span>SS-COLLECTION · STOREFRONT &amp; CMS</span>
        </span>

        <div className="sim-frame__controls">
          <button
            type="button"
            className={`sim-chip ${view === 'storefront' ? 'sim-chip--active' : ''}`}
            onClick={() => setView('storefront')}
          >
            Visual Preview
          </button>
          <button
            type="button"
            className={`sim-chip ${view === 'cms' ? 'sim-chip--active' : ''}`}
            onClick={() => setView('cms')}
          >
            CMS &amp; Pipeline
          </button>
          {previewUrl && (
            <button
              type="button"
              className={`sim-chip ${view === 'live-frame' ? 'sim-chip--active' : ''}`}
              onClick={() => setView('live-frame')}
            >
              Embed Live Site
            </button>
          )}
        </div>
      </div>

      <div className="sim-stage">
        {view === 'live-frame' && previewUrl ? (
          <div className="ssc-iframe-wrap">
            <iframe
              src={previewUrl}
              title="SS-COLLECTION Live Production Storefront"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="sim-media-box">
            <img
              src="/projects/ss-collection/cover.png"
              alt="SS-COLLECTION storefront preview"
              style={{
                transform: view === 'cms' ? 'scale(1.06)' : 'scale(1)',
                filter: view === 'cms' ? 'blur(4px) brightness(0.65)' : 'none',
              }}
            />

            {view === 'storefront' ? (
              <div className="sim-media-overlay">
                <div className="sim-hud-row">
                  <span className="sim-hud-pill" style={{ borderColor: 'rgba(212,175,55,0.5)', color: '#e4c15a' }}>
                    LIVE PRODUCTION
                  </span>
                  <span className="sim-hud-pill">ss-collection.in</span>
                </div>
                <div className="sim-hud-row">
                  <span className="mono-label">React 18 · Redux Toolkit · Supabase</span>
                </div>
              </div>
            ) : (
              <div className="ssc-cms-overlay">
                <div className="ssc-panel">
                  <span className="mono-label" style={{ color: '#e4c15a' }}>
                    REALTIME ADMIN CMS
                  </span>
                  <p style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
                    3-level nested categories &amp; live inventory edits via Supabase WebSocket sync.
                  </p>
                </div>
                <div className="ssc-panel">
                  <span className="mono-label" style={{ color: '#e4c15a' }}>
                    IMAGE PREP PIPELINE
                  </span>
                  <p style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
                    In-browser admin cropper + Python (rembg, Pillow) background removal.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="sim-footer-bar">
          <span>OCT – DEC 2025 // FREELANCE &amp; FAMILY SHOP</span>
          {previewUrl && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                color: '#e4c15a',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span>Visit ss-collection.in</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function WalkthroughItem({ project }: { project: PortfolioProject }) {
  const [activeStep, setActiveStep] = useState(0);
  const cardRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !cardRef.current || !project.storySteps?.length) return;

    const ctx = gsap.context(() => {
      const stepEls = gsap.utils.toArray<HTMLElement>('[data-walkthrough-step]');
      stepEls.forEach((stepEl, idx) => {
        ScrollTrigger.create({
          trigger: stepEl,
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: () => setActiveStep(idx),
          onEnterBack: () => setActiveStep(idx),
        });
      });
    }, cardRef);

    return () => ctx.revert();
  }, [project.storySteps, reducedMotion]);

  if (!project.storySteps?.length || !project.interactiveDemo) return null;

  const isGold = project.interactiveDemo === 'ss-collection';

  return (
    <article
      id={`interactive-${project.slug}`}
      ref={cardRef}
      className="walkthrough-card"
    >
      <div className="walkthrough-card__narrative">
        <div className="walkthrough-card__header">
          <div className="project-row__meta">
            <span className="mono-label">{project.index}</span>
            <span aria-hidden="true">/</span>
            <span className="project-stage-badge">{project.stageBadge}</span>
          </div>
          <h3 className="walkthrough-card__title">{project.title}</h3>
          <p className="walkthrough-card__summary">{project.shortDescription}</p>
        </div>

        <div className="walkthrough-steps">
          {project.storySteps.map((step, idx) => (
            <button
              key={step.label}
              type="button"
              data-walkthrough-step
              onClick={() => setActiveStep(idx)}
              className={`walkthrough-step ${isGold ? 'walkthrough-step--gold' : ''} ${
                activeStep === idx ? 'walkthrough-step--active' : ''
              }`}
            >
              <span className="walkthrough-step__label">{step.label}</span>
              <div className="walkthrough-step__title">{step.title}</div>
              <p className="walkthrough-step__desc">{step.description}</p>
            </button>
          ))}
        </div>

        <div className="project-row__actions">
          <Link to={`/work/${project.slug}`} className="btn-primary">
            <Layers size={15} aria-hidden="true" />
            <span>Case Study &amp; Gallery</span>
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
              <span>Visit Live Site</span>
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
            </a>
          )}
        </div>
      </div>

      <div className="walkthrough-card__sticky">
        {project.interactiveDemo === 'ss-collection' && (
          <SSCollectionInteractiveStage
            activeStep={activeStep}
            previewUrl={project.previewUrl}
          />
        )}
        {project.interactiveDemo === 'garuda' && (
          <GarudaInteractiveStage
            activeStep={activeStep}
            reducedMotion={reducedMotion}
          />
        )}
        {project.interactiveDemo === 'avoid' && (
          <AvoidInteractiveStage activeStep={activeStep} />
        )}
      </div>
    </article>
  );
}

export function InteractiveProjectWalkthrough({
  featuredProjects,
}: {
  featuredProjects: PortfolioProject[];
}) {
  return (
    <div className="walkthrough-stack">
      {featuredProjects.map((project) => (
        <WalkthroughItem key={project.slug} project={project} />
      ))}
    </div>
  );
}
