import { useRef, useState, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { MathUtils, type Group, type Mesh } from 'three';
import { EXPERIENCE_DATA } from '@/data/experience';
import { PORTFOLIO_DATA } from '@/data/portfolio';
import { CERTIFICATIONS_DATA } from '@/data/certifications';
import { useCityStore } from '@/store/useCityStore';
import type { SkillCategory } from '@/types/portfolio';

const SCREEN_CLASS =
  'w-[260px] rounded-md border border-white/20 bg-[#0a1018]/95 p-3 text-left text-white shadow-[0_12px_36px_rgba(0,0,0,0.42)]';

function Screen({
  position,
  eyebrow,
  title,
  accent,
  children,
}: {
  position: [number, number, number];
  eyebrow: string;
  title: string;
  accent: string;
  children: ReactNode;
}) {
  return (
    <Html position={position} center style={{ pointerEvents: 'auto' }}>
      <section className={SCREEN_CLASS} style={{ borderColor: `${accent}66` }}>
        <p className="font-mono text-[9px] uppercase tracking-[0.18em]" style={{ color: accent }}>
          {eyebrow}
        </p>
        <h3 className="mt-1 text-sm font-semibold tracking-wide">{title}</h3>
        <div className="mt-2 border-t border-white/10 pt-2 text-[10px] leading-relaxed text-white/75">
          {children}
        </div>
      </section>
    </Html>
  );
}

function Floor({ color, accent }: { color: string; accent: string }) {
  return (
    <group>
      <mesh position={[0, -0.11, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color={color} roughness={0.62} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.012, -7.35]}>
        <boxGeometry args={[19.6, 0.035, 0.06]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.55} />
      </mesh>
    </group>
  );
}

export function CentralAtrium() {
  const { districts, profile } = PORTFOLIO_DATA;
  const openPanel = useCityStore((state) => state.openPanel);

  return (
    <group>
      <Floor color="#20242c" accent="#d6b77c" />
      <ambientLight intensity={0.3} color="#e2e8ee" />
      <pointLight position={[0, 7, 0]} intensity={40} distance={22} color="#f2d89e" />
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[7.4, 7.7, 0.32, 48]} />
        <meshStandardMaterial color="#343944" metalness={0.48} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.8, 3.05, 64]} />
        <meshStandardMaterial color="#d6b77c" emissive="#d6b77c" emissiveIntensity={0.65} />
      </mesh>
      {[0, 1, 2].map((index) => (
        <mesh
          key={index}
          position={[0, 4.5 + index * 0.75, 0]}
          rotation={[Math.PI / 2, 0, index * 0.35]}
        >
          <torusGeometry args={[3.5 + index * 0.45, 0.055, 12, 64]} />
          <meshStandardMaterial color="#9ba9b2" metalness={0.88} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 1.65, 0]} castShadow>
        <cylinderGeometry args={[1.15, 1.65, 2.4, 8]} />
        <meshStandardMaterial color="#4b4d4d" metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh position={[0, 3.02, 0]}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color="#e7c982" emissive="#c9a756" emissiveIntensity={0.7} metalness={0.5} roughness={0.22} />
      </mesh>
      <mesh position={[0, 3.35, -7.45]}>
        <boxGeometry args={[18.5, 6.7, 0.36]} />
        <meshStandardMaterial color="#2a3038" metalness={0.72} roughness={0.32} />
      </mesh>
      <Screen position={[0, 3.65, -7.2]} eyebrow="City directory" title={profile.fullName} accent="#e3c682">
        <p>{profile.intro}</p>
        <div className="mt-2 grid grid-cols-2 gap-1">
          {districts.filter((district) => district.id !== 'central-plaza').map((district) => (
            <button
              key={district.id}
              type="button"
              onClick={() => openPanel(district.mappedSection)}
              className="rounded border border-white/10 px-2 py-1 text-left text-[8px] text-white/75 hover:border-white/35 hover:text-white"
            >
              <span className="font-mono text-amber-100">{district.code}</span> · {district.name}
            </button>
          ))}
        </div>
      </Screen>
    </group>
  );
}

