import { useRef, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Group, MathUtils, Mesh } from 'three';
import { useInteractiveDistrict } from '@/interactions/useInteraction';
import type { CityDistrict } from '@/types/portfolio';
import { useCityStore } from '@/store/useCityStore';

interface DistrictTriggerProps {
  district: CityDistrict;
  labelHeight?: number;
  triggerRadius?: number;
  highlightRadius?: number;
  triggerHeight?: number;
  children: ReactNode;
}

export function DistrictTrigger({
  district,
  labelHeight = 7.5,
  triggerRadius = 6.2,
  highlightRadius,
  triggerHeight = 6,
  children,
}: DistrictTriggerProps) {
  const ringRadius = highlightRadius ?? triggerRadius;
  const { isActive, isHovered, handlers } = useInteractiveDistrict(district.id);
  const entryPendingDistrictId = useCityStore((state) => state.entryPendingDistrictId);
  const worldLocation = useCityStore((state) => state.worldLocation);
  const reducedMotion = useCityStore((state) => state.reducedMotion);
  const isCompact = useThree((state) => state.size.width < 640);
  const visualsRef = useRef<Group>(null);
  const leftDoorRef = useRef<Group>(null);
  const rightDoorRef = useRef<Group>(null);
  const portalRef = useRef<Mesh>(null);
  const isEntering = entryPendingDistrictId === district.id;

  useFrame((state, delta) => {
    if (visualsRef.current) {
      const targetScale = isHovered && !reducedMotion ? 1.018 : 1;
      visualsRef.current.scale.setScalar(
        MathUtils.damp(visualsRef.current.scale.x, targetScale, 7, delta)
      );
    }

    if (leftDoorRef.current && rightDoorRef.current) {
      const opening = isEntering && !reducedMotion;
      leftDoorRef.current.rotation.y = MathUtils.damp(
        leftDoorRef.current.rotation.y,
        opening ? -1.05 : 0,
        7,
        delta
      );
      rightDoorRef.current.rotation.y = MathUtils.damp(
        rightDoorRef.current.rotation.y,
        opening ? 1.05 : 0,
        7,
        delta
      );
    }

    if (portalRef.current && !reducedMotion) {
      const material = portalRef.current.material;
      if ('opacity' in material) {
        material.opacity = isHovered
          ? 0.3 + Math.sin(state.clock.elapsedTime * 4) * 0.08
          : 0.12;
      }
    }
  });

  const highlighted = isActive || isHovered || isEntering;

  return (
    <group position={district.position}>
      <group ref={visualsRef}>{children}</group>

      <mesh position={[0, triggerHeight / 2, 0]} {...handlers}>
        <cylinderGeometry args={[triggerRadius, triggerRadius, triggerHeight, 12]} />
        <meshBasicMaterial
          transparent
          opacity={0}
          colorWrite={false}
          depthWrite={false}
        />
      </mesh>

      {highlighted && (
        <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[ringRadius - 0.3, ringRadius - 0.06, 48]} />
          <meshBasicMaterial
            color={district.accentColor}
            transparent
            opacity={isActive ? 0.9 : 0.65}
          />
        </mesh>
      )}

      <group position={[0, 0, 3.55]}>
        <mesh position={[0, 1.02, 0]} ref={portalRef}>
          <boxGeometry args={[1.92, 2.25, 0.08]} />
          <meshBasicMaterial
            color={district.accentColor}
            transparent
            opacity={0.12}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <boxGeometry args={[2.12, 0.1, 0.16]} />
          <meshStandardMaterial
            color={district.accentColor}
            emissive={district.accentColor}
            emissiveIntensity={highlighted ? 1.6 : 0.65}
            metalness={0.5}
          />
        </mesh>
        <group ref={leftDoorRef} position={[-0.48, 0.92, 0.08]}>
          <mesh position={[0.48, 0, 0]}>
            <boxGeometry args={[0.96, 1.84, 0.12]} />
            <meshStandardMaterial
              color="#182334"
              emissive={district.accentColor}
              emissiveIntensity={0.12}
              metalness={0.72}
              roughness={0.3}
            />
          </mesh>
        </group>
        <group ref={rightDoorRef} position={[0.48, 0.92, 0.08]}>
          <mesh position={[-0.48, 0, 0]}>
            <boxGeometry args={[0.96, 1.84, 0.12]} />
            <meshStandardMaterial
              color="#182334"
              emissive={district.accentColor}
              emissiveIntensity={0.12}
              metalness={0.72}
              roughness={0.3}
            />
          </mesh>
        </group>
      </group>

      <Html
        position={[0, labelHeight, 0]}
        center
        style={{
          display:
            worldLocation === 'city' && (!isCompact || highlighted) ? 'block' : 'none',
          pointerEvents: 'none',
        }}
      >
        <div
          className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md transition-all duration-200 ${
            highlighted
              ? 'scale-105 border-white/45 bg-[#0a0f1a]/95 text-white shadow-[0_6px_20px_rgba(0,0,0,0.65)]'
              : 'border-white/15 bg-[#090d16]/75 text-white/85'
          }`}
        >
          <span
            className="mr-1.5 font-mono"
            style={{ color: district.accentColor }}
          >
            {district.code}
          </span>
          {district.name}
          {isHovered && <span className="ml-2 text-white/60">· Click to enter</span>}
        </div>
      </Html>
    </group>
  );
}
