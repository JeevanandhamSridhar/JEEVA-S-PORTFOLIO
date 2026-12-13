import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw, WifiOff } from 'lucide-react';
import { SignalRunnerGame } from '@/components/SignalRunnerGame';
import './ErrorPage.css';

interface ErrorPageProps {
  mode?: 'not-found' | 'offline' | 'project-missing';
  onRetryConnection?: () => void;
}

export function ErrorPage({
  mode = 'not-found',
  onRetryConnection,
}: ErrorPageProps) {
  const isOffline = mode === 'offline';
  const isMissingProject = mode === 'project-missing';

  return (
    <main id="main-content" className="error-page">
      <div className="container">
        <div className="error-shell">
          <div>
            <span className="eyebrow">
              {isOffline ? (
                <>
                  <WifiOff size={13} aria-hidden="true" />
                  <span>Network Disconnected</span>
                </>
              ) : isMissingProject ? (
                '404 // Project Slot Missing'
              ) : (
                '404 // Signal Lost'
              )}
            </span>

            <div className="error-code">
              {isOffline ? 'OFF' : '404'}
            </div>

            <h1 className="error-title">
              {isOffline ? (
                <>
                  Waiting for <span className="serif-italic">network</span>.
                </>
              ) : isMissingProject ? (
                <>
                  Case study <span className="serif-italic">not found</span>.
                </>
              ) : (
                <>
                  Route outside the <span className="serif-italic">grid</span>.
                </>
              )}
            </h1>

            <p className="error-copy">
              {isOffline
                ? 'Your internet connection dropped. Play Signal Catcher right here while waiting to reconnect—catch yellow signal packets and dodge red glitches.'
                : 'This URL does not match any active route on JEEVA — Digital Experiences. Play a quick round of Signal Catcher or return to the portfolio.'}
            </p>

            <div className="error-actions">
              <Link to="/" className="btn-primary">
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Return Home</span>
              </Link>

              {isOffline && onRetryConnection && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={onRetryConnection}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  <span>Retry Connection</span>
                </button>
              )}

              {isMissingProject && (
                <Link to="/#work" className="btn-secondary">
                  <span>Browse Projects</span>
                </Link>
              )}
            </div>
          </div>

          <SignalRunnerGame />
        </div>
      </div>
    </main>
  );
}
