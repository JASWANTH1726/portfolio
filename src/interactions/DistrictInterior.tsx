import { Html } from '@react-three/drei';
import { PORTFOLIO_DATA } from '@/data/portfolio';
import { useCityStore } from '@/store/useCityStore';
import { CITY_DISTRICTS } from '@/data/districts';
import type { DistrictId } from '@/types/portfolio';
import { playUiClick } from '@/audio/uiSounds';

export function DistrictInterior() {
  const districtId = useCityStore((state) => state.insideDistrictId);
  const isInterior = useCityStore((state) => state.worldLocation === 'interior');
  const showObjectNotice = useCityStore((state) => state.showObjectNotice);
  const setHoveredObject = useCityStore((state) => state.setHoveredObject);
  const requestReturnToCity = useCityStore((state) => state.requestReturnToCity);
  const openPanel = useCityStore((state) => state.openPanel);
  const district = CITY_DISTRICTS.find((item) => item.id === districtId) ?? CITY_DISTRICTS[0];

  const openPortfolioTerminal = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    playUiClick();
    showObjectNotice({
      id: `${district.id}-terminal`,
      title: `${district.name} information terminal`,
      description: `Open the ${district.mappedSection} portfolio section to explore this destination's verified information.`,
      section: district.mappedSection,
    });
  };

  const setScreenHovered = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    setHoveredObject(`${district.id}-interior-screen`);
  };

  const clearScreenHovered = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    setHoveredObject(null);
  };

  const useCityPortal = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    playUiClick();
    requestReturnToCity();
  };

  return (
    <group>
      <ambientLight intensity={0.55} color="#dbeafe" />
      <pointLight
        position={[0, 5.5, -4]}
        intensity={24}
        distance={24}
        color={district.accentColor}
      />
      <pointLight position={[5, 4, 4]} intensity={16} distance={20} color="#38bdf8" />

      <mesh position={[0, -0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color="#1a2434" metalness={0.48} roughness={0.42} />
      </mesh>

      <mesh position={[0, 4, -7.8]} receiveShadow>
        <boxGeometry args={[20, 8, 0.4]} />
        <meshStandardMaterial color="#101827" metalness={0.58} roughness={0.32} />
      </mesh>
      <mesh position={[-9.8, 4, 0]} receiveShadow>
        <boxGeometry args={[0.4, 8, 16]} />
        <meshStandardMaterial color="#111c2c" metalness={0.58} roughness={0.32} />
      </mesh>
      <mesh position={[9.8, 4, 0]} receiveShadow>
        <boxGeometry args={[0.4, 8, 16]} />
        <meshStandardMaterial color="#111c2c" metalness={0.58} roughness={0.32} />
      </mesh>

      <mesh position={[0, 6.1, -7.45]}>
        <boxGeometry args={[19.2, 0.08, 0.12]} />
        <meshStandardMaterial
          color={district.accentColor}
          emissive={district.accentColor}
          emissiveIntensity={1.6}
        />
      </mesh>
      <mesh position={[0, 0.02, -7.3]}>
        <boxGeometry args={[18, 0.06, 0.1]} />
        <meshStandardMaterial
          color={district.accentColor}
          emissive={district.accentColor}
          emissiveIntensity={1.2}
        />
      </mesh>

      <mesh position={[0, 3.65, -7.48]}>
        <boxGeometry args={[7.6, 4.1, 0.22]} />
        <meshStandardMaterial color="#0b1322" metalness={0.7} roughness={0.18} />
      </mesh>
      <mesh
        position={[0, 3.65, -7.34]}
        onPointerOver={setScreenHovered}
        onPointerOut={clearScreenHovered}
        onClick={openPortfolioTerminal}
      >
        <planeGeometry args={[7.1, 3.6]} />
        <meshBasicMaterial
          color="#0b1628"
          transparent
          opacity={0.94}
        />
      </mesh>
      {[-3.62, 3.62].map((x) => (
        <mesh key={x} position={[x, 3.65, -7.28]}>
          <boxGeometry args={[0.06, 3.65, 0.06]} />
          <meshStandardMaterial
            color={district.accentColor}
            emissive={district.accentColor}
            emissiveIntensity={1.6}
          />
        </mesh>
      ))}
      {[1.82, 5.48].map((y) => (
        <mesh key={y} position={[0, y, -7.28]}>
          <boxGeometry args={[7.28, 0.06, 0.06]} />
          <meshStandardMaterial
            color={district.accentColor}
            emissive={district.accentColor}
            emissiveIntensity={1.6}
          />
        </mesh>
      ))}
      <Html
        position={[0, 3.7, -7.18]}
        center
        style={{ display: isInterior ? 'block' : 'none', pointerEvents: 'auto' }}
      >
        <section
          aria-label={`${district.name} portfolio display`}
          className="w-[300px] rounded-lg border border-white/25 bg-[#080d18]/95 p-3 text-left shadow-[0_0_24px_rgba(56,189,248,0.18)]"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/55">
                {district.name} · Portfolio Display
              </p>
              <p className="mt-0.5 text-xs font-semibold text-white">{district.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => openPanel(district.mappedSection)}
              className="shrink-0 rounded border border-white/20 px-2 py-1 font-mono text-[8px] uppercase text-white/80 hover:border-white/50 hover:text-white"
            >
              Open {district.mappedSection}
            </button>
          </div>
          <div className="city-scrollbar mt-2 max-h-[105px] overflow-y-auto border-t border-white/10 pt-2 text-[9px] leading-relaxed text-white/75">
            <DistrictScreenContent districtId={district.id} />
          </div>
          {district.id === 'project-district' && (
            <p className="mt-1 font-mono text-[8px] uppercase tracking-wider text-white/40">
              Select a pavilion in the city to open its project details
            </p>
          )}
          {district.id === 'achievement-museum' && (
            <p className="mt-1 font-mono text-[8px] uppercase tracking-wider text-amber-100/60">
              No certificate scans or verification links are included in the source
            </p>
          )}
          {district.id === 'communication-hub' && (
            <p className="mt-1 font-mono text-[8px] uppercase tracking-wider text-white/40">
              LinkedIn URL is not present in the existing source
            </p>
          )}
        </section>
      </Html>

      <group position={[-3.4, 0, 1.8]}>
        <mesh position={[0, 0.75, 0]} castShadow>
          <cylinderGeometry args={[0.65, 0.8, 1.5, 8]} />
          <meshStandardMaterial color="#19273a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.55, 0]} onClick={openPortfolioTerminal}>
          <boxGeometry args={[1.45, 0.12, 1.05]} />
          <meshStandardMaterial
            color={district.accentColor}
            emissive={district.accentColor}
            emissiveIntensity={1.3}
          />
        </mesh>
        <Html
          position={[0, 2.05, 0]}
          center
          style={{ display: isInterior ? 'block' : 'none', pointerEvents: 'none' }}
        >
          <span className="whitespace-nowrap rounded-full border border-white/20 bg-[#090d16]/85 px-2.5 py-1 font-mono text-[9px] uppercase text-white/80">
            Portfolio terminal
          </span>
        </Html>
      </group>

      <group
        position={[6.3, 1.5, 1.8]}
        onPointerOver={setScreenHovered}
        onPointerOut={clearScreenHovered}
        onClick={useCityPortal}
      >
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[1.35, 0.08, 12, 40]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={1.8}
            metalness={0.25}
            roughness={0.2}
          />
        </mesh>
        <mesh>
          <circleGeometry args={[1.15, 32]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.12} />
        </mesh>
        <Html
          position={[0, 1.75, 0]}
          center
          style={{ display: isInterior ? 'block' : 'none', pointerEvents: 'none' }}
        >
          <span className="whitespace-nowrap rounded-full border border-sky-300/40 bg-[#090d16]/85 px-2.5 py-1 font-mono text-[9px] uppercase text-sky-100">
            City portal · Return
          </span>
        </Html>
      </group>

      <Html
        position={[0, 6.8, -7.2]}
        center
        style={{ display: isInterior ? 'block' : 'none', pointerEvents: 'none' }}
      >
        <div className="rounded-full border border-white/15 bg-[#080d18]/75 px-4 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/75">
          {district.code} · {district.name}
        </div>
      </Html>
    </group>
  );
}

function DistrictScreenContent({ districtId }: { districtId: DistrictId }) {
  const { profile, projects, skills, experience, certifications } = PORTFOLIO_DATA;

  if (districtId === 'profile-tower') {
    return (
      <div className="space-y-2">
        <p>{profile.aboutLead}</p>
        {profile.aboutParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {profile.education.map((education) => (
          <p key={education.id}>
            <strong>{education.institution}:</strong> {education.degree} · {education.period} · {education.score}
          </p>
        ))}
        <p><strong>Career interests:</strong> {profile.interests.join(' · ')}</p>
      </div>
    );
  }

  if (districtId === 'innovation-lab') {
    return (
      <div className="space-y-2">
        {skills.map((category) => (
          <p key={category.id}>
            <strong>{category.title}:</strong> {category.items.join(', ')}
          </p>
        ))}
      </div>
    );
  }

  if (districtId === 'career-centre') {
    return (
      <div className="space-y-2">
        {experience.map((entry) => (
          <article key={entry.id}>
            <p><strong>{entry.role}</strong> · {entry.organization} · {entry.period}</p>
            {entry.summary && <p>{entry.summary}</p>}
            <ul className="list-disc pl-3">
              {entry.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
            </ul>
          </article>
        ))}
      </div>
    );
  }

  if (districtId === 'project-district') {
    return (
      <div className="space-y-3">
        {projects.map((project) => (
          <article key={project.id} className="border-b border-white/10 pb-2">
            <h4 className="font-semibold text-white">{project.number} · {project.title}</h4>
            <p><strong>Problem addressed:</strong> {project.problem}</p>
            <p>{project.description}</p>
            <p><strong>Features:</strong> {project.highlights.join(' ')}</p>
            <p><strong>Technology:</strong> {project.techStack.join(' · ')}</p>
            {project.detailedStack && <p><strong>Detailed stack:</strong> {project.detailedStack}</p>}
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
              {project.links.map((link) => (
                <a
                  key={`${project.id}-${link.label}`}
                  href={link.url}
                  target={link.kind === 'download' ? undefined : '_blank'}
                  rel={link.kind === 'download' ? undefined : 'noopener noreferrer'}
                  download={link.downloadFilename}
                  className="text-sky-200 underline decoration-sky-200/40 underline-offset-2 hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </div>
            {project.deploymentNote && <p>{project.deploymentNote}</p>}
          </article>
        ))}
      </div>
    );
  }

  if (districtId === 'achievement-museum') {
    return (
      <div className="space-y-1.5">
        {certifications.map((certificate) => (
          <p key={certificate.id}>
            <strong>{certificate.title}</strong> · {certificate.issuer}
            {certificate.dateLabel ? ` · ${certificate.dateLabel}` : ''}
          </p>
        ))}
      </div>
    );
  }

  if (districtId === 'communication-hub') {
    return (
      <div className="space-y-1.5">
        <p><strong>Email:</strong> <a className="text-sky-200 underline" href={`mailto:${profile.contact.email}`}>{profile.contact.email}</a></p>
        <p><strong>Phone:</strong> <a className="text-sky-200 underline" href={`tel:${profile.contact.phone.replace(/\s+/g, '')}`}>{profile.contact.phone}</a></p>
        <p><strong>GitHub:</strong> <a className="text-sky-200 underline" href={profile.contact.github} target="_blank" rel="noopener noreferrer">{profile.contact.githubHandle}</a></p>
        <p><strong>Existing portfolio:</strong> <a className="text-sky-200 underline" href={profile.contact.portfolioUrl} target="_blank" rel="noopener noreferrer">{profile.contact.portfolioUrl}</a></p>
        <p><strong>Resume:</strong> <a className="text-sky-200 underline" href={profile.assets.resumePdf} target="_blank" rel="noopener noreferrer">View PDF</a> · <a className="text-sky-200 underline" href={profile.assets.resumePdf} download={profile.assets.resumeDownloadName}>Download PDF</a></p>
      </div>
    );
  }

  return <p>{profile.intro}</p>;
}
