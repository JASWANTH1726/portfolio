import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, PointLight } from 'three';
import { useCityStore } from '@/store/useCityStore';
import { getCityTextures } from '@/world/city/cityTextures';

interface RoadSegment {
  position: [number, number, number];
  size: [number, number];
  rotationY?: number;
}

const ROAD_SEGMENTS: readonly RoadSegment[] = [
  // Primary North-South Avenue (Profile Tower -> Central Plaza -> Communication Hub)
  { position: [0, 0.03, 0], size: [4.2, 54] },
  // Primary East-West Avenue
  { position: [0, 0.03, 0], size: [54, 4.2] },
  // Northern District Connector (Innovation Lab <-> Career Centre)
  { position: [0, 0.03, -13], size: [60, 3.4] },
  // Southern District Connector (Project District <-> Achievement Museum)
  { position: [0, 0.03, 17], size: [60, 3.4] },
  // West Outer Boulevard
  { position: [-27, 0.03, 2], size: [3.4, 46] },
  // East Outer Boulevard
  { position: [27, 0.03, 2], size: [3.4, 46] },
];

interface BridgeSpec {
  position: [number, number, number];
  rotationY: number;
  accent: string;
}

const CANAL_BRIDGES: readonly BridgeSpec[] = [
  { position: [0, 0.25, -9], rotationY: 0, accent: '#38bdf8' },
  { position: [0, 0.25, 9], rotationY: 0, accent: '#06b6d4' },
  { position: [-9, 0.25, 0], rotationY: Math.PI / 2, accent: '#ff3030' },
  { position: [9, 0.25, 0], rotationY: Math.PI / 2, accent: '#f59e0b' },
];

