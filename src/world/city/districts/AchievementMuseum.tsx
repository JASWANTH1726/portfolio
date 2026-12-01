/**
 * 05 — Achievement Museum: neo-futuristic colonnade hall with 10 pillars
 * honoring the 10 preserved certifications and a crystalline emerald skylight.
 */
export function AchievementMuseum() {
  const northPillars = [-3.2, -1.6, 0, 1.6, 3.2];

  return (
    <group>
      {/* Stepped ceremonial museum plinth */}
      <mesh position={[0, 0.16, 0]} receiveShadow castShadow>
        <boxGeometry args={[9.4, 0.32, 8.6]} />
        <meshStandardMaterial color="#192130" metalness={0.6} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.4, 0]} receiveShadow castShadow>
        <boxGeometry args={[8.2, 0.24, 7.2]} />
        <meshStandardMaterial color="#232e42" metalness={0.65} roughness={0.34} />
      </mesh>

      {/* Stone paving joints and low forecourt walls */}
      {[-3.2, -1.6, 0, 1.6, 3.2].map((x) => (
        <mesh key={`museum-paver-${x}`} position={[x, 0.535, 0]}>
          <boxGeometry args={[0.018, 0.012, 7]} />
          <meshStandardMaterial color="#111827" roughness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, 0.62, 4.0]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 0.44, 0.42]} />
        <meshStandardMaterial color="#56645f" metalness={0.22} roughness={0.72} />
      </mesh>

      {/* Main glass exhibition sanctuary */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 2.8, 5.0]} />
        <meshPhysicalMaterial
          color="#0f2928"
          emissive="#065f46"
          emissiveIntensity={0.4}
          metalness={0.4}
          roughness={0.14}
          clearcoat={0.95}
        />
      </mesh>

      {/* 10 Exterior Colonnade Fins (5 Front + 5 Rear) */}
      {northPillars.map((x) => (
        <group key={`colon-${x}`}>
          <mesh position={[x, 2.15, 2.95]} castShadow>
            <boxGeometry args={[0.28, 3.3, 0.48]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[x, 2.15, -2.95]} castShadow>
            <boxGeometry args={[0.28, 3.3, 0.48]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Overhanging cantilevered museum roof cornice */}
      <mesh position={[0, 3.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.8, 0.32, 6.8]} />
        <meshStandardMaterial color="#1b2436" metalness={0.8} roughness={0.26} />
      </mesh>
      <mesh position={[0, 3.98, 0]}>
        <boxGeometry args={[7.9, 0.08, 6.9]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.4} />
      </mesh>

      {/* Faceted emerald crystalline skylight */}
      <mesh position={[0, 4.7, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.6, 1.55, 4]} />
        <meshPhysicalMaterial
          color="#10b981"
          emissive="#059669"
          emissiveIntensity={0.65}
          transparent
          opacity={0.78}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>

      {/* Exterior Courtyard Honor Pedestals */}
      {[-2.4, 2.4].map((x) => (
        <group key={`ped-${x}`} position={[x, 0.52, 3.85]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.42, 0.7, 8]} />
            <meshStandardMaterial color="#273449" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
