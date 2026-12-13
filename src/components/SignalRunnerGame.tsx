import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Trophy } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const LANES = 4;
const BEST_SCORE_KEY = 'jeeva_signal_catcher_best';

interface GameEntity {
  x: number;
  lane: number;
  kind: 'packet' | 'core' | 'glitch';
  speed: number;
}

export function SignalRunnerGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const laneRef = useRef(1);
  const scoreRef = useRef(0);
  const entitiesRef = useRef<GameEntity[]>([]);
  const runningRef = useRef(false);
  const reducedMotion = useReducedMotion();

  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'over'>(
    'ready'
  );

  const startGame = () => {
    laneRef.current = 1;
    scoreRef.current = 0;
    entitiesRef.current = [];
    runningRef.current = true;
    setScore(0);
    setGameState('playing');
  };

  const moveLane = (delta: -1 | 1) => {
    laneRef.current = Math.max(0, Math.min(LANES - 1, laneRef.current + delta));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        if (!runningRef.current && gameState !== 'playing') startGame();
        moveLane(-1);
      } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!runningRef.current && gameState !== 'playing') startGame();
        moveLane(1);
      } else if (e.key === ' ' && gameState !== 'playing') {
        e.preventDefault();
        startGame();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let spawnTimer = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(220, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const laneH = h / LANES;
      const playerX = Math.min(76, w * 0.16);
      const playerY = laneRef.current * laneH + laneH / 2;

      ctx.clearRect(0, 0, w, h);

      // Background orbital lanes
      for (let i = 0; i < LANES; i++) {
        const y = i * laneH;
        ctx.strokeStyle =
          i === laneRef.current
            ? 'rgba(232, 255, 90, 0.22)'
            : 'rgba(244, 240, 232, 0.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y + laneH / 2);
        ctx.lineTo(w, y + laneH / 2);
        ctx.stroke();
      }

      if (runningRef.current) {
        const speedMultiplier = 1 + Math.min(scoreRef.current / 280, 1.8);
        spawnTimer += dt * speedMultiplier;

        if (spawnTimer > (reducedMotion ? 0.95 : 0.68)) {
          spawnTimer = 0;
          const roll = Math.random();
          const kind: GameEntity['kind'] =
            roll < 0.56 ? 'glitch' : roll < 0.86 ? 'packet' : 'core';
          entitiesRef.current.push({
            x: w + 24,
            lane: Math.floor(Math.random() * LANES),
            kind,
            speed: (210 + Math.random() * 75) * speedMultiplier,
          });
        }

        const nextEntities: GameEntity[] = [];
        for (const ent of entitiesRef.current) {
          ent.x -= ent.speed * dt;
          if (ent.x < -30) continue;

          const hit =
            ent.lane === laneRef.current && Math.abs(ent.x - playerX) < 22;

          if (hit) {
            if (ent.kind === 'glitch') {
              runningRef.current = false;
              setGameState('over');
              setBestScore((prev) => {
                const nextBest = Math.max(prev, scoreRef.current);
                try {
                  window.localStorage.setItem(BEST_SCORE_KEY, String(nextBest));
                } catch {
                  // Ignore storage failure
                }
                return nextBest;
              });
              break;
            } else {
              scoreRef.current += ent.kind === 'core' ? 25 : 10;
              setScore(scoreRef.current);
              continue;
            }
          }

          nextEntities.push(ent);
        }
        entitiesRef.current = nextEntities;
      }

      // Draw entities
      for (const ent of entitiesRef.current) {
        const ey = ent.lane * laneH + laneH / 2;
        if (ent.kind === 'glitch') {
          ctx.fillStyle = '#ff5c5c';
          ctx.fillRect(ent.x - 10, ey - 10, 20, 20);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.strokeRect(ent.x - 10, ey - 10, 20, 20);
        } else if (ent.kind === 'core') {
          ctx.fillStyle = '#f4f0e8';
          ctx.beginPath();
          ctx.arc(ent.x, ey, 8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#e8ff5a';
          ctx.beginPath();
          ctx.arc(ent.x, ey, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw player vector craft
      ctx.save();
      ctx.translate(playerX, playerY);
      ctx.fillStyle = '#e8ff5a';
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-10, -10);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div className="signal-game">
      <div className="signal-game__bar">
        <span className="mono-label" style={{ color: 'var(--accent)' }}>
          SIGNAL CATCHER // LANE RUNNER
        </span>
        <div className="signal-game__scores">
          <span className="mono-label">SCORE: {score}</span>
          <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Trophy size={12} aria-hidden="true" />
            BEST: {bestScore}
          </span>
        </div>
      </div>

      <div className="signal-game__stage">
        <canvas
          ref={canvasRef}
          className="signal-game__canvas"
          onClick={(e) => {
            if (gameState !== 'playing') {
              startGame();
              return;
            }
            const rect = e.currentTarget.getBoundingClientRect();
            const relY = e.clientY - rect.top;
            const clickedLane = Math.floor((relY / rect.height) * LANES);
            laneRef.current = Math.max(0, Math.min(LANES - 1, clickedLane));
          }}
          aria-label="Signal Catcher interactive mini-game canvas"
        />

        {gameState !== 'playing' && (
          <div className="signal-game__overlay">
            <p className="signal-game__overlay-title">
              {gameState === 'over'
                ? `Signal Disrupted — Score ${score}`
                : 'Catch Signal Packets · Dodge Red Glitches'}
            </p>
            <p className="mono-label" style={{ color: 'var(--ink-secondary)' }}>
              Use ↑ / ↓ keys, W / S, or tap any lane
            </p>
            <button type="button" className="btn-primary" onClick={startGame}>
              {gameState === 'over' ? (
                <>
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Play Again</span>
                </>
              ) : (
                <>
                  <Play size={14} aria-hidden="true" />
                  <span>Launch Mini-Game</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