export function ProfileWorkspace() {
  const { profile } = PORTFOLIO_DATA;
  const frameRef = useRef<Group>(null);

  useFrame((state, delta) => {
    if (frameRef.current) {
      frameRef.current.rotation.y = MathUtils.damp(
        frameRef.current.rotation.y,
        Math.sin(state.clock.elapsedTime * 0.2) * 0.025,
        2,
        delta
      );
    }
  });

  return (
    <group>
      <Floor color="#28251f" accent="#c7a77b" />
      <ambientLight intensity={0.28} color="#f6e8d1" />
      <spotLight position={[-3, 7, 2]} intensity={70} angle={0.7} penumbra={0.65} color="#f3d9b2" castShadow />
      <pointLight position={[5, 5, -4]} intensity={18} distance={20} color="#9cc8d8" />

      <mesh position={[0, 3.5, -7.6]} receiveShadow>
        <boxGeometry args={[19.7, 7, 0.42]} />
        <meshStandardMaterial color="#342d25" roughness={0.78} />
      </mesh>
      <mesh position={[0, 3.5, -7.34]}>
        <boxGeometry args={[12.5, 5.3, 0.05]} />
        <meshPhysicalMaterial color="#587888" metalness={0.15} roughness={0.18} transparent opacity={0.44} clearcoat={0.8} />
      </mesh>
      {[-5.8, -3.8, 3.8, 5.8].map((x) => (
        <mesh key={x} position={[x, 3.5, -7.24]}>
          <boxGeometry args={[0.1, 5.5, 0.12]} />
          <meshStandardMaterial color="#b49a74" metalness={0.7} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 6.95, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[8.4, 0.11, 12, 48, Math.PI]} />
        <meshStandardMaterial color="#88765e" metalness={0.55} roughness={0.35} />
      </mesh>

      <group ref={frameRef}>
        <mesh position={[0, 0.48, 0.2]} castShadow receiveShadow>
          <boxGeometry args={[5.2, 0.18, 2.2]} />
          <meshStandardMaterial color="#604a36" roughness={0.35} metalness={0.12} />
        </mesh>
        {[-2.3, 2.3].map((x) => (
          <mesh key={x} position={[x, 0.22, 0.2]} castShadow>
            <boxGeometry args={[0.12, 0.52, 1.8]} />
            <meshStandardMaterial color="#3a3028" metalness={0.35} roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[0, 1.18, -0.65]} rotation={[-0.1, 0, 0]}>
          <boxGeometry args={[1.65, 0.95, 0.08]} />
          <meshStandardMaterial color="#0d1722" metalness={0.5} roughness={0.2} emissive="#183246" emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[0, 0.98, 0.95]}>
          <boxGeometry args={[1.9, 0.08, 0.1]} />
          <meshStandardMaterial color="#c7a77b" emissive="#c7a77b" emissiveIntensity={0.4} />
        </mesh>
      </group>
      <group position={[-3.4, 0, 0.8]}>
        <mesh position={[0, 0.62, 0]} castShadow>
          <cylinderGeometry args={[0.56, 0.62, 1.24, 8]} />
          <meshStandardMaterial color="#4b4035" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.6, 0.6, 0.12, 8]} />
          <meshStandardMaterial color="#bba17b" metalness={0.58} roughness={0.32} />
        </mesh>
      </group>
      {[-7.4, 7.4].map((x) => (
        <group key={x} position={[x, 0, -4.8]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <boxGeometry args={[0.22, 3.6, 0.22]} />
            <meshStandardMaterial color="#817258" roughness={0.68} />
          </mesh>
          {[0.9, 1.8, 2.7].map((y) => (
            <mesh key={y} position={[0.22, y, 0]}>
              <boxGeometry args={[0.9, 0.06, 1.1]} />
              <meshStandardMaterial color="#b49a74" roughness={0.45} />
            </mesh>
          ))}
          <mesh position={[0.28, 2.04, 0]}>
            <boxGeometry args={[0.16, 0.34, 0.62]} />
            <meshStandardMaterial color="#6e8790" roughness={0.5} />
          </mesh>
        </group>
      ))}

      <Screen position={[-4.3, 3.55, -7.05]} eyebrow="Profile / 01" title="Introduction" accent="#ddbf91">
        <p>{profile.aboutLead}</p>
        <p className="mt-2">{profile.professionalSummary}</p>
        <p className="mt-2 font-mono text-white/50">{profile.interests.join(' · ')}</p>
      </Screen>
      <Screen position={[4.2, 3.55, -7.05]} eyebrow="Education / 02" title="Academic record" accent="#9cc8d8">
        <div className="space-y-2">
          {profile.education.map((education) => (
            <article key={education.id} className="border-l border-[#9cc8d8]/60 pl-2">
              <p className="font-semibold text-white">{education.institution}</p>
              <p>{education.degree}</p>
              <p className="font-mono text-white/50">{education.period} · {education.score}</p>
            </article>
          ))}
        </div>
      </Screen>
      <Screen position={[0, 3.25, 4.2]} eyebrow="Journey / 03" title="Career timeline" accent="#c7a77b">
        <div className="space-y-2">
          {EXPERIENCE_DATA.map((entry) => (
            <article key={entry.id}>
              <p className="font-semibold text-white">{entry.role} · {entry.organization}</p>
              <p className="font-mono text-white/50">{entry.period}</p>
            </article>
          ))}
        </div>
      </Screen>
    </group>
  );
}

function LabConsole({
  position,
  category,
  selected,
  onSelect,
}: {
  position: [number, number, number];
  category: SkillCategory;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.68, 0]} castShadow onClick={onSelect}>
        <boxGeometry args={[2.1, 1.2, 1.25]} />
        <meshStandardMaterial color="#263643" metalness={0.76} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.42, -0.38]} rotation={[-0.14, 0, 0]} onClick={onSelect}>
        <boxGeometry args={[1.82, 0.72, 0.08]} />
        <meshStandardMaterial
          color="#07121a"
          emissive={selected ? '#38bdf8' : '#164252'}
          emissiveIntensity={selected ? 0.65 : 0.2}
          metalness={0.3}
        />
      </mesh>
      <Html position={[0, 1.45, -0.31]} center style={{ pointerEvents: 'auto' }}>
        <button
          type="button"
          onClick={onSelect}
          className="min-w-[155px] rounded border border-sky-300/30 bg-[#06111a]/95 px-2 py-1.5 text-center font-mono text-[9px] uppercase text-sky-100 hover:border-sky-200"
        >
          {category.title}
          <span className="mt-0.5 block text-[8px] text-white/55">Select workstation</span>
        </button>
      </Html>
    </group>
  );
}

