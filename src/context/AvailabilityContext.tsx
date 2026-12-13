import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { siteConfig } from '@/config/siteConfig';
import {
  fetchPublicAvailability,
  isSupabaseConfigured,
  upsertAvailabilitySettings,
} from '@/lib/supabaseClient';

export interface AvailabilityState {
  active: boolean;
  statement: string;
  responseNote: string;
  updatedAt?: string;
  source?: 'supabase' | 'api' | 'local' | 'default';
  cloudWriteConfigured?: boolean;
}

interface AvailabilityContextValue {
  availability: AvailabilityState;
  loading: boolean;
  refreshAvailability: () => Promise<void>;
  saveLocalOverride: (next: AvailabilityState) => void;
  clearLocalOverride: () => void;
  saveToSupabase: (
    next: AvailabilityState,
    accessToken: string
  ) => Promise<{ ok: boolean; error?: string }>;
  publishToVercel: (
    next: AvailabilityState,
    passcode: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

const LOCAL_STORAGE_KEY = 'jeeva_portfolio_availability_override';

const initialFallback: AvailabilityState = {
  active: siteConfig.availability.active,
  statement: siteConfig.availability.statement,
  responseNote: siteConfig.availability.responseNote,
  source: 'default',
};

const AvailabilityContext = createContext<AvailabilityContextValue | null>(
  null
);

function hasStoredLocalOverride(): boolean {
  try {
    return Boolean(window.localStorage.getItem(LOCAL_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function AvailabilityProvider({ children }: { children: ReactNode }) {
  const [availability, setAvailability] = useState<AvailabilityState>(() => {
    try {
      const saved = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return {
          ...(JSON.parse(saved) as AvailabilityState),
          source: 'local',
        };
      }
    } catch {
      // Ignore storage failures
    }
    return initialFallback;
  });

  const [loading, setLoading] = useState<boolean>(true);
  const remoteBaselineRef = useRef<AvailabilityState | null>(null);

  const loadLiveAvailability = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Primary live source: Supabase portfolio_settings (when env vars exist)
      if (isSupabaseConfigured()) {
        const row = await fetchPublicAvailability();
        if (row) {
          const nextFromSupabase: AvailabilityState = {
            active: row.active,
            statement: row.statement,
            responseNote: row.response_note,
            updatedAt: row.updated_at,
            source: 'supabase',
          };
          remoteBaselineRef.current = nextFromSupabase;
          if (!hasStoredLocalOverride()) {
            setAvailability(nextFromSupabase);
          }
          setLoading(false);
          return;
        }
      }

      // 2. Secondary fallback: /api/availability (Vercel Edge Config / default)
      const res = await fetch('/api/availability', { cache: 'no-store' });
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = (await res.json()) as AvailabilityState;
          if (typeof data.active === 'boolean') {
            const nextFromApi: AvailabilityState = {
              active: data.active,
              statement: data.statement,
              responseNote: data.responseNote,
              updatedAt: data.updatedAt,
              cloudWriteConfigured: data.cloudWriteConfigured,
              source: 'api',
            };
            remoteBaselineRef.current = nextFromApi;
            if (!hasStoredLocalOverride()) {
              setAvailability(nextFromApi);
            } else {
              setAvailability((prev) => ({
                ...prev,
                cloudWriteConfigured: data.cloudWriteConfigured,
              }));
            }
          }
        }
      }
    } catch {
      // Gracefully keep localStorage or siteConfig fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLiveAvailability();
  }, [loadLiveAvailability]);

  const saveLocalOverride = useCallback((next: AvailabilityState) => {
    const stamped: AvailabilityState = {
      ...next,
      updatedAt: new Date().toISOString(),
      source: 'local',
    };
    setAvailability(stamped);
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stamped));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearLocalOverride = useCallback(() => {
    try {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setAvailability(remoteBaselineRef.current ?? initialFallback);
    void loadLiveAvailability();
  }, [loadLiveAvailability]);

  const saveToSupabase = useCallback(
    async (next: AvailabilityState, accessToken: string) => {
      const result = await upsertAvailabilitySettings(accessToken, {
        active: next.active,
        statement: next.statement,
        response_note: next.responseNote,
      });

      if (!result.ok) {
        return { ok: false, error: result.error };
      }

      try {
        window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }

      const savedState: AvailabilityState = {
        active: result.row.active,
        statement: result.row.statement,
        responseNote: result.row.response_note,
        updatedAt: result.row.updated_at,
        source: 'supabase',
      };
      remoteBaselineRef.current = savedState;
      setAvailability(savedState);
      return { ok: true };
    },
    []
  );

  const publishToVercel = useCallback(
    async (next: AvailabilityState, passcode: string) => {
      try {
        const res = await fetch('/api/availability', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            passcode,
            active: next.active,
            statement: next.statement,
            responseNote: next.responseNote,
          }),
        });

        const payload = (await res.json()) as AvailabilityState & {
          error?: string;
        };

        if (!res.ok) {
          return {
            ok: false,
            error: payload.error || 'Could not update live Vercel status.',
          };
        }

        try {
          window.localStorage.removeItem(LOCAL_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }

        const savedState: AvailabilityState = {
          ...payload,
          source: 'api',
        };
        remoteBaselineRef.current = savedState;
        setAvailability(savedState);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error:
            'Network error reaching /api/availability (use browser preview on localhost).',
        };
      }
    },
    []
  );

  return (
    <AvailabilityContext.Provider
      value={{
        availability,
        loading,
        refreshAvailability: loadLiveAvailability,
        saveLocalOverride,
        clearLocalOverride,
        saveToSupabase,
        publishToVercel,
      }}
    >
      {children}
    </AvailabilityContext.Provider>
  );
}

export function useAvailability() {
  const ctx = useContext(AvailabilityContext);
  if (!ctx) {
    throw new Error('useAvailability must be used within AvailabilityProvider');
  }
  return ctx;
}
