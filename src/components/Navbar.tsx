import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { siteConfig } from '@/config/siteConfig';
import './Navbar.css';

interface NavbarProps {
  activeSection: string;
  onNavigateSection: (sectionId: string) => void;
}

export function Navbar({ activeSection, onNavigateSection }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <>
      <header className={`site-nav ${isScrolled ? 'site-nav--scrolled' : ''}`}>
        <div className="container">
          <nav className="site-nav__inner" aria-label="Primary navigation">
            <button
              type="button"
              className="site-nav__brand"
              onClick={() => handleNavClick('home')}
            >
              <span className="site-nav__brand-mark" aria-hidden="true" />
              <span>{siteConfig.brand.monogram}</span>
            </button>

            <ul className="site-nav__links">
              {siteConfig.navigation.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`site-nav__link ${
                        isActive ? 'site-nav__link--active' : ''
                      }`}
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="site-nav__link-index">{item.index}</span>
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="site-nav__actions">
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="site-nav__cta"
              >
                <span>Start a dialogue</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>

              <button
                type="button"
                className="site-nav__menu-btn"
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
              >
                <Menu size={18} aria-hidden="true" />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      <div
        className={`mobile-menu ${mobileOpen ? 'mobile-menu--open' : ''}`}
        aria-hidden={!mobileOpen}
      >
        <div className="mobile-menu__header">
          <span className="eyebrow">{siteConfig.brand.title}</span>
          <button
            type="button"
            className="site-nav__menu-btn"
            style={{ display: 'inline-flex' }}
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <ul className="mobile-menu__list">
          {siteConfig.navigation.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`mobile-menu__item-btn ${
                  activeSection === item.id ? 'mobile-menu__item-btn--active' : ''
                }`}
                onClick={() => handleNavClick(item.id)}
              >
                <span>{item.label}</span>
                <span className="mono-label">{item.index}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mobile-menu__footer">
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="mono-label"
          >
            {siteConfig.contact.email}
          </a>
          <a
            href={siteConfig.contact.github}
            target="_blank"
            rel="noreferrer"
            className="mono-label"
          >
            GitHub ↗
          </a>
        </div>
      </div>
    </>
  );
}
