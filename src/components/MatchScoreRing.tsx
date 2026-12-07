import { useEffect, useState } from 'react';
import type { ThemeMode } from '../utils/theme';

interface MatchScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  theme?: ThemeMode;
}

export function MatchScoreRing({
  score,
  size = 148,
  strokeWidth = 11,
  label = 'Match Score',
  theme = 'dark',
}: MatchScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setAnimatedScore(clamped);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 700;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * clamped));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [clamped]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (animatedScore / 100) * circumference;

  const isDark = theme === 'dark';
  const strokeColor =
    clamped >= 75
      ? isDark
        ? '#22C55E'
        : '#16A34A'
      : clamped >= 50
      ? isDark
        ? '#8B5CF6'
        : '#6D28D9'
      : isDark
      ? '#F59E0B'
      : '#D97706';

  const trackColor = isDark ? '#1E293B' : '#E2E8F0';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-label={`${label}: ${clamped}%`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 120ms linear' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
          {animatedScore}%
        </span>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
          {label}
        </span>
      </div>
    </div>
  );
}
