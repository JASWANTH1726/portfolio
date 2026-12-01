import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';

/**
 * 06 — Communication Hub: curved telemetry operations wing, lattice spire & sweeping dishes.
 */
export function CommunicationHub() {
  const dishGroupRef = useRef<Group>(null);

  useFrame((state) => {
    if (dishGroupRef.current) {
      dishGroupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.12) * 0.12;
    }
  });

  return (
    <group>
      {/* Telemetry apron deck */}
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[5.1, 5.5, 0.4, 12]} />
        <meshStandardMaterial color="#182131" metalness={0.7} roughness={0.32} />
      </mesh>

      {/* Equipment apron rails and service bays */}
      {[-3.8, 3.8].map((x) => (
        <mesh key={`hub-apron-${x}`} position={[x, 0.52, 2.7]} castShadow>
          <boxGeometry args={[0.12, 0.34, 2.3]} />
          <meshStandardMaterial color="#74818b" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}

      {/* Curved glass operations wing */}
      <mesh position={[0, 1.45, 0.8]} castShadow receiveShadow>
        <cylinderGeometry args={[3.4, 3.6, 2.2, 16, 1, false, -Math.PI * 0.65, Math.PI * 1.3]} />
        <meshPhysicalMaterial
          color="#0e3a52"
          emissive="#0891b2"
          emissiveIntensity={0.4}
          metalness={0.65}
          roughness={0.14}
          clearcoat={0.9}
        />
      </mesh>

      {/* Operations roof collar */}
      <mesh position={[0, 2.65, 0.8]} castShadow>
        <cylinderGeometry args={[3.6, 3.6, 0.24, 24]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.26} />
      </mesh>

      {/* Lattice Signal Spire Mast */}
      <group position={[0, 0.4, -1.6]}>
        <mesh position={[0, 3.5, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.75, 6.8, 6]} />
          <meshStandardMaterial color="#64748b" metalness={0.86} roughness={0.22} />
        </mesh>
        {/* Glowing telemetry bands */}
        {[2.4, 4.2, 5.8].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.68 - y * 0.05, 0.045, 10, 28]} />
            <meshStandardMaterial
              color="#06b6d4"
              emissive="#06b6d4"
              emissiveIntensity={1.9}
            />
          </mesh>
        ))}
        <mesh position={[0, 7.1, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#ff3030" emissive="#ff3030" emissiveIntensity={2.5} />
        </mesh>
      </group>

      {/* Twin Sweeping Parabolic Dish Arrays */}
      <group ref={dishGroupRef} position={[0, 2.8, 0.8]}>
        {[-1.7, 1.7].map((x) => (
          <group key={x} position={[x, 0.65, 0.4]} rotation={[-0.48, x * 0.18, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.85, 0.16, 0.42, 16]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.42, 0]}>
              <sphereGeometry args={[0.1, 10, 10]} />
              <meshStandardMaterial
                color="#06b6d4"
                emissive="#06b6d4"
                emissiveIntensity={2.0}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
