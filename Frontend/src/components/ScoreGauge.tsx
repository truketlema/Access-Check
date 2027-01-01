import { useId } from 'react';
import { motion } from 'framer-motion';
import { AnimatedNumber } from './AnimatedNumber';

interface ScoreGaugeProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export function ScoreGauge({
  score,
  size = 112,
  strokeWidth = 8,
  label = 'Score',
}: ScoreGaugeProps) {
  const gradientId = useId();
  const glowId = useId();
  const clamped = Math.max(0, Math.min(100, score));
  const radius = (size - strokeWidth - 6) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  const strokeColors =
    clamped >= 90
      ? ['#FFF1BE', '#D4AF37']
      : clamped >= 75
        ? ['#F5DC86', '#C89B2B']
        : clamped >= 55
          ? ['#FBBF24', '#EA580C']
          : ['#F87171', '#B91C1C'];

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Accessibility score ${clamped} out of 100`}
    >
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={strokeColors[0]} />
            <stop offset="100%" stopColor={strokeColors[1]} />
          </linearGradient>
          <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(212, 175, 55, 0.14)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          filter={`url(#${glowId})`}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <AnimatedNumber
          value={clamped}
          durationMs={750}
          className="font-mono text-2xl font-bold text-[#F7F3E8] leading-none"
        />
        <span className="mt-1 text-[11px] text-[#CCC3B0] font-medium">{label}</span>
      </div>
    </div>
  );
}
