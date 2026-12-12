import { Suspense, lazy, useState } from 'react';
import { Play, Power } from 'lucide-react';
import { PlaygroundExperiment, experiments } from '@/data/experiments';
import './PlaygroundSection.css';

const VectorFieldStudy = lazy(
  () => import('@/components/playground/VectorFieldStudy')
);
const OrbitalLatticeStudy = lazy(
  () => import('@/components/playground/OrbitalLatticeStudy')
);
const KineticTypeStudy = lazy(
  () => import('@/components/playground/KineticTypeStudy')
);

function renderExperimentComponent(key: PlaygroundExperiment['componentKey']) {
  switch (key) {
    case 'vector-field':
      return <VectorFieldStudy />;
    case 'orbital-lattice':
      return <OrbitalLatticeStudy />;
    case 'kinetic-type':
      return <KineticTypeStudy />;
  }
}

export function PlaygroundSection() {
  const [activeExperiments, setActiveExperiments] = useState<Record<string, boolean>>({
    'harmonic-vector-field': true,
    'kinetic-type-grid': true,
  });

  const toggleExperiment = (id: string) => {
    setActiveExperiments((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="playground"
      className="section-shell"
      aria-labelledby="playground-heading"
    >
      <div className="container">
        <div className="playground__header">
          <div>
            <span className="eyebrow">04 // Lab & Motion Studies</span>
            <h2 id="playground-heading" className="playground__title">
              Interactive <span className="serif-italic">Playground</span>
            </h2>
          </div>

          <p className="playground__intro">
            A modular sandbox for shader sketches, WebGL studies, motion systems,
            and creative coding experiments. Heavy 3D modules stay dormant until
            launched so page performance remains instantaneous.
          </p>
        </div>

        <div className="playground__grid">
          {experiments.map((exp) => {
            const isActive = Boolean(activeExperiments[exp.id]);
            return (
              <article key={exp.id} className="experiment-card">
                <div className="experiment-card__stage">
                  {isActive ? (
                    <Suspense
                      fallback={
                        <div className="experiment-card__dormant">
                          <span className="mono-label">Loading study…</span>
                        </div>
                      }
                    >
                      {renderExperimentComponent(exp.componentKey)}
                    </Suspense>
                  ) : (
                    <div className="experiment-card__dormant">
                      <span className="mono-label">{exp.discipline}</span>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => toggleExperiment(exp.id)}
                      >
                        <Play size={14} aria-hidden="true" />
                        <span>Launch WebGL Study</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="experiment-card__body">
                  <div className="experiment-card__top">
                    <span className="mono-label">{exp.index}</span>
                    <button
                      type="button"
                      className="mono-label"
                      onClick={() => toggleExperiment(exp.id)}
                      aria-pressed={isActive}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        color: isActive ? 'var(--accent)' : 'var(--ink-secondary)',
                      }}
                    >
                      <Power size={12} aria-hidden="true" />
                      <span>{isActive ? 'Active' : 'Dormant'}</span>
                    </button>
                  </div>

                  <h3 className="experiment-card__title">{exp.title}</h3>
                  <p className="experiment-card__desc">{exp.description}</p>

                  <ul className="project-row__tags" aria-label="Experiment tags">
                    {exp.tags.map((tag) => (
                      <li key={tag} className="project-tag">
                        {tag}
                      </li>
                    ))}
                  </ul>

                  <p className="experiment-card__hint">{exp.interactiveHint}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
