import type { ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useMemo } from 'react';
import { getCityTextures } from '@/world/city/cityTextures';
import { PORTFOLIO_DATA } from '@/data/portfolio';
import { useCityStore } from '@/store/useCityStore';
import type { ProjectEntry, Vector3Tuple } from '@/types/portfolio';

/**
 * 04 — Project District: 4 distinct architectural pavilions around a central tech quad,
 * representing Jaswanth's 4 real engineering builds.
 */
export function ProjectDistrict() {
  const textures = useMemo(() => getCityTextures(), []);
  const projects = PORTFOLIO_DATA.projects;

  return (
    <group>
      {/* District paved campus deck */}
      <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
        <boxGeometry args={[9.6, 0.36, 9.6]} />
        <meshStandardMaterial
          map={textures.paverMap}
          color="#1e2536"
          roughness={0.68}
          metalness={0.24}
        />
      </mesh>

      {/* Central holographic project quad hub */}
      <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.35, 32]} />
        <meshBasicMaterial color="#ff3030" transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.45, 1.2, 6]} />
        <meshStandardMaterial
          color="#ff3030"
          emissive="#c91425"
          emissiveIntensity={1.2}
          metalness={0.5}
        />
      </mesh>

      {/* Pavilion 01 (NW): Student Link Manager & URL Shortener Relay Pylon */}
      <ProjectPavilion
        project={projects[0]}
        position={[-2.5, 0.36, -2.5]}
        labelHeight={5.1}
      >
        <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 3.6, 2.6]} />
          <meshStandardMaterial
            map={textures.facadeColorMap}
            emissiveMap={textures.facadeEmissiveMap}
            emissive="#ffffff"
            emissiveIntensity={0.5}
            metalness={0.75}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, 4.0, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.35, 1.4, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, 3.65, 0]}>
          <boxGeometry args={[2.72, 0.1, 2.72]} />
          <meshStandardMaterial color="#ff3030" emissive="#ff3030" emissiveIntensity={1.5} />
        </mesh>
      </ProjectPavilion>

      {/* Pavilion 02 (NE): NewsHub Media Atrium */}
      <ProjectPavilion
        project={projects[1]}
        position={[2.5, 0.36, -2.5]}
        labelHeight={4.2}
      >
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.9, 3.0, 2.5]} />
          <meshPhysicalMaterial
            color="#1e3a5f"
            emissive="#0c4a6e"
            emissiveIntensity={0.45}
            metalness={0.65}
            roughness={0.14}
            clearcoat={0.9}
          />
        </mesh>
        <mesh position={[0, 3.15, 0]} rotation={[0, 0, -0.14]} castShadow>
          <boxGeometry args={[3.2, 0.2, 2.8]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.7} roughness={0.25} />
        </mesh>
      </ProjectPavilion>

      {/* Pavilion 03 (SW): Vehicle Management Fleet Bay */}
      <ProjectPavilion
        project={projects[2]}
        position={[-2.5, 0.36, 2.5]}
        labelHeight={4.2}
      >
        <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 2.2, 2.6]} />
          <meshStandardMaterial color="#232c3f" metalness={0.72} roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[1.3, 1.3, 3.0, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh position={[0, 1.9, 1.34]}>
          <boxGeometry args={[2.4, 0.12, 0.08]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.5} />
        </mesh>
      </ProjectPavilion>

      {/* Pavilion 04 (SE): Skribbl Clone Creative Studio Rotunda */}
      <ProjectPavilion
        project={projects[3]}
        position={[2.5, 0.36, 2.5]}
        labelHeight={4.3}
      >
        <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.45, 1.6, 2.4, 16]} />
          <meshStandardMaterial color="#1f293d" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, 2.4, 0]}>
          <sphereGeometry args={[1.4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.68}
            roughness={0.1}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0, 2.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.42, 1.56, 32]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
      </ProjectPavilion>
    </group>
  );
}

interface ProjectPavilionProps {
  project: ProjectEntry;
  position: Vector3Tuple;
  labelHeight: number;
  children: ReactNode;
}

function ProjectPavilion({
  project,
  position,
  labelHeight,
  children,
}: ProjectPavilionProps) {
  const hoveredObjectId = useCityStore((state) => state.hoveredObjectId);
  const worldLocation = useCityStore((state) => state.worldLocation);
  const isCompact = useThree((state) => state.size.width < 640);
  const setHoveredObject = useCityStore((state) => state.setHoveredObject);
  const showObjectNotice = useCityStore((state) => state.showObjectNotice);
  const objectId = `project-${project.id}`;

  const handlePointerOver = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    setHoveredObject(objectId);
  };
  const handlePointerOut = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    setHoveredObject(null);
  };
  const handleClick = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    showObjectNotice({
      id: objectId,
      title: project.title,
      description: `Problem addressed: ${project.problem} ${project.description}`,
      section: 'projects',
    });
  };

  return (
    <group
      position={position}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {children}
      <Html
        position={[0, labelHeight, 0]}
        center
        style={{
          display:
            worldLocation === 'city' &&
            (!isCompact || hoveredObjectId === objectId)
              ? 'block'
              : 'none',
          pointerEvents: 'none',
        }}
      >
        <span className="whitespace-nowrap rounded-full border border-white/20 bg-[#090d16]/90 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.08em] text-white/85">
          {hoveredObjectId === objectId
            ? 'Open project details'
            : `${project.number} ${project.title}`}
        </span>
      </Html>
    </group>
  );
}
