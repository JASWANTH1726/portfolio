import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Icon } from '@/components/ui/Icon';
import { PORTFOLIO_DATA } from '@/data/portfolio';
import { useCityStore } from '@/store/useCityStore';

export function IntroScreen() {
  const phase = useCityStore((state) => state.phase);
  const reducedMotion = useCityStore((state) => state.reducedMotion);
  const enterCity = useCityStore((state) => state.enterCity);
  const openPanel = useCityStore((state) => state.openPanel);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== 'intro' || !cardRef.current) return;

    if (reducedMotion) return;

    const tween = gsap.fromTo(
      cardRef.current,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }
    );

    return () => {
      tween.kill();
    };
  }, [phase, reducedMotion]);

  if (phase !== 'intro') return null;

  const { profile } = PORTFOLIO_DATA;

  const handleOpenDossier = () => {
    enterCity();
    openPanel('overview');
  };

  return (
    <section
      aria-label="Portfolio introduction"
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#06080d]/55 px-4 py-8 backdrop-blur-[4px]"
    >
      <div ref={cardRef} className="w-full max-w-5xl">
        <GlassPanel className="overflow-hidden border-white/15 bg-[#0a0e17]/82 p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_0.85fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge tone="accent">Home Base</Badge>
                <Badge tone="cyan">{profile.eyebrow}</Badge>
              </div>

              <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#ff5757]">
                {profile.fullName}
              </p>

              <h1 className="mt-2 font-[family-name:var(--font-display)] text-6xl leading-[0.84] tracking-tight text-white uppercase sm:text-8xl">
                {profile.headlinePrimary}{' '}
                <span className="text-white/90">{profile.headlineSecondary}</span>
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
                {profile.intro}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white/65">
                <span>{profile.universityShort}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff3030]" aria-hidden="true" />
                <span>{profile.degreeShort}</span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button variant="primary" size="lg" onClick={enterCity}>
                  <Icon name="compass" size={16} />
                  Explore My World
                </Button>
                <Button variant="secondary" size="lg" onClick={handleOpenDossier}>
                  <Icon name="layers" size={16} />
                  Open Dossier
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  href={profile.assets.resumePdf}
                  download={profile.assets.resumeDownloadName}
                >
                  <Icon name="download" size={16} />
                  Download Resume
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  href={profile.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="github" size={16} />
                  GitHub
                </Button>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[290px]">
              <div className="absolute -top-4 -right-3 z-10 grid h-20 w-20 rotate-12 place-items-center rounded-full border border-white/25 bg-[#0b0f18]/90 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ff5757] shadow-lg">
                BUILD
              </div>
              <div className="rotate-2 rounded-2xl border border-white/15 bg-white/[0.04] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                <img
                  src={profile.assets.portrait}
                  alt={`${profile.fullName} portrait`}
                  width={530}
                  height={690}
                  className="h-[340px] w-full rounded-xl object-cover object-top sm:h-[370px]"
                />
              </div>
            </div>
          </div>
        </GlassPanel>
      </div>
    </section>
  );
}
