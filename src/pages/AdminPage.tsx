import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Inbox,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Webhook,
} from 'lucide-react';
import { siteConfig } from '@/config/siteConfig';
import { useAvailability } from '@/context/AvailabilityContext';
import {
  PortfolioLeadRow,
  SupabaseSession,
  fetchPortfolioLeads,
  getSupabaseConfig,
  signInWithPassword,
  signOutSupabase,
  updatePortfolioLeadStatus,
  verifyOrRefreshSession,
} from '@/lib/supabaseClient';
import './AdminPage.css';

interface ApiLeadChannelStatus {
  geminiConfigured?: boolean;
  telegramConfigured?: boolean;
  web3formsConfigured?: boolean;
  appsScriptConfigured?: boolean;
  supabaseConfigured?: boolean;
}

function formatLeadDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getContactHref(contact: string): string | null {
  const trimmed = contact.trim();
  if (trimmed.includes('@')) {
    return `mailto:${trimmed}`;
  }
  const digits = trimmed.replace(/[^\d]/g, '');
  if (digits.length >= 8) {
    return `https://wa.me/${digits}`;
  }
  return null;
}

export function AdminPage() {
  const {
    availability,
    saveLocalOverride,
    clearLocalOverride,
    saveToSupabase,
  } = useAvailability();

  const supabaseConfig = getSupabaseConfig();
  const whatsappEnv = (import.meta.env.VITE_WHATSAPP_NUMBER || '').trim();

  // Auth gate state
  const [session, setSession] = useState<SupabaseSession | null>(null);
  const [checkingSession, setCheckingSession] = useState<boolean>(
    supabaseConfig.configured
  );
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Availability form state
  const [active, setActive] = useState(availability.active);
  const [statement, setStatement] = useState(availability.statement);
  const [responseNote, setResponseNote] = useState(availability.responseNote);
  const [dirty, setDirty] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    text: string;
    tone: 'neutral' | 'success' | 'error';
  } | null>(null);
  const [saving, setSaving] = useState(false);

  // Client lead history state
  const [leads, setLeads] = useState<PortfolioLeadRow[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsError, setLeadsError] = useState<string | null>(null);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);

  // Server webhook channel flags (from GET /api/lead when deployed on Vercel)
  const [serverChannels, setServerChannels] =
    useState<ApiLeadChannelStatus | null>(null);

  useEffect(() => {
    if (!dirty) {
      setActive(availability.active);
      setStatement(availability.statement);
      setResponseNote(availability.responseNote);
    }
  }, [
    availability.active,
    availability.statement,
    availability.responseNote,
    dirty,
  ]);

  useEffect(() => {
    if (!supabaseConfig.configured) {
      setCheckingSession(false);
      return;
    }

    let cancelled = false;
    verifyOrRefreshSession()
      .then((verified) => {
        if (!cancelled) {
          setSession(verified);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCheckingSession(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [supabaseConfig.configured]);

  const loadLeads = useCallback(async (accessToken: string) => {
    setLeadsLoading(true);
    setLeadsError(null);
    const result = await fetchPortfolioLeads(accessToken);
    setLeadsLoading(false);

    if (result.ok) {
      setLeads(result.leads);
    } else {
      setLeadsError(result.error);
    }
  }, []);

  useEffect(() => {
    if (supabaseConfig.configured && session?.access_token) {
      void loadLeads(session.access_token);
    }
  }, [supabaseConfig.configured, session?.access_token, loadLeads]);

  useEffect(() => {
    let cancelled = false;
    const loadServerChannels = async () => {
      try {
        const res = await fetch('/api/lead', { cache: 'no-store' });
        if (!res.ok) return;
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return;
        const data = (await res.json()) as {
          channels?: ApiLeadChannelStatus;
        };
        if (!cancelled && data.channels) {
          setServerChannels(data.channels);
        }
      } catch {
        // Local Vite dev does not serve /api/lead
      }
    };
    void loadServerChannels();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);

    const result = await signInWithPassword(loginEmail, loginPassword);
    setLoggingIn(false);

    if (!result.ok) {
      setLoginError(result.error);
      return;
    }

    setSession(result.session);
    setLoginPassword('');
  };

  const handleSignOut = async () => {
    await signOutSupabase(session?.access_token);
    setSession(null);
    setLeads([]);
    setLeadsError(null);
    setStatusMsg(null);
  };

  const handleSaveLiveOrPreview = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (supabaseConfig.configured && session?.access_token) {
      setSaving(true);
      const result = await saveToSupabase(
        { active, statement, responseNote },
        session.access_token
      );
      setSaving(false);

      if (result.ok) {
        setDirty(false);
        setStatusMsg({
          text: 'Saved to Supabase portfolio_settings (id=default). All visitors now see this live status.',
          tone: 'success',
        });
      } else {
        setStatusMsg({
          text: result.error || 'Could not update Supabase portfolio_settings.',
          tone: 'error',
        });
      }
      return;
    }

    saveLocalOverride({ active, statement, responseNote });
    setDirty(false);
    setStatusMsg({
      text: 'Saved preview override in this browser (localStorage). Configure Supabase env vars for global persistence.',
      tone: 'success',
    });
  };

  const handleSaveLocal = () => {
    saveLocalOverride({ active, statement, responseNote });
    setDirty(false);
    setStatusMsg({
      text: 'Saved preview override in this browser. Save to Supabase to publish globally.',
      tone: 'neutral',
    });
  };

  const handleReset = () => {
    clearLocalOverride();
    setDirty(false);
    setStatusMsg({
      text: 'Cleared browser override and synced back to live/default status.',
      tone: 'neutral',
    });
  };

  const handleLeadStatusChange = async (leadId: string, nextStatus: string) => {
    if (!session?.access_token) return;
    setUpdatingLeadId(leadId);
    const result = await updatePortfolioLeadStatus(
      session.access_token,
      leadId,
      nextStatus
    );
    setUpdatingLeadId(null);

    if (result.ok) {
      setLeads((prev) =>
        prev.map((item) =>
          item.id === leadId ? { ...item, status: nextStatus } : item
        )
      );
    } else {
      setLeadsError(result.error);
    }
  };

  const isAuthenticated = Boolean(session?.access_token);
  const showLoginGate = supabaseConfig.configured && !isAuthenticated;

  return (
    <main className="admin-page">
      <div className="container">
        <div className="admin-shell">
          <div className="admin-topbar">
            <Link to="/" className="case-study__back">
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Back to Portfolio</span>
            </Link>

            <div className="admin-session-bar">
              {supabaseConfig.configured ? (
                isAuthenticated ? (
                  <>
                    <span className="admin-badge admin-badge--accent">
                      <ShieldCheck size={13} aria-hidden="true" />
                      <span>{session?.user.email || 'Authenticated'}</span>
                    </span>
                    <button
                      type="button"
                      className="btn-secondary admin-btn-compact"
                      onClick={handleSignOut}
                    >
                      <LogOut size={13} aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <span className="admin-badge">
                    <Lock size={13} aria-hidden="true" />
                    <span>Supabase Auth Gate</span>
                  </span>
                )
              ) : (
                <span className="admin-badge admin-badge--warn">
                  <AlertTriangle size={13} aria-hidden="true" />
                  <span>Local Preview Mode</span>
                </span>
              )}
            </div>
          </div>

          {checkingSession ? (
            <section className="admin-card admin-login-card" aria-busy="true">
              <div className="admin-header">
                <span className="eyebrow">
                  <Lock size={13} aria-hidden="true" />
                  <span>Verifying Session // /admin</span>
                </span>
                <h1 className="admin-title">Checking Admin Session…</h1>
                <p className="admin-desc">
                  Validating your stored Supabase Auth session.
                </p>
              </div>
            </section>
          ) : showLoginGate ? (
            <form
              className="admin-card admin-login-card"
              onSubmit={handleLogin}
            >
              <div className="admin-header">
                <span className="eyebrow">
                  <Lock size={13} aria-hidden="true" />
                  <span>Owner Login Gate // /admin</span>
                </span>
                <h1 className="admin-title">Portfolio Admin Sign In</h1>
                <p className="admin-desc">
                  Sign in with your Supabase Auth email and password to manage
                  live availability and inspect client leads.
                </p>
              </div>

              <label className="admin-field">
                <span className="mono-label">Admin Email</span>
                <input
                  type="email"
                  className="admin-input"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="jeevasridhar80@gmail.com"
                  autoComplete="email"
                  required
                />
              </label>

              <label className="admin-field">
                <span className="mono-label">Password</span>
                <input
                  type="password"
                  className="admin-input"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your Supabase Auth password"
                  autoComplete="current-password"
                  required
                />
              </label>

              {loginError && (
                <div
                  className="admin-feedback admin-feedback--error"
                  role="alert"
                >
                  {loginError}
                </div>
              )}

              <div className="admin-actions">
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loggingIn}
                >
                  <LogIn size={15} aria-hidden="true" />
                  <span>{loggingIn ? 'Signing In…' : 'Sign In to Admin'}</span>
                </button>
              </div>

              <div className="admin-note-box">
                <span className="mono-label" style={{ color: 'var(--ink-primary)' }}>
                  First-Time Setup
                </span>
                <p>
                  Run <code>supabase/schema.sql</code> in your Supabase SQL
                  Editor and create your owner account under{' '}
                  <strong>Authentication → Users → Add User</strong>.
                </p>
              </div>
            </form>
          ) : (
            <>
              {!supabaseConfig.configured && (
                <div className="admin-preview-banner" role="note">
                  <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Local Preview Mode active:</strong>{' '}
                    <code>VITE_SUPABASE_URL</code> and{' '}
                    <code>VITE_SUPABASE_ANON_KEY</code> are not set in your
                    environment yet. You can preview availability changes in this
                    browser via <code>localStorage</code>; add the Supabase env
                    vars to enable Email/Password login, global{' '}
                    <code>portfolio_settings</code> persistence, and live{' '}
                    <code>portfolio_leads</code> history.
                  </div>
                </div>
              )}

              {/* 1. Live Availability Settings */}
              <form className="admin-card" onSubmit={handleSaveLiveOrPreview}>
                <div className="admin-header">
                  <div className="admin-header-row">
                    <div>
                      <span className="eyebrow">
                        <Database size={13} aria-hidden="true" />
                        <span>Owner Availability Control // /admin</span>
                      </span>
                      <h1 className="admin-title" style={{ marginTop: '0.5rem' }}>
                        Availability &amp; Project Status
                      </h1>
                    </div>
                    <span
                      className={`admin-badge ${
                        availability.source === 'supabase'
                          ? 'admin-badge--accent'
                          : ''
                      }`}
                    >
                      Source: {availability.source || 'default'}
                    </span>
                  </div>
                  <p className="admin-desc">
                    Control whether your portfolio displays you as open for new
                    client projects or currently booked across the Hero, Contact,
                    and Concierge sections.
                  </p>
                </div>

                <div
                  className="admin-toggle-group"
                  role="radiogroup"
                  aria-label="Availability state"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setActive(true);
                      setStatement(
                        'Open for Software Engineering roles, freelance builds & creative product collaborations.'
                      );
                      setDirty(true);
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
                      setDirty(true);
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
                    onChange={(e) => {
                      setStatement(e.target.value);
                      setDirty(true);
                    }}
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
                    onChange={(e) => {
                      setResponseNote(e.target.value);
                      setDirty(true);
                    }}
                    maxLength={140}
                    required
                  />
                </label>

                <div className="admin-actions">
                  <button type="submit" className="btn-primary" disabled={saving}>
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>
                      {saving
                        ? 'Saving…'
                        : supabaseConfig.configured
                          ? 'Save to Supabase (Live)'
                          : 'Save Preview in Browser'}
                    </span>
                  </button>

                  {supabaseConfig.configured && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleSaveLocal}
                    >
                      <Save size={15} aria-hidden="true" />
                      <span>Preview in This Browser</span>
                    </button>
                  )}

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
                  <div
                    className={`admin-feedback ${
                      statusMsg.tone === 'error'
                        ? 'admin-feedback--error'
                        : statusMsg.tone === 'success'
                          ? 'admin-feedback--success'
                          : ''
                    }`}
                    role="status"
                  >
                    {statusMsg.text}
                  </div>
                )}
              </form>

              {/* 2. Client Lead History */}
              <section className="admin-card" aria-labelledby="leads-heading">
                <div className="admin-header">
                  <div className="admin-header-row">
                    <div>
                      <span className="eyebrow">
                        <Inbox size={13} aria-hidden="true" />
                        <span>Supabase // portfolio_leads</span>
                      </span>
                      <h2
                        id="leads-heading"
                        className="admin-subtitle"
                        style={{ marginTop: '0.5rem' }}
                      >
                        Client Lead History ({leads.length})
                      </h2>
                    </div>

                    {supabaseConfig.configured && session?.access_token && (
                      <button
                        type="button"
                        className="btn-secondary admin-btn-compact"
                        onClick={() => void loadLeads(session.access_token)}
                        disabled={leadsLoading}
                      >
                        <RefreshCw size={13} aria-hidden="true" />
                        <span>{leadsLoading ? 'Refreshing…' : 'Refresh Leads'}</span>
                      </button>
                    )}
                  </div>
                  <p className="admin-desc">
                    Newest inquiries submitted through the portfolio concierge and{' '}
                    <code>/api/lead</code> endpoint.
                  </p>
                </div>

                {!supabaseConfig.configured ? (
                  <div className="admin-note-box">
                    <span className="mono-label" style={{ color: 'var(--ink-primary)' }}>
                      Waiting for Supabase Connection
                    </span>
                    <p>
                      Set <code>VITE_SUPABASE_URL</code> and{' '}
                      <code>VITE_SUPABASE_ANON_KEY</code> and execute{' '}
                      <code>supabase/schema.sql</code> to inspect live client
                      leads from <code>portfolio_leads</code> here.
                    </p>
                  </div>
                ) : leadsError ? (
                  <div
                    className="admin-feedback admin-feedback--error"
                    role="alert"
                  >
                    {leadsError} — Ensure <code>supabase/schema.sql</code> has
                    been applied with authenticated SELECT/UPDATE RLS policies.
                  </div>
                ) : leadsLoading && leads.length === 0 ? (
                  <div className="admin-feedback">Loading client leads…</div>
                ) : leads.length === 0 ? (
                  <div className="admin-note-box">
                    <span className="mono-label" style={{ color: 'var(--ink-primary)' }}>
                      No Leads Recorded Yet
                    </span>
                    <p>
                      New briefs submitted through the Concierge Assistant will
                      appear here automatically, ordered newest first.
                    </p>
                  </div>
                ) : (
                  <div className="admin-leads-list">
                    {leads.map((lead, idx) => {
                      const contactHref = getContactHref(lead.contact);
                      const isExternalContact = Boolean(
                        contactHref && contactHref.startsWith('https://')
                      );
                      const rowKey = lead.id || `${lead.created_at}-${idx}`;

                      return (
                        <article key={rowKey} className="admin-lead-card">
                          <div className="admin-lead-top">
                            <div className="admin-lead-identity">
                              <span className="admin-lead-name">{lead.name}</span>
                              {contactHref ? (
                                <a
                                  href={contactHref}
                                  target={isExternalContact ? '_blank' : undefined}
                                  rel={isExternalContact ? 'noreferrer' : undefined}
                                  className="admin-lead-contact"
                                >
                                  {lead.contact}
                                </a>
                              ) : (
                                <span className="admin-lead-contact">
                                  {lead.contact}
                                </span>
                              )}
                            </div>

                            <div className="admin-lead-meta">
                              <span className="admin-badge admin-badge--accent">
                                {lead.project_type}
                              </span>
                              <span className="admin-badge">{lead.timeline}</span>
                            </div>
                          </div>

                          <p className="admin-lead-details">{lead.details}</p>

                          <div className="admin-lead-footer">
                            <span
                              className="mono-label"
                              style={{ color: 'var(--ink-muted)' }}
                            >
                              {formatLeadDate(lead.created_at)}
                            </span>

                            {lead.id && (
                              <label
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.5rem',
                                }}
                              >
                                <span
                                  className="mono-label"
                                  style={{ color: 'var(--ink-muted)' }}
                                >
                                  Status
                                </span>
                                <select
                                  className="admin-select"
                                  value={lead.status || 'new'}
                                  disabled={updatingLeadId === lead.id}
                                  onChange={(e) =>
                                    void handleLeadStatusChange(
                                      lead.id!,
                                      e.target.value
                                    )
                                  }
                                >
                                  <option value="new">New</option>
                                  <option value="contacted">Contacted</option>
                                  <option value="booked">Booked</option>
                                  <option value="archived">Archived</option>
                                </select>
                              </label>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 3. Free Integrations Setup Guide */}
              <section
                className="admin-card"
                aria-labelledby="integrations-heading"
              >
                <div className="admin-header">
                  <span className="eyebrow">
                    <Webhook size={13} aria-hidden="true" />
                    <span>Zero-Cost Stack // Integrations</span>
                  </span>
                  <h2 id="integrations-heading" className="admin-subtitle">
                    Free Integrations Setup Guide
                  </h2>
                  <p className="admin-desc">
                    Live configuration checklist for your $0 portfolio backend:
                    Supabase Auth + Postgres, WhatsApp direct hand-off, and
                    serverless lead webhooks.
                  </p>
                </div>

                <div className="admin-integrations-grid">
                  <div className="admin-integration-item">
                    <div className="admin-integration-head">
                      <span className="admin-integration-title">
                        Supabase Auth &amp; Postgres
                      </span>
                      <span
                        className={`admin-badge ${
                          supabaseConfig.configured
                            ? 'admin-badge--accent'
                            : 'admin-badge--warn'
                        }`}
                      >
                        {supabaseConfig.configured ? 'Configured' : 'Not Set'}
                      </span>
                    </div>
                    <p className="admin-integration-copy">
                      Powers /admin Email/Password login, live{' '}
                      <code>portfolio_settings</code>, and{' '}
                      <code>portfolio_leads</code> history.
                    </p>
                    <span className="admin-integration-env">
                      VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY
                    </span>
                  </div>

                  <div className="admin-integration-item">
                    <div className="admin-integration-head">
                      <span className="admin-integration-title">
                        WhatsApp &amp; Direct Call
                      </span>
                      <span className="admin-badge admin-badge--accent">
                        {whatsappEnv ? 'Env Configured' : 'Default Active'}
                      </span>
                    </div>
                    <p className="admin-integration-copy">
                      Active number: <strong>{siteConfig.contact.phone}</strong>{' '}
                      (<code>{siteConfig.contact.whatsappUrl}</code>). Set env
                      var to override without editing code.
                    </p>
                    <span className="admin-integration-env">
                      VITE_WHATSAPP_NUMBER={whatsappEnv || siteConfig.contact.whatsappNumber}
                    </span>
                  </div>

                  <div className="admin-integration-item">
                    <div className="admin-integration-head">
                      <span className="admin-integration-title">
                        Telegram Bot &amp; Web3Forms
                      </span>
                      <span
                        className={`admin-badge ${
                          serverChannels?.telegramConfigured ||
                          serverChannels?.web3formsConfigured
                            ? 'admin-badge--accent'
                            : ''
                        }`}
                      >
                        {serverChannels
                          ? serverChannels.telegramConfigured ||
                            serverChannels.web3formsConfigured
                            ? 'Active'
                            : 'Optional / Unset'
                          : 'Vercel Env'}
                      </span>
                    </div>
                    <p className="admin-integration-copy">
                      Instant mobile push via Telegram Bot API and zero-cost
                      email delivery to{' '}
                      <code>{siteConfig.contact.email}</code> via Web3Forms.
                    </p>
                    <span className="admin-integration-env">
                      TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, WEB3FORMS_ACCESS_KEY
                    </span>
                  </div>

                  <div className="admin-integration-item">
                    <div className="admin-integration-head">
                      <span className="admin-integration-title">
                        Google Apps Script &amp; Gemini
                      </span>
                      <span
                        className={`admin-badge ${
                          serverChannels?.appsScriptConfigured ||
                          serverChannels?.geminiConfigured
                            ? 'admin-badge--accent'
                            : ''
                        }`}
                      >
                        {serverChannels
                          ? serverChannels.appsScriptConfigured ||
                            serverChannels.geminiConfigured
                            ? 'Active'
                            : 'Optional / Unset'
                          : 'Vercel Env'}
                      </span>
                    </div>
                    <p className="admin-integration-copy">
                      Logs leads to Google Sheets with auto-reply via{' '}
                      <code>docs/google-apps-script.gs</code>, plus optional{' '}
                      <code>gemini-2.0-flash</code> replies.
                    </p>
                    <span className="admin-integration-env">
                      GOOGLE_APPS_SCRIPT_URL, GEMINI_API_KEY
                    </span>
                  </div>
                </div>

                <div className="admin-note-box">
                  <span className="mono-label" style={{ color: 'var(--ink-primary)' }}>
                    Quick Setup Steps
                  </span>
                  <p>
                    1. Create a free Supabase project and execute{' '}
                    <code>supabase/schema.sql</code> in the SQL Editor.
                  </p>
                  <p>
                    2. Add your owner login under Supabase{' '}
                    <strong>Authentication → Users → Add User</strong>.
                  </p>
                  <p>
                    3. Add <code>VITE_SUPABASE_URL</code>,{' '}
                    <code>VITE_SUPABASE_ANON_KEY</code>,{' '}
                    <code>VITE_WHATSAPP_NUMBER</code>, and your chosen webhook
                    keys in <code>.env.local</code> / Vercel Environment
                    Variables.
                  </p>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
