import { lazy, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ACESFilmicToneMapping, PCFSoftShadowMap } from 'three';
import { Html } from '@react-three/drei';
import { CameraRig } from '@/camera/CameraRig';
import { WebGLErrorBoundary } from '@/components/ui/WebGLFallback';
import { InteractionManager } from '@/interactions/InteractionManager';
import { useCityStore } from '@/store/useCityStore';
import { EnvironmentLighting } from '@/world/EnvironmentLighting';
import { CityWorld } from '@/world/city/CityWorld';
import { CharacterController } from '@/player/CharacterController';

const LazyDistrictInterior = lazy(() =>
  import('@/interactions/DistrictInterior').then(({ DistrictInterior }) => ({
    default: DistrictInterior,
  }))
);

export function SceneManager() {
  const openPanel = useCityStore((state) => state.openPanel);
  const phase     = useCityStore((state) => state.phase);
  const worldLocation = useCityStore((state) => state.worldLocation);
  const graphicsQuality = useCityStore((state) => state.graphicsQuality);
  const reducedMotion = useCityStore((state) => state.reducedMotion);
  const isCompact = typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches;
  const maxDpr = graphicsQuality === 'performance'
    ? 1
    : isCompact
      ? 1.25
      : 1.65;
  const openAccessibleDossier = () => {
    useCityStore.getState().enterCity();
    openPanel('overview');
  };

  return (
    <div className="fixed inset-0 z-0">
      <WebGLErrorBoundary onOpenDossier={openAccessibleDossier}>
        <Canvas
          shadows={graphicsQuality === 'performance' ? false : { type: PCFSoftShadowMap }}
          dpr={[1, maxDpr]}
          camera={{ position: [64, 48, 64], fov: 34, near: 0.5, far: 320 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <Suspense fallback={null}>
            {worldLocation === 'city' && (
              <EnvironmentLighting
                graphicsQuality={graphicsQuality}
                reducedMotion={reducedMotion}
              />
            )}
            <group visible={worldLocation === 'city'}>
              <CityWorld />
              {phase === 'exploring' && <CharacterController />}
            </group>
          </Suspense>
          {worldLocation === 'interior' && (
            <group>
              <Suspense
                fallback={
                  <Html center>
                    <div
                      role="status"
                      className="whitespace-nowrap rounded-lg border border-white/15 bg-[#090e18]/95 px-4 py-3 font-mono text-xs text-white/80"
                    >
                      Loading destination…
                    </div>
                  </Html>
                }
              >
                <LazyDistrictInterior />
              </Suspense>
            </group>
          )}
          <CameraRig />
        </Canvas>
      </WebGLErrorBoundary>
      <InteractionManager />
    </div>
  );
}
