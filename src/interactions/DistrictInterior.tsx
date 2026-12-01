import type { ComponentType } from 'react';
import { Html } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { playUiClick } from '@/audio/uiSounds';
import { useCityStore } from '@/store/useCityStore';
import type { DistrictId } from '@/types/portfolio';
import {
  AchievementGallery,
  CareerExhibition,
  CentralAtrium,
  CommunicationStation,
  ProfileWorkspace,
  TechnologyLab,
} from '@/interactions/InteriorEnvironments';
import { ProjectEnvironments } from '@/interactions/ProjectEnvironments';

const DESTINATIONS: Record<DistrictId, ComponentType> = {
  'central-plaza': CentralAtrium,
  'profile-tower': ProfileWorkspace,
  'innovation-lab': TechnologyLab,
  'career-centre': CareerExhibition,
  'project-district': ProjectEnvironments,
  'achievement-museum': AchievementGallery,
  'communication-hub': CommunicationStation,
};

export function DistrictInterior() {
  const districtId = useCityStore((state) => state.insideDistrictId) ?? 'profile-tower';
  const requestReturnToCity = useCityStore((state) => state.requestReturnToCity);
  const isInterior = useCityStore((state) => state.worldLocation === 'interior');
  const Destination = DESTINATIONS[districtId];
  const returnPortalPosition: [number, number, number] =
    districtId === 'project-district' ? [8.4, 0, -1.8] : [7.6, 0, 4.5];

  const returnToCity = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    playUiClick();
    requestReturnToCity();
  };

  return (
    <group key={districtId}>
      <Destination />
      <group position={returnPortalPosition}>
        <mesh position={[0, 1.65, 0]} onClick={returnToCity}>
          <torusGeometry args={[1.18, 0.075, 12, 48]} />
          <meshStandardMaterial
            color="#d5dde0"
            emissive="#89bdc2"
            emissiveIntensity={0.65}
            metalness={0.7}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[0, 1.65, -0.04]} onClick={returnToCity}>
          <circleGeometry args={[0.98, 40]} />
          <meshBasicMaterial color="#8ecdd0" transparent opacity={0.12} />
        </mesh>
        <Html
          position={[0, 3.05, 0]}
          center
          style={{ display: isInterior ? 'block' : 'none', pointerEvents: 'none' }}
        >
          <span className="whitespace-nowrap rounded-full border border-white/15 bg-[#080d16]/90 px-3 py-1 font-mono text-[9px] uppercase tracking-wider text-white/85">
            Return to city · Esc
          </span>
        </Html>
      </group>
    </group>
  );
}
