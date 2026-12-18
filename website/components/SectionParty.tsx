'use client';

import { useEffect, useMemo, useState } from 'react';

/**
 * Party layer for a section (after subscribing): a "BOOM! Welcome!" burst, golden sparkler
 * fireworks, curly streamers, falling confetti, poppers and sparkles. Put it inside a
 * `position: relative; overflow: hidden` section. It plays for `duration` ms, fades out and then
 * calls onDone (the section shows its normal "subscribed" state again).
 */
const COLORS = ['#f6c344', '#5fc3d0', '#e8665a', '#ffffff', '#9ad06a', '#c79bf0', '#f39a3e'];
const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** 16-point comic starburst behind the words. */
const BURST = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2;
  const r = i % 2 === 0 ? 50 : 36 + (i % 4 === 1 ? 4 : 0);
  return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r * 0.78).toFixed(1)}`;
}).join(' ');

export default function SectionParty({ duration = 5000, onDone }: { duration?: number; onDone?: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const fade = setTimeout(() => setLeaving(true), duration - 600);
    const done = setTimeout(() => onDone?.(), duration);
    return () => {
      clearTimeout(fade);
      clearTimeout(done);
    };
  }, [duration, onDone]);

  const confetti = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        left: rnd(i) * 100,
        delay: rnd(i + 50) * 1.6,
        dur: 2.4 + rnd(i + 90) * 2,
        color: COLORS[i % COLORS.length],
        w: 5 + rnd(i + 130) * 6,
        round: i % 4 === 0,
        drift: (rnd(i + 170) - 0.5) * 120,
      })),
    [],
  );
  const streamers = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        left: 2 + i * 8.3 + rnd(i + 210) * 3,
        delay: rnd(i + 230) * 1,
        dur: 3 + rnd(i + 250) * 1.6,
        color: COLORS[(i * 3) % COLORS.length],
        flip: i % 2 === 0,
      })),
    [],
  );
  const fireworks = [
    { left: 9, top: 36, delay: 0.1, size: 1 },
    { left: 91, top: 30, delay: 0.5, size: 1.1 },
    { left: 24, top: 82, delay: 0.9, size: 0.8 },
    { left: 77, top: 84, delay: 1.2, size: 0.85 },
    { left: 50, top: 12, delay: 0.3, size: 0.7 },
  ];

  return (
    <div className={`sparty ${leaving ? 'leaving' : ''}`} aria-hidden>
      {fireworks.map((f, i) => (
        <span
          key={`f${i}`}
          className="sp-firework"
          style={{ left: `${f.left}%`, top: `${f.top}%`, ['--s' as string]: f.size }}>
          {Array.from({ length: 20 }, (_, k) => (
            <i key={k} style={{ transform: `rotate(${k * 18}deg)`, animationDelay: `${f.delay + (k % 3) * 0.05}s` }} />
          ))}
        </span>
      ))}
      {streamers.map((s, i) => (
        <svg
          key={`s${i}`}
          className="sp-streamer"
          viewBox="0 0 30 90"
          style={{ left: `${s.left}%`, animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s`, transform: s.flip ? 'scaleX(-1)' : undefined }}>
          <path d="M15 2 C 2 14, 28 24, 15 36 S 2 58, 15 70 S 28 84, 18 88" fill="none" stroke={s.color} strokeWidth="4" strokeLinecap="round" />
        </svg>
      ))}
      {confetti.map((c, i) => (
        <span
          key={`c${i}`}
          className={`sp-confetti ${c.round ? 'round' : ''}`}
          style={{
            left: `${c.left}%`,
            animationDelay: `${c.delay}s`,
            animationDuration: `${c.dur}s`,
            background: c.color,
            width: c.w,
            height: c.round ? c.w : c.w * 0.45,
            ['--drift' as string]: `${c.drift}px`,
          }}
        />
      ))}

      {/* BOOM! Welcome! */}
      <div className="sp-boom">
        <svg className="sp-burst" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <radialGradient id="sp-burst-fill" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#fff6cf" />
              <stop offset="45%" stopColor="#ffd25e" />
              <stop offset="100%" stopColor="#f39a1e" />
            </radialGradient>
          </defs>
          <polygon points={BURST} fill="url(#sp-burst-fill)" />
        </svg>
        <span className="sp-boom-1">BOOM!</span>
        <span className="sp-boom-2">
          Welcome! <em>🎉</em>
        </span>
      </div>

      <span className="sp-popper left">🎉</span>
      <span className="sp-popper right">🎊</span>
      {[16, 32, 68, 84, 44, 58].map((l, i) => (
        <span key={`k${i}`} className="sp-sparkle" style={{ left: `${l}%`, top: `${10 + ((i * 37) % 75)}%`, animationDelay: `${i * 0.3}s` }}>
          ✦
        </span>
      ))}
    </div>
  );
}
