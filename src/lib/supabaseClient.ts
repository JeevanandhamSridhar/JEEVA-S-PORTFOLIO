export interface SupabaseConfig {
  url: string;
  anonKey: string;
  configured: boolean;
}

export interface SupabaseUser {
  id: string;
  email?: string;
}

export interface SupabaseSession {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
  token_type?: string;
  user: SupabaseUser;
}

export interface PortfolioSettingsRow {
  id: string;
  active: boolean;
  statement: string;
  response_note: string;
  updated_at?: string;
}

export interface PortfolioLeadRow {
  id?: string;
  name: string;
  contact: string;
  project_type: string;
  timeline: string;
  details: string;
  status?: string;
  created_at: string;
}

const SESSION_STORAGE_KEY = 'jeeva_portfolio_supabase_session';

export function getSupabaseConfig(): SupabaseConfig {
  const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
  const url = rawUrl.replace(/\/+$/, '');
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().configured;
}

export function getStoredSession(): SupabaseSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SupabaseSession;
    if (!parsed?.access_token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: SupabaseSession | null): void {
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

interface AuthTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  expires_at?: number;
  token_type?: string;
  user?: SupabaseUser;
  error?: string;
  error_description?: string;
  msg?: string;
  message?: string;
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') return fallback;
  const record = payload as Record<string, unknown>;
  for (const key of ['error_description', 'msg', 'message', 'error']) {
    const val = record[key];
    if (typeof val === 'string' && val.trim()) {
      return val;
    }
  }
  return fallback;
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function normalizeSession(data: AuthTokenResponse): SupabaseSession | null {
  if (!data.access_token || !data.user?.id) return null;
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expiresAt =
    typeof data.expires_at === 'number'
      ? data.expires_at
      : typeof data.expires_in === 'number'
        ? nowSeconds + data.expires_in
        : undefined;

  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: expiresAt,
    token_type: data.token_type || 'bearer',
    user: {
      id: data.user.id,
      email: data.user.email,
    },
  };
}

export async function signInWithPassword(
  email: string,
  password: string
): Promise<{ ok: true; session: SupabaseSession } | { ok: false; error: string }> {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    return {
      ok: false,
      error: 'Supabase environment variables are not configured yet.',
    };
  }

  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: email.trim(), password }),
    });

    const payload = (await parseJsonSafe(res)) as AuthTokenResponse | null;
    if (!res.ok || !payload) {
      return {
        ok: false,
        error: extractErrorMessage(payload, 'Invalid email or password.'),
      };
    }

    const session = normalizeSession(payload);
    if (!session) {
      return { ok: false, error: 'Supabase did not return an active session.' };
    }

    saveStoredSession(session);
    return { ok: true, session };
  } catch {
    return {
      ok: false,
      error: 'Network error contacting Supabase Auth. Check VITE_SUPABASE_URL.',
    };
  }
}

export async function refreshSupabaseSession(
  refreshToken: string
): Promise<SupabaseSession | null> {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured || !refreshToken) return null;

  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!res.ok) {
      saveStoredSession(null);
      return null;
    }

    const payload = (await parseJsonSafe(res)) as AuthTokenResponse | null;
    const session = payload ? normalizeSession(payload) : null;
    saveStoredSession(session);
    return session;
  } catch {
    return null;
  }
}

