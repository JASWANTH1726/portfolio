import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import gsap from 'gsap';
import { PORTFOLIO_DATA } from '@/data/portfolio';
import { useCityStore } from '@/store/useCityStore';

const RING_CIRCUMFERENCE = 296;

export function LoadingScreen() {
  const phase = useCityStore((state) => state.phase);
  const reducedMotion = useCityStore((state) => state.reducedMotion);
  const setPhase = useCityStore((state) => state.setPhase);
  const { progress, active, errors } = useProgress();
  const [showHello, setShowHello] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const assetsReady = (!active && progress >= 100) || errors.length > 0 || timedOut;

  useEffect(() => {
    if (phase !== 'loading') return;

    const timeout = window.setTimeout(() => setTimedOut(true), 12000);
    return () => window.clearTimeout(timeout);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'loading' || !assetsReady) return;
    setShowHello(true);

    if (reducedMotion) {
      setPhase('intro');
      return;
    }

    const tween = gsap.to(containerRef.current, {
      opacity: 0,
      duration: 0.4,
      delay: 0.4,
      ease: 'power2.out',
      onComplete: () => setPhase('intro'),
    });

    return () => {
      tween.kill();
    };
  }, [assetsReady, phase, reducedMotion, setPhase]);

  if (phase !== 'loading') return null;

  const strokeDashoffset =
    RING_CIRCUMFERENCE - (Math.round(progress) / 100) * RING_CIRCUMFERENCE;

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio city"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#06080d] px-6 text-[#f7f7f7]"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,48,48,0.14),_transparent_55%)]" />

      <div className="relative flex flex-col items-center">
        <div className="relative grid h-44 w-44 place-items-center">
          <svg
            className="h-full w-full -rotate-90"
            viewBox="0 0 120 120"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="47"
              fill="none"
              stroke="#272c38"
              strokeWidth="2.2"
            />
            <circle
              cx="60"
              cy="60"
              r="47"
              fill="none"
              stroke="#ff3030"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <span className="font-mono text-sm tracking-[0.28em] text-white/90">
            {String(Math.round(progress)).padStart(2, '0')}%
          </span>
        </div>

        <p
          className={`mt-3 font-[family-name:var(--font-marker)] text-4xl text-[#ff3030] transition-all duration-500 ${
            showHello ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          }`}
        >
          hello
        </p>

        <div className="mt-6 flex flex-col items-center gap-1.5 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/70">
            {PORTFOLIO_DATA.profile.fullName} · City Grid Boot
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sky-400/80">
            {errors.length > 0 || timedOut
              ? 'Continuing with available portfolio content'
              : active
                ? 'Loading character assets'
                : 'Preparing the city'}
          </p>
        </div>
      </div>
    </div>
  );
}
