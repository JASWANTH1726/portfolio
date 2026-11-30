import { useLayoutEffect, useMemo, useRef } from 'react';
import { Color, Object3D, type InstancedMesh } from 'three';
import { useCityStore } from '@/store/useCityStore';

const TREE_POSITIONS: readonly [number, number, number, number][] = [
  // Central Plaza corner gardens
  [-4.4, 0.16, -4.4, 1.05],
  [4.4, 0.16, -4.4, 1.0],
  [-4.4, 0.16, 4.4, 0.95],
  [4.4, 0.16, 4.4, 1.1],
  // Boulevard avenues
  [-3.3, 0.04, -14.5, 0.9],
  [3.3, 0.04, -14.5, 0.95],
  [-3.3, 0.04, 17.5, 0.9],
  [3.3, 0.04, 17.5, 0.95],
  [-14.5, 0.04, -3.3, 0.95],
  [-14.5, 0.04, 3.3, 0.9],
  [14.5, 0.04, -3.3, 0.9],
  [14.5, 0.04, 3.3, 1.0],
  // Innovation Lab & Career Centre landscaped parks
  [-26.5, 0.04, -14.5, 1.15],
  [-26.5, 0.04, -5.5, 1.0],
  [-15.5, 0.04, -15.5, 0.95],
  [26.5, 0.04, -14.5, 1.1],
  [26.5, 0.04, -5.5, 0.95],
  [15.5, 0.04, -15.5, 1.0],
  // Project District & Achievement Museum parks
  [-26.5, 0.04, 9.5, 1.05],
  [-26.5, 0.04, 18.5, 1.1],
  [-15.5, 0.04, 19.5, 0.95],
  [26.5, 0.04, 9.5, 1.0],
  [26.5, 0.04, 18.5, 1.15],
  [15.5, 0.04, 19.5, 0.95],
  // Profile Tower & Communication Hub forecourts
  [-6.5, 0.04, -25.5, 1.1],
  [6.5, 0.04, -25.5, 1.1],
  [-6.5, 0.04, 26.5, 1.05],
  [6.5, 0.04, 26.5, 1.05],
  // Outer quadrant pocket parks
  [-12, 0.04, -22, 1.2],
  [12, 0.04, -22, 1.15],
  [-12, 0.04, 22, 1.15],
  [12, 0.04, 22, 1.2],
];

const STREETLIGHT_POSITIONS: readonly [number, number, number, number][] = [
  [-2.6, 0.06, -18, 0],
  [2.6, 0.06, -18, Math.PI],
  [-2.6, 0.06, -13, 0],
  [2.6, 0.06, -13, Math.PI],
  [-2.6, 0.06, -6, 0],
  [2.6, 0.06, -6, Math.PI],
  [-2.6, 0.06, 6, 0],
  [2.6, 0.06, 6, Math.PI],
  [-2.6, 0.06, 12, 0],
  [2.6, 0.06, 12, Math.PI],
  [-2.6, 0.06, 18, 0],
  [2.6, 0.06, 18, Math.PI],
  [-16, 0.06, -2.6, Math.PI / 2],
  [-16, 0.06, 2.6, -Math.PI / 2],
  [16, 0.06, -2.6, Math.PI / 2],
  [16, 0.06, 2.6, -Math.PI / 2],
  [-14, 0.06, -12.1, Math.PI / 2],
  [14, 0.06, -12.1, Math.PI / 2],
  [-14, 0.06, 16.1, -Math.PI / 2],
  [14, 0.06, 16.1, -Math.PI / 2],
  [-23.1, 0.06, -3, 0],
  [23.1, 0.06, -3, Math.PI],
  [-23.1, 0.06, 6, 0],
  [23.1, 0.06, 6, Math.PI],
];

const BENCH_POSITIONS: readonly [number, number, number, number][] = [
  [-3.8, 0.16, -2.8, Math.PI / 4],
  [3.8, 0.16, -2.8, -Math.PI / 4],
  [-3.8, 0.16, 2.8, (3 * Math.PI) / 4],
  [3.8, 0.16, 2.8, -(3 * Math.PI) / 4],
  [-16.5, 0.06, 14, 0],
  [16.5, 0.06, 14, 0],
  [-16.5, 0.06, -10, 0],
  [16.5, 0.06, -10, 0],
  [-4.2, 0.06, -19, Math.PI / 2],
  [4.2, 0.06, -19, -Math.PI / 2],
  [-4.2, 0.06, 20, Math.PI / 2],
  [4.2, 0.06, 20, -Math.PI / 2],
];

/**
 * Instanced environmental assets (trees, streetlights, benches) to keep draw calls low
 * and mobile performance smooth.
 */
