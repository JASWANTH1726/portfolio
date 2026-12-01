import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';

/**
 * 00 — Central Plaza landmark architecture (pure geometry).
 */
export function CentralPlaza() {
  const outerHaloRef = useRef<Mesh>(null);
  const spireCoreRef = useRef<Group>(null);

  useFrame((state, delta) => {
    if (outerHaloRef.current) {
      outerHaloRef.current.rotation.z += delta * 0.25;
    }
    if (spireCoreRef.current) {
      spireCoreRef.current.rotation.y += delta * 0.45;
      spireCoreRef.current.position.y =
        3.1 + Math.sin(state.clock.getElapsedTime() * 1.5) * 0.14;
    }
  });

  return (
    <group>
      {/* Tiered octagonal ceremonial platform */}
      <mesh position={[0, 0.24, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[5.4, 5.9, 0.24, 8]} />
        <meshStandardMaterial color="#182030" metalness={0.7} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.42, 0]} receiveShadow>
        <cylinderGeometry args={[3.9, 4.3, 0.14, 8]} />
        <meshStandardMaterial color="#202a3d" metalness={0.75} roughness={0.28} />
      </mesh>

      {/* Fountain water surface and concentric stone coping */}
      <mesh position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.7, 64]} />
        <meshPhysicalMaterial color="#15485f" roughness={0.08} metalness={0.28} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
      {[0.1, 0.22].map((offset) => (
        <mesh key={offset} position={[0, 0.58 + offset, 0]}>
          <cylinderGeometry args={[0.18, 0.32, 0.22, 16]} />
          <meshPhysicalMaterial color="#d6edf2" transparent opacity={0.42} roughness={0.04} metalness={0.1} />
        </mesh>
      ))}

      {/* Reflective circular fountain / hologram basin */}
      <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[1.4, 3.3, 48]} />
        <meshPhysicalMaterial
          color="#0a2942"
          roughness={0.08}
          metalness={0.15}
          clearcoat={1}
        />
      </mesh>

      {/* Glowing crimson perimeter ring */}
      <mesh ref={outerHaloRef} position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.32, 3.52, 48]} />
        <meshBasicMaterial color="#ff3030" transparent opacity={0.85} />
      </mesh>

      {/* 4 Architectural curved promenade ribs converging on the monument */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => (
        <group key={idx} rotation={[0, angle, 0]}>
          <mesh position={[2.6, 1.35, 0]} rotation={[0, 0, 0.38]} castShadow>
            <boxGeometry args={[0.18, 2.3, 0.26]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[4.4, 0.36, 1.8]} receiveShadow>
            <boxGeometry args={[1.4, 0.28, 1.4]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Central monument pedestal */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.85, 1.25, 1.1, 8]} />
        <meshStandardMaterial color="#1f293d" metalness={0.82} roughness={0.24} />
      </mesh>

      {/* Sculpted kinetic Spire Crystal & Gyro Rings */}
      <group ref={spireCoreRef} position={[0, 3.1, 0]}>
        <mesh castShadow>
          <octahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial
            color="#ff3030"
            emissive="#c91425"
            emissiveIntensity={1.6}
            metalness={0.45}
            roughness={0.18}
          />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[1.15, 0.03, 12, 48]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={1.5}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 3, -0.4, 0]}>
          <torusGeometry args={[1.4, 0.024, 12, 48]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#94a3b8"
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>
    </group>
  );
}
