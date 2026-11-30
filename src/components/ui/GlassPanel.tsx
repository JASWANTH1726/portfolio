import type { ReactNode } from 'react';

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
}

export function GlassPanel({ children, className = '' }: GlassPanelProps) {
  return (
    <div
      className={`rounded-2xl border border-white/12 bg-[#0c1018]/80 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.55)] ${className}`.trim()}
    >
      {children}
    </div>
  );
}
