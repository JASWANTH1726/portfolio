import type { ReactNode } from 'react';

type BadgeTone = 'accent' | 'neutral' | 'cyan' | 'emerald';

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  accent: 'bg-[#ff3030]/12 border-[#ff3030]/35 text-[#ff8b8b]',
  neutral: 'bg-white/[0.04] border-white/15 text-white/75',
  cyan: 'bg-sky-400/10 border-sky-400/30 text-sky-300',
  emerald: 'bg-emerald-400/10 border-emerald-400/30 text-emerald-300',
};

export function Badge({ children, tone = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
