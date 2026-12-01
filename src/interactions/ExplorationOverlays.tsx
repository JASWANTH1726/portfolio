import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CITY_DISTRICTS } from '@/data/districts';
import { useCityStore, type TransitionStatus } from '@/store/useCityStore';
import type { DistrictId } from '@/types/portfolio';

const MAP_POSITIONS: Record<DistrictId, [number, number]> = {
  'central-plaza': [50, 50],
  'profile-tower': [50, 14],
  'innovation-lab': [18, 33],
  'career-centre': [82, 33],
  'project-district': [18, 74],
  'achievement-museum': [82, 74],
  'communication-hub': [50, 88],
};

const TRANSITION_DURATION: Record<TransitionStatus, number> = {
  idle: 0,
  entering: 550,
  exiting: 450,
  revealing: 450,
};

export function WorldTransitionController() {
  const status = useCityStore((state) => state.transitionStatus);
  const pendingDistrictId = useCityStore((state) => state.entryPendingDistrictId);
  const reducedMotion = useCityStore((state) => state.reducedMotion);
  const completeDistrictEntry = useCityStore((state) => state.completeDistrictEntry);
  const completeReturnToCity = useCityStore((state) => state.completeReturnToCity);
  const finishTransition = useCityStore((state) => state.finishTransition);

  useEffect(() => {
    let timer: number | undefined;
    const delay = reducedMotion ? 0 : TRANSITION_DURATION[status];

    if (status === 'entering' && pendingDistrictId) {
      timer = window.setTimeout(
        () => completeDistrictEntry(pendingDistrictId),
        delay
      );
    } else if (status === 'exiting') {
      timer = window.setTimeout(completeReturnToCity, delay);
    } else if (status === 'revealing') {
      timer = window.setTimeout(finishTransition, delay);
    }

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [
    status,
    pendingDistrictId,
    reducedMotion,
    completeDistrictEntry,
    completeReturnToCity,
    finishTransition,
  ]);

  return null;
}

export function WorldTransitionOverlay() {
  const status = useCityStore((state) => state.transitionStatus);
  const reducedMotion = useCityStore((state) => state.reducedMotion);
  const isCovered = status === 'entering' || status === 'exiting';
  if (status === 'idle') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] bg-[#05070c]"
      style={{
        opacity: isCovered ? 1 : 0,
        transition: `opacity ${reducedMotion ? 40 : 420}ms ease`,
      }}
    />
  );
}

