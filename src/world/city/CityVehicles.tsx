import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, MathUtils } from 'three';

interface VehicleSpec {
  position: [number, number, number];
  rotation: number;
  color: string;
  route: 'north' | 'east';
  offset: number;
  speed: number;
}

const VEHICLES: readonly VehicleSpec[] = [
  { position: [-1.45, 0.12, -29], rotation: 0, color: '#dfe7ea', route: 'north', offset: 0.2, speed: 1.2 },
  { position: [1.45, 0.12, 22], rotation: Math.PI, color: '#26374a', route: 'north', offset: 4.1, speed: 0.9 },
  { position: [-25, 0.12, -1.45], rotation: -Math.PI / 2, color: '#c8a45a', route: 'east', offset: 1.5, speed: 1.0 },
  { position: [27, 0.12, 1.45], rotation: Math.PI / 2, color: '#aeb8be', route: 'east', offset: 8.2, speed: 1.15 },
  { position: [-1.45, 0.12, 13], rotation: 0, color: '#b63b3b', route: 'north', offset: 12.3, speed: 0.75 },
  { position: [1.45, 0.12, -12], rotation: Math.PI, color: '#354a62', route: 'north', offset: 17.4, speed: 1.05 },
];

function RealisticCar({
  spec,
  index,
  reducedMotion,
}: {
  spec: VehicleSpec;
  index: number;
  reducedMotion: boolean;
}) {
  const group = useRef<Group>(null);
  const phase = spec.offset;

  useFrame((state) => {
    if (!group.current) return;
    const elapsed = reducedMotion ? 0 : state.clock.elapsedTime;
    const travel = phase + elapsed * spec.speed;
    if (spec.route === 'north') {
      group.current.position.z = MathUtils.euclideanModulo(travel + 34, 68) - 34;
      group.current.position.x = spec.position[0];
    } else {
      group.current.position.x = MathUtils.euclideanModulo(travel + 34, 68) - 34;
      group.current.position.z = spec.position[2];
    }
  });

  return (
    <group
      ref={group}
      position={spec.position}
      rotation={[0, spec.rotation, 0]}
      name={`city-vehicle-${index}`}
    >
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.34, 0.82]} />
        <meshPhysicalMaterial color={spec.color} metalness={0.72} roughness={0.22} clearcoat={1} clearcoatRoughness={0.12} />
      </mesh>
      <mesh position={[-0.12, 0.58, 0]} castShadow>
        <boxGeometry args={[0.92, 0.34, 0.72]} />
        <meshPhysicalMaterial color="#1a2a33" metalness={0.5} roughness={0.12} transparent opacity={0.92} clearcoat={1} />
      </mesh>
      {[-0.58, 0.58].map((x) =>
        [-0.42, 0.42].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.18, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.12, 12]} />
            <meshStandardMaterial color="#111318" roughness={0.82} />
          </mesh>
        ))
      )}
      {[-0.67, 0.67].map((x) => (
        <mesh key={x} position={[x, 0.31, 0.43]}>
          <boxGeometry args={[0.22, 0.1, 0.025]} />
          <meshStandardMaterial color="#f4c976" emissive="#f4c976" emissiveIntensity={1.5} />
        </mesh>
      ))}
    </group>
  );
}

function Person({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.62, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.7, 4, 8]} />
        <meshStandardMaterial color="#31414f" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.16, 0]} castShadow>
        <sphereGeometry args={[0.14, 12, 10]} />
        <meshStandardMaterial color="#a87550" roughness={0.72} />
      </mesh>
      {[-0.11, 0.11].map((x) => (
        <mesh key={x} position={[x, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, 0.24, 8]} />
          <meshStandardMaterial color="#171a20" roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

export function CityVehicles({ reducedMotion }: { reducedMotion: boolean }) {
  const people = useMemo(
    () =>
      [
        [-6.2, 0.12, -16.4, 0.5],
        [6.1, 0.12, -15.8, -0.4],
        [-18.2, 0.12, 7.2, 1.2],
        [18.4, 0.12, 10.4, -1.1],
        [-5.8, 0.12, 20.2, 0.2],
      ] as [number, number, number, number][],
    []
  );

  return (
    <group>
      {VEHICLES.map((spec, index) => (
        <RealisticCar
          key={index}
          spec={spec}
          index={index}
          reducedMotion={reducedMotion}
        />
      ))}
      {people.map(([x, y, z, rotation], index) => (
        <Person key={index} position={[x, y, z]} rotation={rotation} />
      ))}
    </group>
  );
}