export function TechnologyLab() {
  const { skills } = PORTFOLIO_DATA;
  const [selectedId, setSelectedId] = useState(skills[0]?.id ?? '');
  const selected = skills.find((item) => item.id === selectedId) ?? skills[0];
  const ringRef = useRef<Mesh>(null);
  const showObjectNotice = useCityStore((state) => state.showObjectNotice);

  useFrame((state, delta) => {
    if (ringRef.current) ringRef.current.rotation.y += delta * 0.12;
    if (ringRef.current) {
      ringRef.current.position.y = 4 + Math.sin(state.clock.elapsedTime * 0.7) * 0.08;
    }
  });

  if (!selected) return null;

  return (
    <group>
      <Floor color="#111a24" accent="#63c7d7" />
      <ambientLight intensity={0.32} color="#bddbea" />
      <pointLight position={[0, 5.8, 0]} intensity={30} distance={18} color="#7dd3fc" />
      <pointLight position={[-7, 4, -5]} intensity={20} distance={15} color="#a8d7e7" />

      <mesh position={[0, 3.7, -7.6]} receiveShadow>
        <boxGeometry args={[19.5, 7.4, 0.35]} />
        <meshStandardMaterial color="#1b2b38" metalness={0.52} roughness={0.36} />
      </mesh>
      <mesh position={[0, 3.7, -7.36]}>
        <boxGeometry args={[18.5, 6.8, 0.05]} />
        <meshPhysicalMaterial color="#66b6c6" transparent opacity={0.14} metalness={0.2} roughness={0.2} />
      </mesh>
      {[-7, -3.5, 0, 3.5, 7].map((x) => (
        <mesh key={x} position={[x, 3.6, -7.1]}>
          <boxGeometry args={[0.09, 6.8, 0.12]} />
          <meshStandardMaterial color="#66838c" metalness={0.78} roughness={0.24} />
        </mesh>
      ))}
      <mesh ref={ringRef} position={[0, 4, -2]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.3, 0.045, 12, 64]} />
        <meshStandardMaterial color="#63c7d7" emissive="#63c7d7" emissiveIntensity={1.1} />
      </mesh>
      <group position={[0, 1.45, -2.1]}>
        <mesh castShadow>
          <cylinderGeometry args={[1.3, 1.55, 2.8, 12]} />
          <meshStandardMaterial color="#354553" metalness={0.78} roughness={0.25} />
        </mesh>
        <mesh position={[0, 1.48, 0]}>
          <cylinderGeometry args={[1.34, 1.34, 0.08, 32]} />
          <meshStandardMaterial color="#63c7d7" emissive="#63c7d7" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {skills.slice(0, 3).map((category, index) => (
        <LabConsole
          key={category.id}
          position={[-5.2 + index * 5.2, 0, 3.4]}
          category={category}
          selected={category.id === selectedId}
          onSelect={() => setSelectedId(category.id)}
        />
      ))}
      <Screen position={[0, 3.55, -7.02]} eyebrow="Research terminal" title={selected.title} accent="#7dd3fc">
        <p>{selected.summary}</p>
        <p className="mt-2">{selected.items.join(' · ')}</p>
        <button
          type="button"
          onClick={() =>
            showObjectNotice({
              id: `skills-${selected.id}`,
              title: `${selected.title} workstation`,
              description: selected.items.join(', '),
              section: 'skills',
            })
          }
          className="mt-2 rounded border border-sky-200/30 px-2 py-1 font-mono text-[8px] uppercase text-sky-100 hover:border-sky-100"
        >
          Open skills dossier
        </button>
      </Screen>
    </group>
  );
}

