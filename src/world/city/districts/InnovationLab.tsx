import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { getCityTextures } from '@/world/city/cityTextures';

/**
 * 02 — Innovation Lab: geodesic glass atrium dome, twin compute towers & solar wings.
 */
export function InnovationLab() {
  const textures = useMemo(() => getCityTextures(), []);
  const ringRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.y += delta * 0.06;
    }
  });

  return (
    <group>
      {/* Octagonal laboratory plinth */}
      <mesh position={[0, 0.22, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[5.4, 5.8, 0.44, 8]} />
        <meshStandardMaterial color="#161d2c" metalness={0.72} roughness={0.32} />
      </mesh>

      {/* Main lab rotunda base */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.8, 4.1, 1.4, 8]} />
        <meshStandardMaterial color="#1f293d" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Service seams and transparent entrance lobby */}
      {[-2.1, 2.1].map((x) => (
        <mesh key={`lab-entry-${x}`} position={[x, 1.12, 3.05]} castShadow>
          <boxGeometry args={[0.08, 1.55, 0.12]} />
          <meshStandardMaterial color="#bfcbd2" metalness={0.82} roughness={0.18} />
        </mesh>
      ))}
      <mesh position={[0, 1.12, 3.15]} castShadow>
        <boxGeometry args={[3.8, 1.55, 0.12]} />
        <meshPhysicalMaterial color="#9ad2e5" transparent opacity={0.38} roughness={0.08} metalness={0.18} clearcoat={1} />
      </mesh>

      {/* Geodesic glass atrium dome */}
      <mesh position={[0, 2.0, 0]} castShadow>
        <sphereGeometry args={[2.9, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#a855f7"
          emissive="#4c1d95"
          emissiveIntensity={0.4}
          transparent
          opacity={0.72}
          roughness={0.08}
          metalness={0.2}
          clearcoat={1}
        />
      </mesh>

      {/* Geodesic structural rib wireframe cage */}
      <mesh position={[0, 2.02, 0]}>
        <icosahedronGeometry args={[2.96, 1]} />
        <meshStandardMaterial color="#cbd5e1" wireframe transparent opacity={0.32} />
      </mesh>

      {/* Rotating neural halo ring */}
      <mesh ref={ringRef} position={[0, 3.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.2, 0.06, 12, 48]} />
        <meshStandardMaterial
          color="#a855f7"
          emissive="#a855f7"
          emissiveIntensity={1.8}
        />
      </mesh>

      {/* Twin Cryogenic / Compute Towers */}
      {[-3.4, 3.4].map((x, idx) => (
        <group key={idx} position={[x, 0, -2.4]}>
          <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.95, 1.15, 4.2, 16]} />
            <meshStandardMaterial color="#232d42" metalness={0.82} roughness={0.24} />
          </mesh>
          <mesh position={[0, 3.8, 0]}>
            <cylinderGeometry args={[1.0, 1.0, 0.22, 16]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}

      {/* Angled Solar Photovoltaic Wings */}
      {[-3.3, 3.3].map((x, idx) => (
        <mesh
          key={`solar-${idx}`}
          position={[x, 1.2, 2.6]}
          rotation={[-0.38, 0, 0]}
          castShadow
        >
          <boxGeometry args={[2.2, 0.1, 1.8]} />
          <meshStandardMaterial
            map={textures.solarMap}
            metalness={0.75}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}
