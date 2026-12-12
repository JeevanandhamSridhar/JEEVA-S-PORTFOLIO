import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { siteConfig } from '@/config/siteConfig';

export interface AvailabilityState {
  active: boolean;
  statement: string;
  responseNote: string;
  updatedAt?: string;
  cloudWriteConfigured?: boolean;
}

interface AvailabilityContextValue {
  availability: AvailabilityState;
  saveLocalOverride: (next: AvailabilityState) => void;
  clearLocalOverride: () => void;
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
};

const AvailabilityContext = createContext<AvailabilityContextValue | null>(
  null
);

export function AvailabilityProvider({ children }: { children: ReactNode }) {
  const [availability, setAvailability] = useState<AvailabilityState>(() => {
    try {
      const saved = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as AvailabilityState;
      }
    } catch {
      // Ignore storage failures
    }
    return initialFallback;
  });

  useEffect(() => {
    let cancelled = false;

    const loadLiveAvailability = async () => {
      try {
        const res = await fetch('/api/availability', { cache: 'no-store' });
        if (!res.ok) return;
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return;
        const data = (await res.json()) as AvailabilityState;
        if (!cancelled && typeof data.active === 'boolean') {
          const hasLocalOverride = Boolean(
            window.localStorage.getItem(LOCAL_STORAGE_KEY)
          );
          if (!hasLocalOverride) {
            setAvailability(data);
          } else {
            setAvailability((prev) => ({
              ...prev,
              cloudWriteConfigured: data.cloudWriteConfigured,
            }));
          }
        }
      } catch {
        // Local Vite dev has no /api route; gracefully keep fallback
      }
    };

    loadLiveAvailability();
    return () => {
      cancelled = true;
    };
  }, []);

  const saveLocalOverride = useCallback((next: AvailabilityState) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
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
    setAvailability(initialFallback);
  }, []);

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

        setAvailability(payload);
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
        saveLocalOverride,
        clearLocalOverride,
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
