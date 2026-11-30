import { ContactShadows, Environment, Lightformer, Stars } from '@react-three/drei';
import type { GraphicsQuality } from '@/store/useCityStore';

interface EnvironmentLightingProps {
  graphicsQuality: GraphicsQuality;
  reducedMotion: boolean;
}

export function EnvironmentLighting({
  graphicsQuality,
  reducedMotion,
}: EnvironmentLightingProps) {
  const performanceMode = graphicsQuality === 'performance';

  return (
    <>
      <color attach="background" args={['#060911']} />
      <fogExp2 attach="fog" args={['#060911', 0.004]} />

      {/* Balanced ambient & hemisphere sky bounce */}
      <ambientLight intensity={0.42} color="#cbd5e1" />
      <hemisphereLight args={['#7dd3fc', '#0b101b', 0.55]} />

      {/* Main architectural isometric sun/key light with wide city shadow frustum */}
      <directionalLight
        position={[32, 46, 26]}
        intensity={1.9}
        color="#f8fafc"
        castShadow={!performanceMode}
        shadow-mapSize-width={performanceMode ? 512 : 1536}
        shadow-mapSize-height={performanceMode ? 512 : 1536}
        shadow-bias={-0.0004}
        shadow-camera-near={5}
        shadow-camera-far={125}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
      />

      {/* Cool rim fill & warm plaza accent */}
      <directionalLight position={[-30, 20, -28]} intensity={0.8} color="#38bdf8" />
      <pointLight position={[0, 6.5, 0]} intensity={18} distance={26} color="#ff3030" />

      {/* Baked single-frame IBL environment for realistic PBR glass & metal reflections */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#bae6fd"
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[30, 30, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#38bdf8"
          position={[-16, 6, -12]}
          rotation={[0, Math.PI / 4, 0]}
          scale={[18, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#fda4af"
          position={[16, 4, 14]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[16, 6, 1]}
        />
      </Environment>

      {/* Single-frame baked ContactShadows for grounded ambient occlusion */}
      {!performanceMode && (
        <ContactShadows
          position={[0, 0.03, 0]}
          opacity={0.48}
          scale={76}
          blur={1.8}
          far={20}
          resolution={384}
          frames={1}
          color="#020408"
        />
      )}

      <Stars
        radius={110}
        depth={50}
        count={performanceMode ? 350 : 900}
        factor={2}
        saturation={0.2}
        fade
        speed={reducedMotion ? 0 : 0.15}
      />
    </>
  );
}
