import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Icon } from '@/components/ui/Icon';
import { PORTFOLIO_DATA } from '@/data/portfolio';
import { useCityStore } from '@/store/useCityStore';
import type { PortfolioSectionId } from '@/types/portfolio';

const SECTION_TABS: readonly { id: PortfolioSectionId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
];

export function DistrictOverlay() {
  const isDrawerOpen = useCityStore((state) => state.isDrawerOpen);
  const activePanel = useCityStore((state) => state.activePanel) ?? 'overview';
  const openPanel = useCityStore((state) => state.openPanel);
  const closePanel = useCityStore((state) => state.closePanel);

  if (!isDrawerOpen) return null;

  const {
    profile,
    skills,
    experience,
    projects,
    certifications,
    districts,
  } = PORTFOLIO_DATA;

  return (
    <aside
      aria-label="Portfolio dossier"
      className="pointer-events-auto fixed inset-x-3 top-20 bottom-20 z-30 flex justify-end sm:inset-x-auto sm:right-5 sm:w-[min(640px,calc(100vw-2.5rem))]"
    >
      <GlassPanel className="flex h-full w-full flex-col overflow-hidden border-white/15 bg-[#0a0e17]/90">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff5757]">
              Portfolio Dossier · Existing Portfolio Data
            </p>
            <h2 className="mt-0.5 font-[family-name:var(--font-display)] text-2xl tracking-wide text-white uppercase">
              {profile.fullName}
            </h2>
          </div>
          <button
            type="button"
            onClick={closePanel}
            aria-label="Close dossier"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-[#ff3030] hover:text-white"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 px-5 py-2.5">
          {SECTION_TABS.map((tab) => {
            const active = activePanel === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => openPanel(tab.id)}
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? 'bg-[#c91425] text-white'
                    : 'bg-white/[0.04] text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="city-scrollbar flex-1 overflow-y-auto p-5 text-sm text-white/80">
          {activePanel === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center">
                <img
                  src={profile.assets.portrait}
                  alt={`${profile.fullName} portrait`}
                  className="h-24 w-20 shrink-0 rounded-xl object-cover object-top"
                />
                <div>
                  <Badge tone="accent">{profile.eyebrow}</Badge>
                  <p className="mt-2 leading-relaxed text-white/85">
                    {profile.professionalSummary}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-sky-300">
                  Explore City Districts
                </h3>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {districts.map((district) => (
                    <button
                      key={district.id}
                      type="button"
                      onClick={() => openPanel(district.mappedSection)}
                      className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.02] p-3 text-left transition-colors hover:border-[#ff3030]/60 hover:bg-white/[0.05]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-[#ff5757]">
                          {district.code}
                        </span>
                        <Badge
                          tone={district.status === 'foundation' ? 'emerald' : 'neutral'}
                        >
                          {district.status === 'foundation' ? 'Active Core' : 'Mapped'}
                        </Badge>
                      </div>
                      <p className="mt-1.5 font-semibold text-white">{district.name}</p>
                      <p className="mt-0.5 text-xs text-white/65">{district.subtitle}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activePanel === 'about' && (
            <div className="space-y-5">
              <p className="text-lg font-medium leading-snug text-white">
                {profile.aboutLead}
              </p>
              {profile.aboutParagraphs.map((paragraph) => (
                <p key={paragraph} className="leading-relaxed text-white/75">
                  {paragraph}
                </p>
              ))}

              <div className="space-y-3 pt-2">
                <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[#ff5757]">
                  Education
                </h3>
                {profile.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-semibold text-white">{edu.institution}</h4>
                      <span className="font-mono text-xs text-sky-300">{edu.period}</span>
                    </div>
                    <p className="mt-1 text-white/75">{edu.degree}</p>
                    <p className="mt-1 font-mono text-xs text-white/60">{edu.score}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-sky-300">
                    Interests
                  </h3>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-white/75">
                    {profile.interests.map((interest) => (
                      <li key={interest}>{interest}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-sky-300">
                    Soft Skills
                  </h3>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-white/75">
                    {profile.softSkills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'skills' && (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {skills.map((category) => (
                <article
                  key={category.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <span className="font-mono text-xs font-bold text-[#ff5757]">
                    {category.number}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-white">
                    {category.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                    {category.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {category.items.map((item) => (
                      <Badge key={item} tone="neutral">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}

          {activePanel === 'experience' && (
            <div className="space-y-4">
              {experience.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#ff5757]">
                    {item.period}
                  </span>
                  <h3 className="mt-1 text-lg font-semibold text-white">{item.role}</h3>
                  <p className="text-sm font-medium text-sky-300">{item.organization}</p>
                  {item.summary && (
                    <p className="mt-2 leading-relaxed text-white/75">{item.summary}</p>
                  )}
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-white/75">
                    {item.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}

          {activePanel === 'projects' && (
            <div className="space-y-4">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-display)] text-3xl leading-none text-[#ff3030]">
                      {project.number}
                    </span>
                    <Badge tone="accent">{project.badge}</Badge>
                  </div>

                  <h3 className="mt-2 text-xl font-semibold text-white">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/75">
                    <span className="font-semibold text-sky-200">Problem addressed: </span>
                    {project.problem}
                  </p>
                  <p className="mt-1.5 leading-relaxed text-white/80">
                    {project.description}
                  </p>
                  {project.detailedStack && (
                    <p className="mt-2 text-xs leading-relaxed text-white/65">
                      {project.detailedStack}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <Badge key={tech} tone="neutral">
                        {tech}
                      </Badge>
                    ))}
                  </div>

                  <ul className="mt-3 list-disc space-y-1 pl-4 text-xs leading-relaxed text-white/75">
                    {project.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>

                  {project.deploymentNote && (
                    <p className="mt-2.5 rounded-lg border border-sky-400/20 bg-sky-400/5 px-3 py-2 text-xs text-sky-200/85">
                      {project.deploymentNote}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {project.links.map((link) => (
                      <Button
                        key={`${project.id}-${link.label}`}
                        variant={link.kind === 'live' ? 'primary' : 'secondary'}
                        size="sm"
                        href={link.url}
                        target={link.kind === 'download' ? undefined : '_blank'}
                        rel={
                          link.kind === 'download' ? undefined : 'noopener noreferrer'
                        }
                        download={link.downloadFilename}
                      >
                        <Icon
                          name={
                            link.kind === 'github'
                              ? 'github'
                              : link.kind === 'download'
                                ? 'download'
                                : 'external'
                          }
                          size={14}
                        />
                        {link.label}
                      </Button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}

          {activePanel === 'certifications' && (
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-white/60">
                {certifications.length} Preserved Certification Entries
              </p>
              <p className="rounded-lg border border-amber-300/20 bg-amber-300/5 px-3 py-2 text-xs leading-relaxed text-amber-100/80">
                The current source includes these entries but no certificate scans or verification links.
              </p>
              {certifications.map((cert) => (
                <article
                  key={cert.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#ff5757]">
                    {cert.issuer}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-white">
                    {cert.title}
                  </h3>
                  {cert.dateLabel && (
                    <p className="mt-1 text-xs text-white/65">{cert.dateLabel}</p>
                  )}
                </article>
              ))}
            </div>
          )}

          {activePanel === 'resume' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#ff5757]">
                  Curriculum Vitae
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-3xl text-white uppercase">
                  My Resume
                </h3>
                <p className="mt-2 text-white/75">
                  One-page PDF resume preserved alongside the editable HTML source (
                  <code className="text-sky-300">resume-source.html</code>).
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    variant="primary"
                    href={profile.assets.resumePdf}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon name="external" size={15} />
                    View Resume
                  </Button>
                  <Button
                    variant="secondary"
                    href={profile.assets.resumePdf}
                    download={profile.assets.resumeDownloadName}
                  >
                    <Icon name="download" size={15} />
                    Download PDF
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activePanel === 'contact' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#ff5757]">
                  Contact
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-4xl leading-none text-white uppercase">
                  Let&apos;s Create Something Meaningful.
                </h3>
                <p className="mt-3 text-white/75">
                  Open to project discussions, internships, and creative collaborations.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    variant="primary"
                    href={`mailto:${profile.contact.email}`}
                  >
                    <Icon name="mail" size={15} />
                    Email Me
                  </Button>
                  <Button
                    variant="secondary"
                    href={`tel:${profile.contact.phone.replace(/\s+/g, '')}`}
                  >
                    <Icon name="phone" size={15} />
                    {profile.contact.phone}
                  </Button>
                  <Button
                    variant="secondary"
                    href={profile.contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon name="github" size={15} />
                    GitHub
                  </Button>
                  <Button
                    variant="secondary"
                    href={profile.contact.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon name="external" size={15} />
                    Existing Portfolio
                  </Button>
                  <Button
                    variant="secondary"
                    href={profile.assets.resumePdf}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon name="file" size={15} />
                    View Resume
                  </Button>
                  <Button
                    variant="secondary"
                    href={profile.assets.resumePdf}
                    download={profile.assets.resumeDownloadName}
                  >
                    <Icon name="download" size={15} />
                    Download Resume
                  </Button>
                </div>

                <dl className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-white/55">Email</dt>
                    <dd className="font-mono text-white/90">{profile.contact.email}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-white/55">Phone</dt>
                    <dd className="font-mono text-white/90">{profile.contact.phone}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-white/55">GitHub</dt>
                    <dd className="font-mono text-sky-300">
                      <a
                        href={profile.contact.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white"
                      >
                        {profile.contact.githubHandle}
                      </a>
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-white/55">LinkedIn</dt>
                    <dd className="text-white/65">No profile URL in the existing source</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </div>
      </GlassPanel>
    </aside>
  );
}
