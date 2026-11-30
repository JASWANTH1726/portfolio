import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { DEFAULT_PLAYER_CONFIG } from '@/player/playerTypes';
import { useCityStore } from '@/store/useCityStore';

/**
 * Foundation explorer avatar/drone anchored at Central Plaza.
 * Keyboard/click locomotion across full city districts will be wired in Prompt 2.
 */
export function PlayerRig() {
  const groupRef = useRef<Group>(null);
  const playerPosition = useCityStore((state) => state.playerPosition);

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;

    const elapsed = state.clock.getElapsedTime();
    group.position.set(
      playerPosition[0],
      DEFAULT_PLAYER_CONFIG.hoverHeight + Math.sin(elapsed * 2.1) * 0.1,
      playerPosition[2]
    );
    group.rotation.y = Math.sin(elapsed * 0.6) * 0.25;
  });

  return (
    <group ref={groupRef} position={[playerPosition[0], DEFAULT_PLAYER_CONFIG.hoverHeight, playerPosition[2]]}>
      {/* Core chassis */}
      <mesh castShadow>
        <octahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial
          color="#161b26"
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Halo stabilizer ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.58, 0.035, 12, 48]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={1.6}
          roughness={0.2}
        />
      </mesh>

      {/* Crimson telemetry eye */}
      <mesh position={[0, 0.04, 0.34]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial
          color="#ff3030"
          emissive="#ff3030"
          emissiveIntensity={2.4}
        />
      </mesh>

      {/* Ground shadow / beacon disc */}
      <mesh position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.35, 0.55, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}