export function CityMiniMap() {
  const isMapOpen = useCityStore((state) => state.isMapOpen);
  const activeDistrictId = useCityStore((state) => state.activeDistrictId);
  const discoveredDistrictIds = useCityStore((state) => state.discoveredDistrictIds);
  const discoveryPoints = useCityStore((state) => state.discoveryPoints);
  const collectedItemIds = useCityStore((state) => state.collectedItemIds);
  const navigateToDistrict = useCityStore((state) => state.navigateToDistrict);
  const playerPosition = useCityStore((state) => state.playerPosition);
  const worldLocation = useCityStore((state) => state.worldLocation);
  const startGuidedTour = useCityStore((state) => state.startGuidedTour);
  const stopGuidedTour = useCityStore((state) => state.stopGuidedTour);
  const insideDistrictId = useCityStore((state) => state.insideDistrictId);
  const isGuidedTourActive = useCityStore((state) => state.isGuidedTourActive);

  if (!isMapOpen || worldLocation !== 'city') return null;

  const playerMapPosition = {
    left: `${Math.min(96, Math.max(4, 50 + (playerPosition[0] * 32) / 21))}%`,
    top: `${Math.min(96, Math.max(4, 50 + (playerPosition[2] * 36) / 21))}%`,
  };

  const badges = [
    { title: 'First steps', earned: discoveredDistrictIds.length >= 1 },
    { title: 'City explorer', earned: discoveredDistrictIds.length >= 3 },
    { title: 'Full atlas', earned: discoveredDistrictIds.length === CITY_DISTRICTS.length },
    { title: 'Artifact hunter', earned: collectedItemIds.length >= 3 },
  ];

  return (
    <section
      aria-label="Interactive city map"
      className="pointer-events-auto fixed right-3 top-20 z-40 w-[min(360px,calc(100vw-1.5rem))] rounded-2xl border border-white/15 bg-[#090e18]/95 p-4 shadow-2xl backdrop-blur-xl"
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sky-300">
            City navigation
          </p>
          <h2 className="mt-1 text-base font-semibold text-white">Interactive map</h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-white/75">
          {discoveryPoints} pts
        </span>
      </header>

      <div className="relative mt-3 aspect-square overflow-hidden rounded-xl border border-white/10 bg-[#0b1422]">
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
        >
          <path
            d="M50 14 L50 50 L18 33 M50 50 L82 33 M50 50 L18 74 M50 50 L82 74 M50 50 L50 88"
            fill="none"
            stroke="rgba(125,211,252,0.28)"
            strokeDasharray="2 2"
            strokeWidth="1.2"
          />
          <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.08)" />
          <circle cx="50" cy="50" r="28" fill="none" stroke="rgba(255,255,255,0.06)" />
        </svg>
        {CITY_DISTRICTS.map((district) => {
          const [x, y] = MAP_POSITIONS[district.id];
          const isActive = district.id === activeDistrictId;
          const isDiscovered = discoveredDistrictIds.includes(district.id);
          return (
            <button
              key={district.id}
              type="button"
              aria-label={`Navigate to ${district.name}`}
              title={district.name}
              onClick={() => navigateToDistrict(district.id)}
              className={`absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-[9px] font-bold transition hover:scale-110 ${
                isActive
                  ? 'border-white bg-[#c91425] text-white shadow-[0_0_16px_rgba(255,48,48,0.7)]'
                  : isDiscovered
                    ? 'border-sky-200/70 bg-sky-400/25 text-white'
                    : 'border-white/25 bg-[#182334] text-white/70'
              }`}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              {district.code}
            </button>
          );
        })}
        <span
          aria-label="Your character location"
          title="Your location"
          className="pointer-events-none absolute z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-amber-300 shadow-[0_0_12px_rgba(253,224,71,0.9)]"
          style={playerMapPosition}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {CITY_DISTRICTS.map((district) => (
          <button
            key={district.id}
            type="button"
            onClick={() => navigateToDistrict(district.id)}
            className={`truncate rounded-lg border px-2.5 py-2 text-left text-[10px] transition ${
              district.id === activeDistrictId
                ? 'border-[#ff3030]/50 bg-[#ff3030]/10 text-white'
                : 'border-white/10 bg-white/[0.03] text-white/70 hover:border-white/25 hover:text-white'
            }`}
          >
            <span className="mr-1.5 font-mono text-sky-300">{district.code}</span>
            {district.name}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
        <p className="font-mono text-[10px] text-white/60">
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-amber-300 align-middle" />
          Your position · {discoveredDistrictIds.length}/{CITY_DISTRICTS.length} destinations
          · {collectedItemIds.length}/7 artifacts
        </p>
        <Button
          size="sm"
          variant={isGuidedTourActive ? 'secondary' : 'primary'}
          onClick={isGuidedTourActive ? stopGuidedTour : startGuidedTour}
        >
          <Icon name="compass" size={13} />
          {isGuidedTourActive ? 'Stop tour' : insideDistrictId ? 'Tour city' : 'Guided tour'}
        </Button>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Achievement badges">
        {badges.map((badge) => (
          <span
            key={badge.title}
            className={`rounded-full border px-2 py-1 font-mono text-[9px] ${
              badge.earned
                ? 'border-amber-300/35 bg-amber-300/10 text-amber-100'
                : 'border-white/10 bg-white/[0.02] text-white/35'
            }`}
          >
            {badge.earned ? '★ ' : '· '}
            {badge.title}
          </span>
        ))}
      </div>
    </section>
  );
}

export function PauseMenu() {
  const isPaused = useCityStore((state) => state.isPaused);
  const reducedMotion = useCityStore((state) => state.reducedMotion);
  const graphicsQuality = useCityStore((state) => state.graphicsQuality);
  const soundEnabled = useCityStore((state) => state.soundEnabled);
  const isInside = useCityStore((state) => state.worldLocation === 'interior');
  const setPaused = useCityStore((state) => state.setPaused);
  const setReducedMotion = useCityStore((state) => state.setReducedMotion);
  const setGraphicsQuality = useCityStore((state) => state.setGraphicsQuality);
  const setSoundEnabled = useCityStore((state) => state.setSoundEnabled);
  const requestReturnToCity = useCityStore((state) => state.requestReturnToCity);

  if (!isPaused) return null;

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 grid place-items-center bg-[#03060b]/75 p-4 backdrop-blur-md">
      <section
        aria-label="Pause and settings"
        className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#0b111c] p-5 shadow-2xl"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sky-300">Exploration paused</p>
        <h2 className="mt-1 font-[family-name:var(--font-display)] text-3xl uppercase text-white">
          Settings
        </h2>
        <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-white/85">
          <span>
            Reduced motion
            <span className="mt-1 block text-xs text-white/50">Shortens transitions and disables hover pulsing.</span>
          </span>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(event) => setReducedMotion(event.currentTarget.checked)}
            className="h-4 w-4 accent-sky-400"
          />
        </label>
        <label className="mt-2 flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-white/85">
          <span>
            UI sound effects
            <span className="mt-1 block text-xs text-white/50">Soft interaction feedback; off by default.</span>
          </span>
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(event) => setSoundEnabled(event.currentTarget.checked)}
            className="h-4 w-4 accent-sky-400"
          />
        </label>
        <label className="mt-2 flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-white/85">
          <span>
            Graphics quality
            <span className="mt-1 block text-xs text-white/50">Performance mode reduces pixels and real-time effects.</span>
          </span>
          <select
            aria-label="Graphics quality"
            value={graphicsQuality}
            onChange={(event) =>
              setGraphicsQuality(
                event.currentTarget.value === 'performance'
                  ? 'performance'
                  : 'balanced'
              )
            }
            className="rounded-lg border border-white/15 bg-[#111a29] px-2 py-1.5 text-xs text-white"
          >
            <option value="balanced">Balanced</option>
            <option value="performance">Performance</option>
          </select>
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => setPaused(false)}>
            <Icon name="play" size={14} />
            Resume
          </Button>
          {isInside && (
            <Button variant="secondary" onClick={requestReturnToCity}>
              <Icon name="compass" size={14} />
              Back to city
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}

export function ObjectNoticeOverlay() {
  const notice = useCityStore((state) => state.activeObjectNotice);
  const closeObjectNotice = useCityStore((state) => state.closeObjectNotice);
  const openPanel = useCityStore((state) => state.openPanel);
  const section = notice?.section;

  if (!notice) return null;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-24 z-40 flex justify-center sm:bottom-28">
      <section
        aria-live="polite"
        className="pointer-events-auto w-full max-w-sm rounded-2xl border border-sky-300/25 bg-[#09111d]/95 p-4 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-sky-300">City interaction</p>
            <h2 className="mt-1 text-sm font-semibold text-white">{notice.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-white/70">{notice.description}</p>
          </div>
          <button
            type="button"
            onClick={closeObjectNotice}
            aria-label="Close interaction message"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-white/70 hover:text-white"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
        {section && (
          <Button
            size="sm"
            variant="primary"
            className="mt-3"
            onClick={() => openPanel(section)}
          >
            <Icon name="layers" size={13} />
            Open {section}
          </Button>
        )}
      </section>
    </div>
  );
}

export function GuidedTourController() {
  const isGuidedTourActive = useCityStore((state) => state.isGuidedTourActive);
  const advanceGuidedTour = useCityStore((state) => state.advanceGuidedTour);

  useEffect(() => {
    if (!isGuidedTourActive) return;
    const timer = window.setInterval(advanceGuidedTour, 5000);
    return () => window.clearInterval(timer);
  }, [isGuidedTourActive, advanceGuidedTour]);

  return null;
}
