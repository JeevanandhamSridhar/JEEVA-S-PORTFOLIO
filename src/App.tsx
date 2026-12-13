import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from '@/components/Navbar';
import { ConciergeChat } from '@/components/ConciergeChat';
import { HomePage } from '@/pages/HomePage';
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
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  // Initialize smooth Lenis scroll on desktop/standard motion
  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion]);

  // Track active section while scrolling on Home route
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('work');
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

  // Handle hash scrolling when arriving from a case-study route
  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        window.setTimeout(() => {
          el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }, 60);
      }
    }
  }, [location.pathname, location.hash, reducedMotion]);

  const handleNavigateSection = useCallback(
    (sectionId: string) => {
      if (location.pathname !== '/') {
        navigate(`/#${sectionId}`);
        return;
      }

      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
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
          path="*"
          element={<HomePage onNavigateSection={handleNavigateSection} />}
        />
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
