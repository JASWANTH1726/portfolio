import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { useCityStore } from '@/store/useCityStore';
import { getCityTextures } from '@/world/city/cityTextures';

/**
 * 01 — Profile Tower: stepped glass-and-titanium landmark skyscraper.
 */
export function ProfileTower() {
  const textures = useMemo(() => getCityTextures(), []);
  const beaconRef = useRef<Mesh>(null);
  const reducedMotion = useCityStore((state) => state.reducedMotion);

  useFrame((state) => {
    if (!beaconRef.current) return;
    const material = beaconRef.current.material;
    if (!('emissiveIntensity' in material)) return;
    material.emissiveIntensity = reducedMotion
      ? 1.2
      : 1.2 + (Math.sin(state.clock.elapsedTime * 1.1) > 0.72 ? 1.4 : 0);
  });

  return (
    <group>
      {/* Stone & steel plaza podium */}
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[8.8, 0.4, 8.8]} />
        <meshStandardMaterial color="#252c35" metalness={0.48} roughness={0.52} />
      </mesh>

      {/* Stone floor panels and real entrance door frame */}
      {[-2.8, -1.4, 0, 1.4, 2.8].map((x) => (
        <mesh key={`podium-joint-${x}`} position={[x, 0.425, 0]}>
          <boxGeometry args={[0.018, 0.012, 8.7]} />
          <meshStandardMaterial color="#0b1017" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 1.05, 4.16]} castShadow>
        <boxGeometry args={[2.4, 1.9, 0.14]} />
        <meshPhysicalMaterial color="#18313f" metalness={0.42} roughness={0.12} transparent opacity={0.82} clearcoat={1} />
      </mesh>
      {[-1.18, 1.18].map((x) => (
        <mesh key={`entrance-post-${x}`} position={[x, 1.05, 4.25]} castShadow>
          <boxGeometry args={[0.09, 2.1, 0.12]} />
          <meshStandardMaterial color="#aab6be" metalness={0.86} roughness={0.18} />
        </mesh>
      ))}

      {/* Grand cantilevered glass entrance canopy */}
      <mesh position={[0, 1.35, 3.35]} castShadow>
        <boxGeometry args={[4.4, 0.14, 2.2]} />
        <meshPhysicalMaterial
          color="#7dd3fc"
          transparent
          opacity={0.45}
          roughness={0.08}
          metalness={0.15}
          clearcoat={1}
        />
      </mesh>

      {/* Tier 1: Wide podium tower core */}
      <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 6.0, 5.4]} />
        <meshStandardMaterial
          map={textures.facadeColorMap}
          emissiveMap={textures.facadeEmissiveMap}
          emissive="#ffffff"
          emissiveIntensity={0.55}
          metalness={0.78}
          roughness={0.2}
        />
      </mesh>

      {/* Tier 2: Setback mid-rise glass shaft */}
      <mesh position={[0, 8.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.1, 4.8, 4.1]} />
        <meshPhysicalMaterial
          map={textures.facadeColorMap}
          emissiveMap={textures.facadeEmissiveMap}
          emissive="#ffffff"
          emissiveIntensity={0.6}
          metalness={0.75}
          roughness={0.15}
          clearcoat={0.85}
        />
      </mesh>

      {/* Tier 3: Crown penthouse shaft */}
      <mesh position={[0, 12.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 3.8, 2.8]} />
        <meshPhysicalMaterial
          map={textures.facadeColorMap}
          emissiveMap={textures.facadeEmissiveMap}
          emissive="#ffffff"
          emissiveIntensity={0.7}
          metalness={0.8}
          roughness={0.14}
          clearcoat={0.9}
        />
      </mesh>

      {/* Exterior structural exo-skeleton corner mullions */}
      {[
        [-2.75, -2.75],
        [2.75, -2.75],
        [-2.75, 2.75],
        [2.75, 2.75],
      ].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 3.3, z]} castShadow>
          <boxGeometry args={[0.26, 6.4, 0.26]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}

      {/* Vertical glowing cyan & crimson architectural fins */}
      <mesh position={[-2.12, 8.4, 0]}>
        <boxGeometry args={[0.12, 4.7, 0.22]} />
        <meshStandardMaterial color="#88b2c2" emissive="#38bdf8" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[2.12, 8.4, 0]}>
        <boxGeometry args={[0.12, 4.7, 0.22]} />
        <meshStandardMaterial color="#b18f82" emissive="#ff3030" emissiveIntensity={0.25} />
      </mesh>

      {/* Setback terrace glow rings */}
      <mesh position={[0, 6.25, 0]}>
        <boxGeometry args={[5.55, 0.1, 5.55]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0, 10.85, 0]}>
        <boxGeometry args={[4.25, 0.1, 4.25]} />
        <meshStandardMaterial color="#ff3030" emissive="#ff3030" emissiveIntensity={1.2} />
      </mesh>

      {/* Rooftop crown & spire antenna */}
      <mesh position={[0, 14.8, 0]} castShadow>
        <cylinderGeometry args={[0.7, 1.4, 0.7, 4]} />
        <meshStandardMaterial color="#1e293b" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 16.5, 0]}>
        <cylinderGeometry args={[0.04, 0.1, 3.0, 8]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh ref={beaconRef} position={[0, 18.05, 0]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.5} />
      </mesh>
    </group>
  );
}