function CanalBridge({ position, rotationY, accent }: BridgeSpec) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Bridge deck */}
      <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[4.6, 0.22, 4.2]} />
        <meshStandardMaterial color="#1b2230" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Sidewalk curbs */}
      {[-2.05, 2.05].map((x) => (
        <mesh key={x} position={[x, 0.22, 0]} castShadow>
          <boxGeometry args={[0.35, 0.2, 4.2]} />
          <meshStandardMaterial color="#2a3447" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      {/* Twin illuminated arch ribs */}
      {[-2.15, 2.15].map((x) => (
        <group key={`arch-${x}`} position={[x, 0.25, 0]}>
          <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[1.85, 0.07, 8, 24, Math.PI]} />
            <meshStandardMaterial
              color="#cbd5e1"
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[0.06, 0.06, 4.0]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function TrafficSignal({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const signalRef = useRef<Group>(null);
  const redRef = useRef<PointLight>(null);
  const greenRef = useRef<PointLight>(null);
  const reducedMotion = useCityStore((state) => state.reducedMotion);

  useFrame((state) => {
    if (reducedMotion) {
      if (redRef.current) redRef.current.intensity = 1.8;
      if (greenRef.current) greenRef.current.intensity = 0.12;
      return;
    }
    const cycle = (state.clock.elapsedTime * 0.055) % 1;
    if (redRef.current) redRef.current.intensity = cycle < 0.5 ? 1.8 : 0.12;
    if (greenRef.current) greenRef.current.intensity = cycle >= 0.5 ? 1.8 : 0.12;
  });

  return (
    <group ref={signalRef} position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.065, 2.1, 8]} />
        <meshStandardMaterial color="#27323d" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[0, 1.95, 0]} castShadow>
        <boxGeometry args={[0.24, 0.58, 0.18]} />
        <meshStandardMaterial color="#151b20" metalness={0.5} roughness={0.3} />
      </mesh>
      <pointLight
        ref={redRef}
        position={[0, 2.09, 0.12]}
        distance={2.2}
        intensity={1.8}
        color="#ef4444"
      />
      <pointLight
        ref={greenRef}
        position={[0, 1.82, 0.12]}
        distance={2.2}
        intensity={0.12}
        color="#22c55e"
      />
    </group>
  );
}

export function RoadNetwork() {
  const textures = useMemo(() => getCityTextures(), []);

  return (
    <group>
      {/* Deep recessed basin beneath the miniature city island */}
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <boxGeometry args={[86, 0.6, 86]} />
        <meshStandardMaterial color="#070a11" roughness={0.9} metalness={0.2} />
      </mesh>

      {/* Main urban plateau with architectural paver texture */}
      <mesh position={[0, -0.08, 0]} receiveShadow>
        <boxGeometry args={[72, 0.16, 72]} />
        <meshStandardMaterial
          map={textures.paverMap}
          roughness={0.78}
          metalness={0.18}
        />
      </mesh>

      {/* Quiet perimeter edge trim */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[50.5, 50.85, 4]} />
        <meshBasicMaterial color="#1e293b" transparent opacity={0.45} />
      </mesh>

      {/* Recessed luminous circular water moat framing Central Plaza */}
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[7.4, 10.8, 48]} />
        <meshPhysicalMaterial
          color="#0a283f"
          roughness={0.12}
          metalness={0.15}
          clearcoat={0.9}
          clearcoatRoughness={0.1}
        />
      </mesh>
      {/* Canal inner & outer waterline */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.32, 7.48, 48]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.48} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[10.72, 10.88, 48]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.36} />
      </mesh>

      {/* Central Plaza raised stone/slate island */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[7.45, 7.65, 0.18, 48]} />
        <meshStandardMaterial
          map={textures.paverMap}
          color="#232c3d"
          roughness={0.62}
          metalness={0.28}
        />
      </mesh>

      {/* Asphalt road network */}
      {ROAD_SEGMENTS.map((road, idx) => (
        <group key={idx} position={road.position}>
          {/* Sidewalk base curb */}
          <mesh position={[0, -0.01, 0]} receiveShadow>
            <boxGeometry args={[road.size[0] + 1.3, 0.08, road.size[1] + 1.3]} />
            <meshStandardMaterial color="#252f42" roughness={0.75} metalness={0.2} />
          </mesh>
          {/* Road asphalt surface */}
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[road.size[0], 0.04, road.size[1]]} />
            <meshStandardMaterial
              map={textures.asphaltMap}
              roughness={0.85}
              metalness={0.12}
            />
          </mesh>
        </group>
      ))}

      {/* Subtle pedestrian crosswalks at the main junctions */}
      {[
        [0, 0.092, -5.1, 0],
        [0, 0.092, 5.1, 0],
        [-5.1, 0.092, 0, Math.PI / 2],
        [5.1, 0.092, 0, Math.PI / 2],
      ].map(([x, y, z, rotation], index) => (
        <group key={`crosswalk-${index}`} position={[x, y, z]} rotation={[0, rotation, 0]}>
          {[-2.4, -1.2, 0, 1.2, 2.4].map((offset) => (
            <mesh key={offset} position={[offset, 0, 0]}>
              <boxGeometry args={[0.55, 0.012, 3.2]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Crisp dashed lane divider strips on N-S & E-W boulevards */}
      {[-22, -16, -5, 5, 16, 22].map((offset) => (
        <group key={`lane-${offset}`}>
          <mesh position={[0, 0.085, offset]}>
            <boxGeometry args={[0.14, 0.01, 2.1]} />
            <meshStandardMaterial
              color="#94a3b8"
              emissive="#38bdf8"
              emissiveIntensity={0.25}
            />
          </mesh>
          <mesh position={[offset, 0.085, 0]}>
            <boxGeometry args={[2.1, 0.01, 0.14]} />
            <meshStandardMaterial
              color="#94a3b8"
              emissive="#38bdf8"
              emissiveIntensity={0.25}
            />
          </mesh>
        </group>
      ))}

      {/* 4 Architectural Canal Bridges */}
      {CANAL_BRIDGES.map((bridge, idx) => (
        <CanalBridge key={idx} {...bridge} />
      ))}

      {/* Minimal paired traffic signals for the central avenue junction */}
      {[
        [-5.2, 0.12, -5.2, 0],
        [5.2, 0.12, 5.2, Math.PI],
      ].map(([x, y, z, rotation], index) => (
        <TrafficSignal
          key={`traffic-signal-${index}`}
          position={[x, y, z]}
          rotation={rotation}
        />
      ))}

      {/* Elevated glass skywalk linking North-West & North-East districts */}
      <group position={[0, 3.8, -10]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[18.5, 0.32, 1.5]} />
          <meshStandardMaterial color="#1c2536" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[18.4, 0.55, 1.35]} />
          <meshPhysicalMaterial
            color="#7dd3fc"
            transparent
            opacity={0.28}
            roughness={0.08}
            metalness={0.1}
            clearcoat={1}
          />
        </mesh>
        {[-6, 0, 6].map((x) => (
          <mesh key={x} position={[x, -1.9, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.2, 3.8, 8]} />
            <meshStandardMaterial color="#273248" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
