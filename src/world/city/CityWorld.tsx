import { Suspense, useMemo } from 'react';
import { Line } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { CITY_DISTRICTS } from '@/data/districts';
import { DistrictTrigger } from '@/interactions/DistrictTrigger';
import { CityPropsInstanced } from '@/world/city/CityPropsInstanced';
import { RoadNetwork } from '@/world/city/RoadNetwork';
import { AchievementMuseum } from '@/world/city/districts/AchievementMuseum';
import { CareerCentre } from '@/world/city/districts/CareerCentre';
import { CentralPlaza } from '@/world/city/districts/CentralPlaza';
import { CommunicationHub } from '@/world/city/districts/CommunicationHub';
import { InnovationLab } from '@/world/city/districts/InnovationLab';
import { ProfileTower } from '@/world/city/districts/ProfileTower';
import { ProjectDistrict } from '@/world/city/districts/ProjectDistrict';
import { findCityPath } from '@/player/pathfinding';
import { useCityStore } from '@/store/useCityStore';
import type { Vector3Tuple } from '@/types/portfolio';
import { CityVehicles } from '@/world/city/CityVehicles';


/**
 * Composes the miniature futuristic city with progressive Suspense boundaries
 * and clean separation between 3D architecture and interaction triggers.
 */
export function CityWorld() {
  const reducedMotion = useCityStore((state) => state.reducedMotion);
  const byId = Object.fromEntries(
    CITY_DISTRICTS.map((district) => [district.id, district])
  );

  return (
    <group>
      <CityNavigationSurface />

      {/* Urban ground, canal, bridges, and road grid */}
      <RoadNetwork />

      {/* Hero 7 Destinations */}
      <Suspense fallback={null}>
        <DistrictTrigger
          district={byId['central-plaza']}
          labelHeight={5.2}
          triggerRadius={5.8}
          triggerHeight={5.5}
        >
          <CentralPlaza />
        </DistrictTrigger>

        <DistrictTrigger
          district={byId['profile-tower']}
          labelHeight={15.8}
          triggerRadius={5.2}
          triggerHeight={18}
        >
          <ProfileTower />
        </DistrictTrigger>

        <DistrictTrigger
          district={byId['innovation-lab']}
          labelHeight={6.4}
          triggerRadius={5.8}
          triggerHeight={5.5}
        >
          <InnovationLab />
        </DistrictTrigger>

        <DistrictTrigger
          district={byId['career-centre']}
          labelHeight={9.6}
          triggerRadius={5.8}
          triggerHeight={8.5}
        >
          <CareerCentre />
        </DistrictTrigger>

        <DistrictTrigger
          district={byId['project-district']}
          labelHeight={6.2}
          triggerRadius={1.25}
          highlightRadius={5.8}
          triggerHeight={5.5}
        >
          <ProjectDistrict />
        </DistrictTrigger>

        <DistrictTrigger
          district={byId['achievement-museum']}
          labelHeight={6.8}
          triggerRadius={5.8}
          triggerHeight={6.0}
        >
          <AchievementMuseum />
        </DistrictTrigger>

        <DistrictTrigger
          district={byId['communication-hub']}
          labelHeight={8.8}
          triggerRadius={5.5}
          triggerHeight={8.0}
        >
          <CommunicationHub />
        </DistrictTrigger>
      </Suspense>

      {/* Progressive urban context & instanced props */}
      <Suspense fallback={null}>
        <CityPropsInstanced />
        <CityVehicles reducedMotion={reducedMotion} />
      </Suspense>
    </group>
  );
}

function CityNavigationSurface() {
  const controlMode = useCityStore((state) => state.controlMode);
  const phase = useCityStore((state) => state.phase);
  const worldLocation = useCityStore((state) => state.worldLocation);
  const isPaused = useCityStore((state) => state.isPaused);
  const destinationPath = useCityStore((state) => state.destinationPath);
  const points = useMemo(
    () => destinationPath.map(([x, y, z]) => [x, y + 0.12, z] as Vector3Tuple),
    [destinationPath]
  );

  const moveToPoint = (event: ThreeEvent<MouseEvent>) => {
    if (
      controlMode !== 'character' ||
      phase !== 'exploring' ||
      worldLocation !== 'city' ||
      isPaused
    ) {
      return;
    }

    event.stopPropagation();
    const state = useCityStore.getState();
    const path = findCityPath(
      state.playerPosition,
      [event.point.x, 0, event.point.z]
    );
    if (path) state.setDestinationPath(path);
  };

  return (
    <>
      <mesh
        position={[0, 0.12, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={moveToPoint}
        userData={{ navigationSurface: true }}
      >
        <planeGeometry args={[72, 72]} />
        <meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} />
      </mesh>
      {points.length > 1 && (
        <Line
          points={points}
          color="#7dd3fc"
          lineWidth={1.5}
          transparent
          opacity={0.75}
          dashed
          dashSize={0.5}
          gapSize={0.35}
        />
      )}
      {points.length > 0 && (
        <mesh
          position={points[points.length - 1]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.65, 0.82, 32]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0.9} />
        </mesh>
      )}
    </>
  );
}