export function CareerExhibition() {
  const [selectedId, setSelectedId] = useState(EXPERIENCE_DATA[0]?.id ?? '');
  const selected = EXPERIENCE_DATA.find((item) => item.id === selectedId) ?? EXPERIENCE_DATA[0];

  return (
    <group>
      <Floor color="#27231d" accent="#d4aa68" />
      <ambientLight intensity={0.32} color="#f2dec0" />
      <spotLight position={[0, 8, 0]} intensity={65} angle={0.9} penumbra={0.7} color="#ffe7bd" castShadow />
      <mesh position={[0, 3.7, -7.5]}>
        <boxGeometry args={[19.6, 7.4, 0.42]} />
        <meshStandardMaterial color="#382d23" roughness={0.65} metalness={0.35} />
      </mesh>
      <mesh position={[0, 7.15, 0]} castShadow>
        <boxGeometry args={[18.8, 0.22, 14.8]} />
        <meshStandardMaterial color="#423629" metalness={0.72} roughness={0.35} />
      </mesh>
      {EXPERIENCE_DATA.map((entry, index) => {
        const x = (index - (EXPERIENCE_DATA.length - 1) / 2) * 6.1;
        const active = entry.id === selectedId;
        return (
          <group key={entry.id} position={[x, 0, 0]}>
            <mesh position={[0, 0.18, 0]} receiveShadow>
              <boxGeometry args={[5.25, 0.36, 8.5]} />
              <meshStandardMaterial color={active ? '#4a3b2b' : '#342d25'} roughness={0.48} metalness={0.4} />
            </mesh>
            <mesh position={[0, 2.55, -3.65]} castShadow>
              <boxGeometry args={[5.25, 5.1, 0.24]} />
              <meshStandardMaterial color={active ? '#64523d' : '#463a2c'} roughness={0.5} metalness={0.5} />
            </mesh>
            <mesh position={[0, 5.15, -3.48]}>
              <boxGeometry args={[4.8, 0.08, 0.12]} />
              <meshStandardMaterial color="#d4aa68" emissive="#d4aa68" emissiveIntensity={active ? 1 : 0.28} />
            </mesh>
            <mesh position={[0, 1.55, 0.4]} castShadow>
              <boxGeometry args={[2.8, 0.14, 1.4]} />
              <meshStandardMaterial color="#7a6244" metalness={0.6} roughness={0.32} />
            </mesh>
            <mesh position={[-2.52, 2.5, 0]} castShadow>
              <boxGeometry args={[0.12, 5, 7.4]} />
              <meshStandardMaterial color="#a18a69" metalness={0.75} roughness={0.32} />
            </mesh>
            <mesh position={[2.52, 2.5, 0]} castShadow>
              <boxGeometry args={[0.12, 5, 7.4]} />
              <meshStandardMaterial color="#a18a69" metalness={0.75} roughness={0.32} />
            </mesh>
            <mesh
              position={[0, 5.55, -3.35]}
              onClick={() => setSelectedId(entry.id)}
            >
              <boxGeometry args={[3.9, 0.6, 0.12]} />
              <meshStandardMaterial color={active ? '#c28d4b' : '#6e604a'} emissive="#a66b32" emissiveIntensity={active ? 0.36 : 0.06} />
            </mesh>
            <Html position={[0, 5.55, -3.24]} center style={{ pointerEvents: 'auto' }}>
              <button
                type="button"
                onClick={() => setSelectedId(entry.id)}
                className="min-w-[205px] rounded border border-amber-100/25 bg-[#1a1510]/95 px-2 py-1.5 text-center text-[9px] text-white hover:border-amber-100/70"
              >
                <span className="block font-mono uppercase tracking-wider text-amber-200">{entry.organization}</span>
                <span className="mt-0.5 block">{entry.role}</span>
              </button>
            </Html>
          </group>
        );
      })}
      {selected && (
        <Screen position={[0, 3.25, 4.25]} eyebrow="Career archive" title={`${selected.role} · ${selected.organization}`} accent="#e6bf82">
          <p className="font-mono text-white/55">{selected.period}</p>
          {selected.summary && <p className="mt-1">{selected.summary}</p>}
          <ul className="mt-2 list-disc space-y-1 pl-4">
            {selected.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
          </ul>
        </Screen>
      )}
    </group>
  );
}

function CertificateCase({
  index,
  position,
  selected,
  onSelect,
}: {
  index: number;
  position: [number, number, number];
  selected: boolean;
  onSelect: () => void;
}) {
  const caseRef = useRef<Group>(null);
  useFrame((state, delta) => {
    if (caseRef.current) {
      const target = selected ? 1.06 : 1;
      caseRef.current.scale.setScalar(MathUtils.damp(caseRef.current.scale.x, target, 8, delta));
      caseRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3 + index) * 0.025;
    }
  });

  return (
    <group ref={caseRef} position={position} onClick={onSelect}>
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.8, 0.72, 8]} />
        <meshStandardMaterial color="#20312f" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[0, 1.28, 0]}>
        <boxGeometry args={[1.3, 1.1, 0.95]} />
        <meshPhysicalMaterial
          color="#d2f3df"
          transparent
          opacity={selected ? 0.17 : 0.1}
          roughness={0.08}
          metalness={0.12}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0, 0.92, 0]}>
        <boxGeometry args={[1.34, 0.06, 0.99]} />
        <meshStandardMaterial
          color="#59c89c"
          emissive="#59c89c"
          emissiveIntensity={selected ? 1.15 : 0.42}
        />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <boxGeometry args={[0.68, 0.72, 0.06]} />
        <meshStandardMaterial color="#e8e1cf" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.13, 0.045]}>
        <boxGeometry args={[0.44, 0.045, 0.012]} />
        <meshStandardMaterial color="#59665f" />
      </mesh>
      <pointLight position={[0, 2.05, 0]} intensity={selected ? 8 : 3.2} distance={3.5} color="#9bf2c9" />
    </group>
  );
}

