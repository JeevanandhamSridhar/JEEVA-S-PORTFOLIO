import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WifiOff } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ConciergeChat } from '@/components/ConciergeChat';
import { HomePage } from '@/pages/HomePage';
import { ErrorPage } from '@/pages/ErrorPage';
import { AvailabilityProvider } from '@/context/AvailabilityContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const ProjectDetailPage = lazy(() =>
  import('@/pages/ProjectDetailPage').then((mod) => ({
    default: mod.ProjectDetailPage,
  }))
);

const AdminPage = lazy(() =>
  import('@/pages/AdminPage').then((mod) => ({
    default: mod.AdminPage,
  }))
);

const SECTION_IDS = ['home', 'work', 'about', 'playground', 'contact'];

function PortfolioShell() {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const lenisRef = useRef<Lenis | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  // Prevent stale browser scroll restoration on refresh when at Home without an explicit hash
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (window.location.pathname === '/' && !window.location.hash) {
      window.scrollTo(0, 0);
    }
  }, []);

  // Track browser online / offline status for network-wait mini-game prompt
  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  // Initialize smooth Lenis scroll on desktop/standard motion
  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Track active section while scrolling on Home route
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection(location.pathname.startsWith('/work') ? 'work' : '');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-38% 0px -48% 0px',
        threshold: 0.01,
      }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  // Handle hash scrolling when arriving from another route, then clear stale hash so refresh stays at top
  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        window.setTimeout(() => {
          if (lenisRef.current && !reducedMotion) {
            lenisRef.current.scrollTo(el);
          } else {
            el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
          }
          window.history.replaceState(null, '', '/');
        }, 80);
      }
    }
  }, [location.pathname, location.hash, reducedMotion]);

  const handleNavigateSection = useCallback(
    (sectionId: string) => {
      if (location.pathname !== '/') {
        navigate(`/#${sectionId}`);
        return;
      }

      if (window.location.hash) {
        window.history.replaceState(null, '', '/');
      }

      if (sectionId === 'home') {
        if (lenisRef.current && !reducedMotion) {
          lenisRef.current.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        setActiveSection('home');
        return;
      }

      const target = document.getElementById(sectionId);
      if (target) {
        if (lenisRef.current && !reducedMotion) {
          lenisRef.current.scrollTo(target);
        } else {
          target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        setActiveSection(sectionId);
      }
    },
    [location.pathname, navigate, reducedMotion]
  );

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div className="studio-grain" aria-hidden="true" />

      <Navbar
        activeSection={activeSection}
        onNavigateSection={handleNavigateSection}
      />

      {isOffline && location.pathname !== '/offline' && (
        <Link to="/offline" className="offline-pill">
          <WifiOff size={14} aria-hidden="true" />
          <span className="mono-label">Offline · Play Signal Catcher</span>
        </Link>
      )}

      <Routes>
        <Route
          path="/"
          element={<HomePage onNavigateSection={handleNavigateSection} />}
        />
        <Route
          path="/work/:slug"
          element={
            <Suspense
              fallback={
                <main className="case-study container">
                  <p className="mono-label">Loading case study…</p>
                </main>
              }
            >
              <ProjectDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/admin"
          element={
            <Suspense
              fallback={
                <main className="admin-page container">
                  <p className="mono-label">Loading admin console…</p>
                </main>
              }
            >
              <AdminPage />
            </Suspense>
          }
        />
        <Route
          path="/offline"
          element={
            <ErrorPage
              mode="offline"
              onRetryConnection={() => {
                if (navigator.onLine) navigate('/');
                else window.location.reload();
              }}
            />
          }
        />
        <Route path="*" element={<ErrorPage mode="not-found" />} />
      </Routes>

      <ConciergeChat />
    </>
  );
}

export default function App() {
  return (
    <AvailabilityProvider>
      <BrowserRouter>
        <PortfolioShell />
      </BrowserRouter>
    </AvailabilityProvider>
  );
}
