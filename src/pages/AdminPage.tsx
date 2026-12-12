import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, RotateCcw, Save } from 'lucide-react';
import { useAvailability } from '@/context/AvailabilityContext';
import './AdminPage.css';

export function AdminPage() {
  const {
    availability,
    saveLocalOverride,
    clearLocalOverride,
    publishToVercel,
  } = useAvailability();

  const [active, setActive] = useState(availability.active);
  const [statement, setStatement] = useState(availability.statement);
  const [responseNote, setResponseNote] = useState(availability.responseNote);
  const [passcode, setPasscode] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePublishCloud = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    const result = await publishToVercel(
      { active, statement, responseNote },
      passcode
    );
    setSaving(false);

    if (result.ok) {
      setStatusMsg(
        'Published globally to Vercel Edge Config. All visitors now see this status.'
      );
      setPasscode('');
    } else {
      setStatusMsg(result.error || 'Could not publish to Vercel.');
    }
  };

  const handleSaveLocal = () => {
    saveLocalOverride({ active, statement, responseNote });
    setStatusMsg(
      'Saved preview override in this browser. Use "Publish Live to Vercel" to update for all visitors.'
    );
  };

  const handleReset = () => {
    clearLocalOverride();
    setStatusMsg('Cleared browser override and synced back to default config.');
  };

  return (
    <main className="admin-page">
      <div className="container">
        <div style={{ maxWidth: 760, marginInline: 'auto', marginBottom: '1.5rem' }}>
          <Link to="/" className="case-study__back">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>
        </div>

        <form className="admin-card" onSubmit={handlePublishCloud}>
          <div className="admin-header">
            <span className="eyebrow">
              <Lock size={13} aria-hidden="true" />
              <span>Owner Availability Control // /admin</span>
            </span>
            <h1 className="admin-title">Availability &amp; Project Status</h1>
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
              Control whether your portfolio displays you as open for new client
              projects or currently booked across the Hero and Contact sections.
            </p>
          </div>

          <div className="admin-toggle-group" role="radiogroup" aria-label="Availability state">
            <button
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setActive(true);
                setStatement(
                  'Open for Software Engineering roles, freelance builds & creative product collaborations.'
                );
              }}
              className={`admin-toggle-btn ${
                active ? 'admin-toggle-btn--active' : ''
              }`}
            >
              <span className="mono-label" style={{ color: 'var(--accent)' }}>
                STATUS: AVAILABLE
              </span>
              <strong>Open for New Projects</strong>
              <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                Displays active signal dot and invites project inquiries.
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={!active}
              onClick={() => {
                setActive(false);
                setStatement(
                  'Currently booked on active builds — inquiries queued for upcoming availability.'
                );
              }}
              className={`admin-toggle-btn ${
                !active ? 'admin-toggle-btn--booked' : ''
              }`}
            >
              <span className="mono-label" style={{ color: '#fbbf24' }}>
                STATUS: BOOKED
              </span>
              <strong>Unavailable / At Capacity</strong>
              <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                Switches indicator to amber and notifies visitors of current capacity.
              </span>
            </button>
          </div>

          <label className="admin-field">
            <span className="mono-label">Public Availability Statement</span>
            <input
              type="text"
              className="admin-input"
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              maxLength={220}
              required
            />
          </label>

          <label className="admin-field">
            <span className="mono-label">Footer Response Note</span>
            <input
              type="text"
              className="admin-input"
              value={responseNote}
              onChange={(e) => setResponseNote(e.target.value)}
              maxLength={140}
              required
            />
          </label>

          <label className="admin-field">
            <span className="mono-label">Admin Passcode (for global Vercel update)</span>
            <input
              type="password"
              className="admin-input"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter ADMIN_PASSCODE set in Vercel Environment Variables"
            />
          </label>

          <div className="admin-actions">
            <button type="submit" className="btn-primary" disabled={saving}>
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>
                {saving ? 'Publishing…' : 'Publish Live to Vercel'}
              </span>
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={handleSaveLocal}
            >
              <Save size={15} aria-hidden="true" />
              <span>Preview in This Browser</span>
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={handleReset}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Reset Preview</span>
            </button>
          </div>

          {statusMsg && (
            <div className="admin-feedback" role="status">
              {statusMsg}
            </div>
          )}

          <div className="admin-note-box">
            <span className="mono-label" style={{ color: 'var(--ink-primary)' }}>
              Vercel Global Persistence Setup
            </span>
            <p>
              Edge Config (<code>portfolio-availability</code>) is already wired
              to your Vercel project. To enable instant global updates from this
              page without redeploying, add two environment variables in Vercel
              Project Settings → Environment Variables:
            </p>
            <code>ADMIN_PASSCODE = your-chosen-secret-pin</code>
            <code>VERCEL_API_TOKEN = your-vercel-account-token</code>
          </div>
        </form>
      </div>
    </main>
  );
}
