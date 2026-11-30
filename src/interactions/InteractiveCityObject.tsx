import { useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Group, MathUtils, Mesh } from 'three';
import type { PortfolioSectionId } from '@/types/portfolio';
import { useCityStore } from '@/store/useCityStore';
import { playUiClick } from '@/audio/uiSounds';

type InteractiveObjectKind = 'artifact' | 'terminal';

interface InteractiveCityObjectProps {
  id: string;
  title: string;
  description: string;
  position: [number, number, number];
  accentColor: string;
  kind: InteractiveObjectKind;
  section?: PortfolioSectionId;
}

export function InteractiveCityObject({
  id,
  title,
  description,
  position,
  accentColor,
  kind,
  section,
}: InteractiveCityObjectProps) {
  const objectRef = useRef<Group>(null);
  const coreRef = useRef<Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  const isCollected = useCityStore((state) => state.collectedItemIds.includes(id));
  const worldLocation = useCityStore((state) => state.worldLocation);
  const reducedMotion = useCityStore((state) => state.reducedMotion);
  const isCompact = useThree((state) => state.size.width < 640);
  const setHoveredObject = useCityStore((state) => state.setHoveredObject);
  const collectTechnologyItem = useCityStore((state) => state.collectTechnologyItem);
  const showObjectNotice = useCityStore((state) => state.showObjectNotice);

  useFrame((state, delta) => {
    if (objectRef.current && kind === 'artifact') {
      objectRef.current.position.y = position[1] +
        (reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 2) * 0.14);
      if (!reducedMotion) objectRef.current.rotation.y += delta * 0.55;
    }

    if (coreRef.current) {
      const targetScale = isHovered && !reducedMotion ? 1.12 : 1;
      coreRef.current.scale.setScalar(
        MathUtils.damp(coreRef.current.scale.x, targetScale, 8, delta)
      );
    }
  });

  if (kind === 'artifact' && isCollected) return null;

  const handlePointerOver = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    setIsHovered(true);
    setHoveredObject(id);
  };

  const handlePointerOut = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    setIsHovered(false);
    setHoveredObject(null);
  };

  const handleClick = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    playUiClick();
    if (kind === 'artifact') {
      collectTechnologyItem(id, title);
      return;
    }
    showObjectNotice({
      id,
      title,
      description,
      section,
    });
  };

  if (kind === 'terminal') {
    return (
      <group
        ref={objectRef}
        position={position}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <mesh position={[0, 0.62, 0]} castShadow>
          <boxGeometry args={[0.72, 1.24, 0.58]} />
          <meshStandardMaterial color="#172235" metalness={0.78} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.3, -0.02]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[1.3, 0.76, 0.12]} />
          <meshStandardMaterial color="#0b1628" metalness={0.7} roughness={0.2} />
        </mesh>
        <mesh ref={coreRef} position={[0, 1.3, 0.055]} rotation={[-0.12, 0, 0]}>
          <planeGeometry args={[1.12, 0.58]} />
          <meshBasicMaterial
            color={isHovered ? '#dffaff' : accentColor}
            transparent
            opacity={0.9}
          />
        </mesh>
        <mesh position={[0, 0.13, 0]} castShadow>
          <boxGeometry args={[1.05, 0.16, 0.85]} />
          <meshStandardMaterial color="#26364a" metalness={0.65} roughness={0.35} />
        </mesh>
        <Html
          position={[0, 1.92, 0]}
          center
          style={{
            display: worldLocation === 'city' && (!isCompact || isHovered) ? 'block' : 'none',
            pointerEvents: 'none',
          }}
        >
          <span className="whitespace-nowrap rounded-full border border-white/20 bg-[#090d16]/85 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/85">
            {isHovered ? 'Tap to open' : title}
          </span>
        </Html>
      </group>
    );
  }

  return (
    <group
      ref={objectRef}
      position={position}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <mesh ref={coreRef} castShadow>
        <octahedronGeometry args={[0.46, 1]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={isHovered ? 2.4 : 1.4}
          metalness={0.55}
          roughness={0.2}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.68, 0.035, 8, 28]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.8} />
      </mesh>
      <Html
        position={[0, 0.92, 0]}
        center
        style={{
          display: worldLocation === 'city' && (!isCompact || isHovered) ? 'block' : 'none',
          pointerEvents: 'none',
        }}
      >
        <span className="whitespace-nowrap rounded-full border border-white/20 bg-[#090d16]/85 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-white/85">
          {isHovered ? 'Collect · +25' : 'Tech artifact'}
        </span>
      </Html>
    </group>
  );
}