export function AchievementGallery() {
  const [selectedId, setSelectedId] = useState(CERTIFICATIONS_DATA[0]?.id ?? '');
  const selected = CERTIFICATIONS_DATA.find((item) => item.id === selectedId) ?? CERTIFICATIONS_DATA[0];
  const columns = [-6.4, -3.2, 0, 3.2, 6.4];

  return (
    <group>
      <Floor color="#182522" accent="#72c99e" />
      <ambientLight intensity={0.27} color="#d6e8d9" />
      <pointLight position={[0, 7, 0]} intensity={32} distance={20} color="#b5e7cc" />
      <mesh position={[0, 3.65, -7.55]} receiveShadow>
        <boxGeometry args={[19.6, 7.3, 0.4]} />
        <meshStandardMaterial color="#1c2d29" metalness={0.62} roughness={0.32} />
      </mesh>
      <mesh position={[0, 6.2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[7.8, 0.18, 16, 64, Math.PI]} />
        <meshStandardMaterial color="#90a99c" metalness={0.78} roughness={0.22} />
      </mesh>
      <mesh position={[0, 6.9, -1.2]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.1, 48]} />
        <meshPhysicalMaterial color="#9df2c7" transparent opacity={0.18} roughness={0.1} />
      </mesh>
      {CERTIFICATIONS_DATA.map((certificate, index) => {
        const row = index < 5 ? 0 : 1;
        const column = index % 5;
        return (
          <CertificateCase
            key={certificate.id}
            index={index}
            position={[columns[column], 0, row === 0 ? -3.4 : 2.5]}
            selected={certificate.id === selectedId}
            onSelect={() => setSelectedId(certificate.id)}
          />
        );
      })}
      {selected && (
        <Screen position={[0, 3.55, -7.06]} eyebrow="Certificate register" title={selected.title} accent="#8de0b0">
          <p className="text-white">{selected.issuer}</p>
          {selected.dateLabel && <p className="mt-1 font-mono text-white/55">{selected.dateLabel}</p>}
          <p className="mt-2 text-white/55">
            Text record from the portfolio. A scanned certificate or verification URL is not included.
          </p>
        </Screen>
      )}
    </group>
  );
}

