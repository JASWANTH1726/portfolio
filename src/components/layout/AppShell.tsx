import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Icon } from '@/components/ui/Icon';
import { DistrictOverlay } from '@/components/layout/DistrictOverlay';
import { TopBar } from '@/components/layout/TopBar';
import { MovementHUD } from '@/components/ui/MovementHUD';
import {
  CityMiniMap,
  GuidedTourController,
  ObjectNoticeOverlay,
  PauseMenu,
} from '@/interactions/ExplorationOverlays';
import { CITY_DISTRICTS } from '@/data/districts';
import { PORTFOLIO_DATA } from '@/data/portfolio';
import { useCityStore } from '@/store/useCityStore';

export function AppShell() {
  const phase = useCityStore((state) => state.phase);
  const activeDistrictId = useCityStore((state) => state.activeDistrictId);
  const selectedProjectId = useCityStore((state) => state.selectedProjectId);
  const isDrawerOpen = useCityStore((state) => state.isDrawerOpen);
  const selectDistrict = useCityStore((state) => state.selectDistrict);
  const beginDistrictEntry = useCityStore((state) => state.beginDistrictEntry);
  const navigateToDistrict = useCityStore((state) => state.navigateToDistrict);
  const openPanel = useCityStore((state) => state.openPanel);
  const worldLocation = useCityStore((state) => state.worldLocation);
  const insideDistrictId = useCityStore((state) => state.insideDistrictId);
  const requestReturnToCity = useCityStore((state) => state.requestReturnToCity);
  const setSelectedProjectId = useCityStore((state) => state.setSelectedProjectId);
  const transitionStatus = useCityStore((state) => state.transitionStatus);
  const isGuidedTourActive = useCityStore((state) => state.isGuidedTourActive);
  const guidedTourIndex = useCityStore((state) => state.guidedTourIndex);

  if (phase !== 'exploring') return null;

  const { districts, profile } = PORTFOLIO_DATA;
  const currentDistrict =
    districts.find((district) => district.id === activeDistrictId) ?? districts[0];
  const interiorDistrict =
    CITY_DISTRICTS.find((district) => district.id === insideDistrictId) ??
    CITY_DISTRICTS[0];
  const selectedProject =
    PORTFOLIO_DATA.projects.find((project) => project.id === selectedProjectId) ??
    PORTFOLIO_DATA.projects[0];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      <TopBar />

      {/* Active District Telemetry Card */}
      <div className="pointer-events-none flex flex-1 items-end justify-between px-4 pb-3 sm:px-6">
        {worldLocation === 'city' && !isDrawerOpen && (
          <GlassPanel
            className={`pointer-events-auto max-w-xs border-white/12 bg-[#0a0e17]/78 p-3.5 ${
              activeDistrictId === 'central-plaza' ? 'max-sm:hidden' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <Badge tone="accent">
                Sector {currentDistrict.code}
              </Badge>
              <span className="font-mono text-[10px] text-white/45">
                Drag · Scroll
              </span>
            </div>
            <h1 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl leading-none tracking-wide text-white uppercase">
              {currentDistrict.name}
            </h1>
            <p className="mt-1 text-xs text-white/70">{currentDistrict.subtitle}</p>
            {isGuidedTourActive && (
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-sky-300">
                Guided route · {guidedTourIndex + 1}/{districts.length}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="sm"
                disabled={transitionStatus !== 'idle'}
                onClick={() => beginDistrictEntry(activeDistrictId)}
              >
                <Icon name="compass" size={14} />
                Enter district
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigateToDistrict(activeDistrictId)}
              >
                <Icon name="compass" size={14} />
                Go to entrance
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => openPanel(currentDistrict.mappedSection)}
              >
                <Icon name="layers" size={14} />
                View {currentDistrict.mappedSection}
              </Button>
              {activeDistrictId !== 'central-plaza' ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => selectDistrict('central-plaza', false)}
                >
                  <Icon name="compass" size={14} />
                  City Overview
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  href={profile.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="github" size={14} />
                  GitHub
                </Button>
              )}
            </div>
          </GlassPanel>
        )}
      </div>

      <MovementHUD />
      {worldLocation === 'interior' && (
        <div
          className={`pointer-events-auto fixed bottom-24 left-4 z-20 w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-white/15 bg-[#090e18]/90 p-4 shadow-xl backdrop-blur-xl ${
            insideDistrictId === 'project-district'
              ? 'max-h-[calc(100vh-12rem)] overflow-y-auto'
              : ''
          }`}
        >
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-sky-300">
            Destination interior
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl uppercase text-white">
            {interiorDistrict.name}
          </h1>
          <p className="mt-1 text-xs text-white/65">{interiorDistrict.subtitle}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => openPanel(interiorDistrict.mappedSection)}
            >
              <Icon name="layers" size={13} />
              View {interiorDistrict.mappedSection}
            </Button>
            <Button variant="secondary" size="sm" onClick={requestReturnToCity}>
              <Icon name="compass" size={13} />
              Back to city
            </Button>
          </div>
          {insideDistrictId === 'project-district' && (
            <section className="mt-3 border-t border-white/10 pt-3">
              <nav
                aria-label="Project showcases"
                className="grid grid-cols-2 gap-1.5"
              >
                {PORTFOLIO_DATA.projects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    aria-pressed={project.id === selectedProject.id}
                    onClick={() => setSelectedProjectId(project.id)}
                    className={`truncate rounded border px-2 py-1.5 text-left text-[10px] transition ${
                      project.id === selectedProject.id
                        ? 'border-sky-200/50 bg-sky-300/10 text-white'
                        : 'border-white/10 text-white/65 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span className="mr-1 font-mono text-sky-200">
                      {project.number}
                    </span>
                    {project.title}
                  </button>
                ))}
              </nav>
              <details className="mt-2 border-t border-white/10 pt-2">
                <summary className="cursor-pointer text-xs font-semibold text-white/85">
                  Project details · {selectedProject.title}
                </summary>
                <p className="mt-2 text-[10px] leading-relaxed text-white/70">
                  {selectedProject.description}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {selectedProject.techStack.map((technology) => (
                    <span
                      key={technology}
                      className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[8px] text-white/60"
                    >
                      {technology}
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedProject.links.map((link) => (
                    <a
                      key={`${selectedProject.id}-${link.label}`}
                      href={link.url}
                      target={link.kind === 'download' ? undefined : '_blank'}
                      rel={link.kind === 'download' ? undefined : 'noopener noreferrer'}
                      download={link.downloadFilename}
                      className="font-mono text-[9px] uppercase text-sky-200 underline decoration-sky-200/40 underline-offset-2 hover:text-white"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
                {selectedProject.deploymentNote && (
                  <p className="mt-2 text-[9px] text-amber-100/70">
                    {selectedProject.deploymentNote}
                  </p>
                )}
              </details>
            </section>
          )}
        </div>
      )}
      <DistrictOverlay />
      <CityMiniMap />
      <PauseMenu />
      <ObjectNoticeOverlay />
      <GuidedTourController />

      {/* Bottom District Dock & Footer */}
      <footer className="pointer-events-auto border-t border-white/10 bg-[#080b12]/80 px-4 py-2.5 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center gap-2 sm:justify-between">
          <div
            aria-label="City districts"
            className="flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain sm:flex-wrap sm:overflow-visible"
          >
            {districts.map((district) => {
              const selected = district.id === activeDistrictId;
              return (
                <button
                  key={district.id}
                  type="button"
                  onClick={() => selectDistrict(district.id, false)}
                  className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-all ${
                    selected
                      ? 'border-[#ff3030] bg-[#ff3030]/20 text-white'
                      : 'border-white/12 bg-white/[0.03] text-white/65 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {district.code} {district.name}
                </button>
              );
            })}
          </div>

          <p className="hidden shrink-0 font-mono text-[10px] text-white/50 sm:block">
            © {new Date().getFullYear()} {profile.fullName}
          </p>
        </div>
      </footer>
    </div>
  );
}
