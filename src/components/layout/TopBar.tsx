import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { PORTFOLIO_DATA } from '@/data/portfolio';
import { useCityStore } from '@/store/useCityStore';
import type { PortfolioSectionId } from '@/types/portfolio';

const NAV_ITEMS: readonly { label: string; section: PortfolioSectionId }[] = [
  { label: 'About', section: 'about' },
  { label: 'Skills', section: 'skills' },
  { label: 'Experience', section: 'experience' },
  { label: 'Projects', section: 'projects' },
  { label: 'Certifications', section: 'certifications' },
  { label: 'Contact', section: 'contact' },
];

export function TopBar() {
  const activePanel = useCityStore((state) => state.activePanel);
  const isDrawerOpen = useCityStore((state) => state.isDrawerOpen);
  const isMobileMenuOpen = useCityStore((state) => state.isMobileMenuOpen);
  const openPanel = useCityStore((state) => state.openPanel);
  const setPhase = useCityStore((state) => state.setPhase);
  const setMobileMenuOpen = useCityStore((state) => state.setMobileMenuOpen);
  const controlMode = useCityStore((state) => state.controlMode);
  const setControlMode = useCityStore((state) => state.setControlMode);
  const worldLocation = useCityStore((state) => state.worldLocation);
  const isMapOpen = useCityStore((state) => state.isMapOpen);
  const toggleMap = useCityStore((state) => state.toggleMap);
  const isPaused = useCityStore((state) => state.isPaused);
  const togglePause = useCityStore((state) => state.togglePause);
  const isGuidedTourActive = useCityStore((state) => state.isGuidedTourActive);
  const startGuidedTour = useCityStore((state) => state.startGuidedTour);
  const stopGuidedTour = useCityStore((state) => state.stopGuidedTour);
  const { profile } = PORTFOLIO_DATA;

  return (
    <header className="pointer-events-auto relative z-30 border-b border-white/10 bg-[#080b12]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPhase('intro')}
            aria-label="Return to introduction screen"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/20 bg-white/[0.04] text-xs font-bold tracking-[0.14em] text-white transition-colors hover:border-[#ff3030]"
          >
            {profile.monogram}
          </button>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold tracking-wide text-white">
              {profile.fullName}
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
              3D Futuristic Developer City
            </p>
          </div>
        </div>

        <nav
          id="primary-navigation"
          aria-label="Portfolio sections"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isCurrent = isDrawerOpen && activePanel === item.section;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => openPanel(item.section)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  isCurrent
                    ? 'bg-[#ff3030]/18 text-white ring-1 ring-[#ff3030]/50'
                    : 'text-white/70 hover:bg-white/6 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {worldLocation === 'city' && (
            <Button
              variant={controlMode === 'free' ? 'primary' : 'secondary'}
              size="sm"
              aria-label={`Switch to ${controlMode === 'free' ? 'character' : 'free camera'} mode`}
              aria-pressed={controlMode === 'free'}
              onClick={() =>
                setControlMode(controlMode === 'free' ? 'character' : 'free')
              }
            >
              <span className="hidden sm:inline">
                {controlMode === 'free' ? 'Free Camera' : 'Character'}
              </span>
              <span className="sm:hidden">{controlMode === 'free' ? 'Free' : 'Walk'}</span>
            </Button>
          )}
          <Button
            variant={isMapOpen ? 'primary' : 'secondary'}
            size="sm"
            aria-label={isMapOpen ? 'Close city map' : 'Open city map'}
            onClick={toggleMap}
          >
            <Icon name="compass" size={14} />
            <span className="hidden sm:inline">Map</span>
          </Button>
          <Button
            variant={isGuidedTourActive ? 'primary' : 'secondary'}
            size="sm"
            aria-label={isGuidedTourActive ? 'Stop guided tour' : 'Start guided tour'}
            onClick={isGuidedTourActive ? stopGuidedTour : startGuidedTour}
          >
            <Icon name="compass" size={14} />
            <span className="hidden sm:inline">Tour</span>
          </Button>
          <Button
            variant={isPaused ? 'primary' : 'secondary'}
            size="sm"
            aria-label={isPaused ? 'Resume exploration' : 'Pause exploration'}
            onClick={togglePause}
          >
            <Icon name={isPaused ? 'play' : 'pause'} size={14} />
            <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            href={profile.assets.resumePdf}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="file" size={14} />
            <span className="hidden xs:inline">Resume</span>
          </Button>

          <button
            type="button"
            aria-label={isMobileMenuOpen ? 'Close navigation' : 'Open navigation'}
            aria-controls="mobile-navigation"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/20 bg-white/[0.04] text-white lg:hidden"
          >
            <Icon name={isMobileMenuOpen ? 'close' : 'menu'} size={18} />
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile portfolio sections"
          className="border-t border-white/10 bg-[#090d16]/95 px-4 py-3 backdrop-blur-xl lg:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const isCurrent = isDrawerOpen && activePanel === item.section;
              return (
                <button
                  key={item.section}
                  type="button"
                  onClick={() => openPanel(item.section)}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left text-xs font-medium uppercase tracking-[0.12em] ${
                    isCurrent
                      ? 'border-[#ff3030]/60 bg-[#ff3030]/15 text-white'
                      : 'border-white/10 bg-white/[0.03] text-white/80 hover:border-white/25'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
