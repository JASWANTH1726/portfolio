import { useMemo } from 'react';
import { getCityTextures } from '@/world/city/cityTextures';

interface SkylineBlock {
  position: [number, number, number];
  width: number;
  depth: number;
  height: number;
  accent: string;
}

const CONTEXT_BLOCKS: readonly SkylineBlock[] = [
  // North-West residential/tech blocks
  { position: [-12, 0, -28], width: 4.2, depth: 3.8, height: 5.4, accent: '#38bdf8' },
  { position: [-28, 0, -24], width: 4.8, depth: 4.4, height: 7.2, accent: '#a855f7' },
  { position: [-29, 0, -17], width: 3.6, depth: 4.2, height: 4.6, accent: '#38bdf8' },
  // North-East corporate blocks
  { position: [12, 0, -28], width: 4.4, depth: 3.8, height: 6.1, accent: '#f59e0b' },
  { position: [28, 0, -24], width: 4.6, depth: 4.6, height: 7.8, accent: '#38bdf8' },
  { position: [29, 0, -17], width: 3.8, depth: 4.0, height: 4.8, accent: '#f59e0b' },
  // Mid-West & Mid-East infill blocks
  { position: [-29, 0, 2], width: 3.8, depth: 5.2, height: 5.2, accent: '#ff3030' },
  { position: [-13, 0, -18], width: 3.4, depth: 3.4, height: 4.0, accent: '#38bdf8' },
  { position: [29, 0, 2], width: 3.8, depth: 5.2, height: 5.6, accent: '#10b981' },
  { position: [13, 0, -18], width: 3.4, depth: 3.4, height: 4.2, accent: '#f59e0b' },
  // South-West & South-East urban fabric
  { position: [-29, 0, 24], width: 4.6, depth: 4.2, height: 6.0, accent: '#ff3030' },
  { position: [-13, 0, 27], width: 4.2, depth: 3.8, height: 4.8, accent: '#06b6d4' },
  { position: [29, 0, 24], width: 4.6, depth: 4.2, height: 6.4, accent: '#10b981' },
  { position: [13, 0, 27], width: 4.2, depth: 3.8, height: 5.0, accent: '#06b6d4' },
  // Landscaped inner corner pocket plazas (low architectural blocks)
  { position: [-11.5, 0, 6.5], width: 3.2, depth: 3.2, height: 2.6, accent: '#38bdf8' },
  { position: [11.5, 0, 6.5], width: 3.2, depth: 3.2, height: 2.8, accent: '#10b981' },
];

/**
 * Surrounding mid-rise miniature urban fabric that frames the 7 hero districts.
 */
export function SkylineContextBlocks() {
  const textures = useMemo(() => getCityTextures(), []);

  return (
    <group>
      {CONTEXT_BLOCKS.map((block, idx) => (
        <group key={idx} position={block.position}>
          {/* Ground plinth */}
          <mesh position={[0, 0.14, 0]} receiveShadow>
            <boxGeometry args={[block.width + 0.6, 0.28, block.depth + 0.6]} />
            <meshStandardMaterial color="#19202e" roughness={0.7} metalness={0.3} />
          </mesh>

          {/* Main glass curtain-wall body */}
          <mesh position={[0, block.height / 2 + 0.28, 0]} castShadow receiveShadow>
            <boxGeometry args={[block.width, block.height, block.depth]} />
            <meshStandardMaterial
              map={textures.facadeColorMap}
              emissiveMap={textures.facadeEmissiveMap}
              emissive="#ffffff"
              emissiveIntensity={0.42}
              roughness={0.28}
              metalness={0.72}
            />
          </mesh>

          {/* Stepped rooftop penthouse & trim */}
          <mesh position={[0, block.height + 0.55, 0]} castShadow>
            <boxGeometry args={[block.width * 0.68, 0.54, block.depth * 0.68]} />
            <meshStandardMaterial color="#1f293d" metalness={0.75} roughness={0.3} />
          </mesh>

          {/* Subtle rooftop architectural accent strip */}
          <mesh position={[0, block.height + 0.3, 0]}>
            <boxGeometry args={[block.width + 0.08, 0.08, block.depth + 0.08]} />
            <meshStandardMaterial
              color={block.accent}
              emissive={block.accent}
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