export function CityPropsInstanced() {
  const trunkRef = useRef<InstancedMesh>(null);
  const canopyRef = useRef<InstancedMesh>(null);
  const poleRef = useRef<InstancedMesh>(null);
  const lampRef = useRef<InstancedMesh>(null);
  const benchRef = useRef<InstancedMesh>(null);
  const streetlightsOn = useCityStore((state) => state.streetlightsOn);
  const toggleStreetlights = useCityStore((state) => state.toggleStreetlights);
  const setHoveredObject = useCityStore((state) => state.setHoveredObject);

  const dummy = useMemo(() => new Object3D(), []);
  const handleLightPointerOver = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    setHoveredObject('streetlight-network');
  };
  const handleLightPointerOut = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    setHoveredObject(null);
  };
  const handleLightClick = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    toggleStreetlights();
  };

  useLayoutEffect(() => {
    const palette = [new Color('#166534'), new Color('#0f766e'), new Color('#15803d')];

    TREE_POSITIONS.forEach(([x, y, z, scale], i) => {
      if (trunkRef.current) {
        dummy.position.set(x, y + 0.35 * scale, z);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        trunkRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (canopyRef.current) {
        dummy.position.set(x, y + 0.95 * scale, z);
        dummy.rotation.set(0, i * 1.1, 0);
        dummy.scale.set(scale, scale * 1.15, scale);
        dummy.updateMatrix();
        canopyRef.current.setMatrixAt(i, dummy.matrix);
        canopyRef.current.setColorAt(i, palette[i % palette.length]);
      }
    });

    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (canopyRef.current) {
      canopyRef.current.instanceMatrix.needsUpdate = true;
      if (canopyRef.current.instanceColor) {
        canopyRef.current.instanceColor.needsUpdate = true;
      }
    }

    STREETLIGHT_POSITIONS.forEach(([x, y, z, rotY], i) => {
      if (poleRef.current) {
        dummy.position.set(x, y + 1.05, z);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        poleRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (lampRef.current) {
        const armOffset = 0.28;
        dummy.position.set(
          x + Math.cos(rotY) * armOffset,
          y + 2.1,
          z - Math.sin(rotY) * armOffset
        );
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lampRef.current.setMatrixAt(i, dummy.matrix);
      }
    });

    if (poleRef.current) poleRef.current.instanceMatrix.needsUpdate = true;
    if (lampRef.current) lampRef.current.instanceMatrix.needsUpdate = true;

    BENCH_POSITIONS.forEach(([x, y, z, rotY], i) => {
      if (benchRef.current) {
        dummy.position.set(x, y + 0.16, z);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        benchRef.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (benchRef.current) benchRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  return (
    <group>
      {/* Instanced Tree Trunks */}
      <instancedMesh
        ref={trunkRef}
        args={[undefined, undefined, TREE_POSITIONS.length]}
        castShadow
      >
        <cylinderGeometry args={[0.08, 0.13, 0.72, 6]} />
        <meshStandardMaterial color="#4a3728" roughness={0.9} />
      </instancedMesh>

      {/* Instanced Tree Canopies */}
      <instancedMesh
        ref={canopyRef}
        args={[undefined, undefined, TREE_POSITIONS.length]}
        castShadow
        receiveShadow
      >
        <icosahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial roughness={0.78} metalness={0.05} />
      </instancedMesh>

      {/* Instanced Streetlight Poles */}
      <instancedMesh
        ref={poleRef}
        args={[undefined, undefined, STREETLIGHT_POSITIONS.length]}
        castShadow
        onPointerOver={handleLightPointerOver}
        onPointerOut={handleLightPointerOut}
        onClick={handleLightClick}
      >
        <cylinderGeometry args={[0.04, 0.06, 2.1, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
      </instancedMesh>

      {/* Instanced Streetlight Luminaires */}
      <instancedMesh
        ref={lampRef}
        args={[undefined, undefined, STREETLIGHT_POSITIONS.length]}
        onPointerOver={handleLightPointerOver}
        onPointerOut={handleLightPointerOut}
        onClick={handleLightClick}
      >
        <boxGeometry args={[0.38, 0.08, 0.16]} />
        <meshStandardMaterial
          color={streetlightsOn ? '#e0f2fe' : '#475569'}
          emissive="#7dd3fc"
          emissiveIntensity={streetlightsOn ? 2.1 : 0.08}
        />
      </instancedMesh>

      {/* Instanced Park Benches */}
      <instancedMesh
        ref={benchRef}
        args={[undefined, undefined, BENCH_POSITIONS.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.9, 0.24, 0.36]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.38} />
      </instancedMesh>
    </group>
  );
}
