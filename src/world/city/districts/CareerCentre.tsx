import { useMemo } from 'react';
import { getCityTextures } from '@/world/city/cityTextures';

/**
 * 03 — Career Centre: twin stepped executive wings joined by a skybridge.
 */
export function CareerCentre() {
  const textures = useMemo(() => getCityTextures(), []);

  return (
    <group>
      {/* Executive courtyard deck */}
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[9.4, 0.4, 8.2]} />
        <meshStandardMaterial color="#18202f" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Architectural glass curtain-wall mullions */}
      {[-3.25, -2.45, -1.65, 1.65, 2.45, 3.25].map((x) => (
        <mesh key={`career-mullion-${x}`} position={[x, 3.6, 2.18]} castShadow>
          <boxGeometry args={[0.055, 6.4, 0.08]} />
          <meshStandardMaterial color="#b7c1c5" metalness={0.86} roughness={0.18} />
        </mesh>
      ))}
      {/* Forecourt reception canopy */}
      <mesh position={[0, 1.05, 3.35]} castShadow>
        <boxGeometry args={[4.2, 0.16, 1.25]} />
        <meshPhysicalMaterial color="#c0d0d3" transparent opacity={0.48} roughness={0.1} metalness={0.2} clearcoat={1} />
      </mesh>

      {/* West Wing */}
      <mesh position={[-2.45, 3.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 6.2, 4.4]} />
        <meshPhysicalMaterial
          map={textures.facadeColorMap}
          emissiveMap={textures.facadeEmissiveMap}
          emissive="#ffffff"
          emissiveIntensity={0.5}
          metalness={0.75}
          roughness={0.18}
          clearcoat={0.8}
        />
      </mesh>

      {/* East Wing (taller stepped executive tower) */}
      <mesh position={[2.45, 4.1, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 7.8, 4.8]} />
        <meshPhysicalMaterial
          map={textures.facadeColorMap}
          emissiveMap={textures.facadeEmissiveMap}
          emissive="#ffffff"
          emissiveIntensity={0.55}
          metalness={0.78}
          roughness={0.16}
          clearcoat={0.85}
        />
      </mesh>

      {/* Elevated glass skybridge connecting wings */}
      <mesh position={[0, 4.6, 0]} castShadow>
        <boxGeometry args={[2.1, 1.05, 1.8]} />
        <meshPhysicalMaterial
          color="#fde68a"
          transparent
          opacity={0.52}
          roughness={0.08}
          metalness={0.15}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0, 4.05, 0]}>
        <boxGeometry args={[2.2, 0.14, 1.95]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.4} />
      </mesh>

      {/* Architectural vertical warm-amber fin louvers on East wing */}
      {[-1.5, -0.5, 0.5, 1.5].map((z) => (
        <mesh key={z} position={[4.08, 4.1, z - 0.3]} castShadow>
          <boxGeometry args={[0.16, 7.6, 0.12]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.82} roughness={0.22} />
        </mesh>
      ))}

      {/* Rooftop terrace pergola */}
      <mesh position={[-2.45, 6.55, 0]} castShadow>
        <boxGeometry args={[2.4, 0.3, 3.4]} />
        <meshStandardMaterial color="#253046" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[2.45, 8.15, -0.3]}>
        <boxGeometry args={[3.2, 0.12, 4.9]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
}