function ContactBeacon({
  position,
  label,
  href,
  accent,
}: {
  position: [number, number, number];
  label: string;
  href: string;
  accent: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.34, 0.48, 1.5, 12]} />
        <meshStandardMaterial color="#243443" metalness={0.8} roughness={0.23} />
      </mesh>
      <mesh position={[0, 1.56, 0]}>
        <sphereGeometry args={[0.28, 20, 16]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} />
      </mesh>
      <Html position={[0, 2.1, 0]} center style={{ pointerEvents: 'auto' }}>
        <a
          href={href}
          target={href.startsWith('http') ? '_blank' : undefined}
          rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
          className="whitespace-nowrap rounded border border-white/20 bg-[#08121b]/95 px-3 py-2 font-mono text-[9px] uppercase tracking-wider text-white hover:border-cyan-100"
        >
          {label}
        </a>
      </Html>
    </group>
  );
}

export function CommunicationStation() {
  const { profile } = PORTFOLIO_DATA;
  const waveRef = useRef<Group>(null);

  useFrame((state, delta) => {
    if (waveRef.current) {
      waveRef.current.rotation.y = MathUtils.damp(
        waveRef.current.rotation.y,
        Math.sin(state.clock.elapsedTime * 0.35) * 0.08,
        3,
        delta
      );
    }
  });

  return (
    <group>
      <Floor color="#14232b" accent="#5cc6d1" />
      <ambientLight intensity={0.3} color="#c6e7e9" />
      <pointLight position={[0, 5.8, -2]} intensity={28} distance={18} color="#57c3d1" />
      <mesh position={[0, 3.5, -7.6]} receiveShadow>
        <boxGeometry args={[19.6, 7, 0.4]} />
        <meshStandardMaterial color="#18313a" metalness={0.76} roughness={0.24} />
      </mesh>
      {[-8, -4, 0, 4, 8].map((x) => (
        <mesh key={x} position={[x, 3.4, -7.32]}>
          <boxGeometry args={[0.08, 6.8, 0.08]} />
          <meshStandardMaterial color="#4e7a80" metalness={0.86} roughness={0.2} />
        </mesh>
      ))}
      <group ref={waveRef} position={[0, 3.2, -2]}>
        {[1.4, 2.1, 2.8].map((radius, index) => (
          <mesh key={radius} rotation={[Math.PI / 2, 0, index * 0.4]}>
            <torusGeometry args={[radius, 0.028, 8, 64]} />
            <meshStandardMaterial
              color={index === 1 ? '#a7e8e8' : '#5cc6d1'}
              emissive="#5cc6d1"
              emissiveIntensity={0.6}
              transparent
              opacity={0.7}
            />
          </mesh>
        ))}
        <mesh>
          <icosahedronGeometry args={[0.42, 1]} />
          <meshPhysicalMaterial color="#b6e9e9" metalness={0.3} roughness={0.16} clearcoat={1} />
        </mesh>
      </group>
      <mesh position={[0, 0.55, 0.1]} castShadow receiveShadow>
        <cylinderGeometry args={[3.6, 4.1, 0.7, 40]} />
        <meshStandardMaterial color="#263a42" metalness={0.78} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.93, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.32, 48]} />
        <meshStandardMaterial color="#5cc6d1" emissive="#5cc6d1" emissiveIntensity={0.75} />
      </mesh>
      <ContactBeacon position={[-5.4, 0, 1]} label="Email" href={`mailto:${profile.contact.email}`} accent="#67cdd7" />
      <ContactBeacon position={[-1.8, 0, 1]} label="GitHub" href={profile.contact.github} accent="#9fc9d0" />
      <ContactBeacon position={[1.8, 0, 1]} label="Resume" href={profile.assets.resumePdf} accent="#c2d8d8" />
      <ContactBeacon position={[5.4, 0, 1]} label="Call" href={`tel:${profile.contact.phone.replace(/\s+/g, '')}`} accent="#67cdd7" />
      <Screen position={[0, 3.55, -7.02]} eyebrow="Open channels" title="Communication relay" accent="#7ed8df">
        <p>{profile.fullName} · {profile.eyebrow}</p>
        <p className="mt-2">{profile.contact.email}</p>
        <p className="mt-1">{profile.contact.phone}</p>
        <p className="mt-2 text-white/55">Choose a lit beacon to open the corresponding email, profile, resume, or phone link.</p>
      </Screen>
    </group>
  );
}
