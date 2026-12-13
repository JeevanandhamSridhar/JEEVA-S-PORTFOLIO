import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { siteConfig } from '@/config/siteConfig';
import { useAvailability } from '@/context/AvailabilityContext';
import './ContactSection.css';

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const { availability } = useAvailability();

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${siteConfig.contact.email}`;
    }
  };

  return (
    <section
      id="contact"
      className="section-shell contact-section__shell"
      aria-labelledby="contact-heading"
    >
      <div className="container">
        <div className="contact__panel">
          <div className="contact__top">
            <span className="eyebrow">05 // Contact &amp; Collaboration</span>
            <div className="contact__availability">
              <span
                className={`hero__status-dot ${
                  !availability.active ? 'hero__status-dot--booked' : ''
                }`}
                aria-hidden="true"
              />
              <span>{availability.statement}</span>
            </div>
          </div>

          <div className="contact__main">
            <div>
              <h2 id="contact-heading" className="contact__headline">
                Let’s build something{' '}
                <span className="serif-italic">distinctive</span> together.
              </h2>

              <div className="contact__email-row">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="contact__email-link"
                >
                  {siteConfig.contact.email}
                </a>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleCopyEmail}
                  aria-live="polite"
                >
                  {copied ? (
                    <>
                      <Check size={14} aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>

                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="btn-primary"
                >
                  <Mail size={14} aria-hidden="true" />
                  <span>Send Email</span>
                </a>

                <a
                  href={siteConfig.contact.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                >
                  <MessageCircle size={14} aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>

                <a href={siteConfig.contact.telUrl} className="btn-secondary">
                  <Phone size={14} aria-hidden="true" />
                  <span>Call {siteConfig.contact.phone}</span>
                </a>
              </div>
            </div>

            <div className="contact__socials" aria-label="Contact and social links">
              {siteConfig.socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target={social.external ? '_blank' : undefined}
                  rel={social.external ? 'noreferrer' : undefined}
                  className="contact__social-card"
                >
                  <div>
                    <span className="contact__social-label">{social.label}</span>
                    <span className="contact__social-handle">{social.handle}</span>
                  </div>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <footer className="site-footer">
          <span className="mono-label">
            © {new Date().getFullYear()} {siteConfig.brand.fullName} —{' '}
            {siteConfig.brand.title}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <span className="mono-label">{availability.responseNote}</span>
            <Link
              to="/admin"
              className="mono-label"
              style={{ color: 'var(--ink-muted)', opacity: 0.72 }}
            >
              Availability Admin
            </Link>
          </div>
        </footer>
      </div>
    </section>
  );
}