export async function verifyOrRefreshSession(): Promise<SupabaseSession | null> {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) return null;

  const stored = getStoredSession();
  if (!stored) return null;

  const nowSeconds = Math.floor(Date.now() / 1000);
  const nearExpiry =
    typeof stored.expires_at === 'number' && stored.expires_at - nowSeconds < 60;

  if (!nearExpiry) {
    try {
      const res = await fetch(`${url}/auth/v1/user`, {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${stored.access_token}`,
        },
        cache: 'no-store',
      });
      if (res.ok) {
        const user = (await parseJsonSafe(res)) as SupabaseUser | null;
        if (user?.id) {
          const updated: SupabaseSession = {
            ...stored,
            user: { id: user.id, email: user.email ?? stored.user.email },
          };
          saveStoredSession(updated);
          return updated;
        }
      }
    } catch {
      // Fall through to refresh attempt
    }
  }

  if (stored.refresh_token) {
    return refreshSupabaseSession(stored.refresh_token);
  }

  saveStoredSession(null);
  return null;
}

export async function signOutSupabase(accessToken?: string): Promise<void> {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (configured && accessToken) {
    try {
      await fetch(`${url}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${accessToken}`,
        },
      });
    } catch {
      // Best-effort logout
    }
  }
  saveStoredSession(null);
}

export async function fetchPublicAvailability(): Promise<PortfolioSettingsRow | null> {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) return null;

  try {
    const res = await fetch(
      `${url}/rest/v1/portfolio_settings?id=eq.default&select=id,active,statement,response_note,updated_at&limit=1`,
      {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
        },
        cache: 'no-store',
      }
    );

    if (!res.ok) return null;
    const rows = (await parseJsonSafe(res)) as PortfolioSettingsRow[] | null;
    if (!Array.isArray(rows) || rows.length === 0) return null;

    const row = rows[0];
    if (typeof row.active !== 'boolean') return null;
    return row;
  } catch {
    return null;
  }
}

export async function upsertAvailabilitySettings(
  accessToken: string,
  payload: { active: boolean; statement: string; response_note: string }
): Promise<
  | { ok: true; row: PortfolioSettingsRow }
  | { ok: false; error: string; status?: number }
> {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  try {
    const res = await fetch(
      `${url}/rest/v1/portfolio_settings?on_conflict=id`,
      {
        method: 'POST',
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=representation',
        },
        body: JSON.stringify({
          id: 'default',
          active: payload.active,
          statement: payload.statement.trim(),
          response_note: payload.response_note.trim(),
          updated_at: new Date().toISOString(),
        }),
      }
    );

    const data = await parseJsonSafe(res);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: extractErrorMessage(
          data,
          `Failed to save availability settings (HTTP ${res.status}).`
        ),
      };
    }

    const row = Array.isArray(data)
      ? (data[0] as PortfolioSettingsRow | undefined)
      : (data as PortfolioSettingsRow | undefined);

    return {
      ok: true,
      row: row ?? {
        id: 'default',
        active: payload.active,
        statement: payload.statement.trim(),
        response_note: payload.response_note.trim(),
        updated_at: new Date().toISOString(),
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Network error writing to Supabase portfolio_settings.',
    };
  }
}

export async function fetchPortfolioLeads(
  accessToken: string,
  limit = 50
): Promise<
  | { ok: true; leads: PortfolioLeadRow[] }
  | { ok: false; error: string; status?: number }
> {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  try {
    const res = await fetch(
      `${url}/rest/v1/portfolio_leads?select=*&order=created_at.desc&limit=${limit}`,
      {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
      }
    );

    const data = await parseJsonSafe(res);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: extractErrorMessage(
          data,
          `Failed to load client leads (HTTP ${res.status}).`
        ),
      };
    }

    return {
      ok: true,
      leads: Array.isArray(data) ? (data as PortfolioLeadRow[]) : [],
    };
  } catch {
    return {
      ok: false,
      error: 'Network error loading portfolio_leads from Supabase.',
    };
  }
}

export async function updatePortfolioLeadStatus(
  accessToken: string,
  leadId: string,
  status: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  try {
    const res = await fetch(
      `${url}/rest/v1/portfolio_leads?id=eq.${encodeURIComponent(leadId)}`,
      {
        method: 'PATCH',
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ status }),
      }
    );

    if (!res.ok) {
      const data = await parseJsonSafe(res);
      return {
        ok: false,
        error: extractErrorMessage(data, `Could not update lead status (HTTP ${res.status}).`),
      };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: 'Network error updating lead status.' };
  }
}
