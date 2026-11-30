import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { PerspectiveCamera, Vector3 } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import { getCameraPresetForState } from '@/camera/cameraPresets';
import { CITY_DISTRICTS } from '@/data/districts';
import { useCityStore } from '@/store/useCityStore';

const FOLLOW_OFFSET = new Vector3(0, 9, 14);
const COMPACT_FOLLOW_OFFSET = new Vector3(0, 11, 17);
const LOOK_HEIGHT = new Vector3(0, 1.4, 0);
const INTERIOR_PRESET = {
  position: [10, 7, 18] as const,
  target: [0, 2.5, -1] as const,
};

const _camGoal = new Vector3();
const _lookGoal = new Vector3();
const _playerPos = new Vector3();

type CameraMode = 'overview' | 'follow' | 'focus' | 'cinematic' | 'entry' | 'interior';

export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();
  const isCompact = size.width < 1024;

  const phase = useCityStore((state) => state.phase);
  const activeDistrictId = useCityStore((state) => state.activeDistrictId);
  const activePanel = useCityStore((state) => state.activePanel);
  const isDrawerOpen = useCityStore((state) => state.isDrawerOpen);
  const playerPosition = useCityStore((state) => state.playerPosition);
  const worldLocation = useCityStore((state) => state.worldLocation);
  const entryPendingDistrictId = useCityStore((state) => state.entryPendingDistrictId);
  const cameraView = useCityStore((state) => state.cameraView);
  const isPaused = useCityStore((state) => state.isPaused);
  const reducedMotion = useCityStore((state) => state.reducedMotion);

  const focusedDistrictId = isDrawerOpen && activePanel
    ? CITY_DISTRICTS.find((district) => district.mappedSection === activePanel)?.id ??
      activeDistrictId
    : activeDistrictId;
  const cameraMode: CameraMode =
    phase !== 'exploring'
      ? 'overview'
      : worldLocation === 'interior'
        ? 'interior'
        : entryPendingDistrictId
          ? 'entry'
          : isDrawerOpen
            ? 'cinematic'
            : cameraView === 'focus'
              ? 'focus'
              : 'follow';

  const previousMode = useRef<CameraMode>(cameraMode);
  const previousDistrict = useRef(focusedDistrictId);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    camera.fov = isCompact ? 42 : 34;
    camera.updateProjectionMatrix();
  }, [camera, isCompact]);

  useEffect(
    () => () => {
      gsap.killTweensOf(camera.position);
      if (controlsRef.current) gsap.killTweensOf(controlsRef.current.target);
    },
    [camera]
  );

  useFrame((_, delta) => {
    const modeChanged = cameraMode !== previousMode.current;
    const districtChanged = focusedDistrictId !== previousDistrict.current;

    if (
      modeChanged ||
      (districtChanged && ['focus', 'cinematic', 'entry'].includes(cameraMode))
    ) {
      previousMode.current = cameraMode;
      previousDistrict.current = focusedDistrictId;

      if (cameraMode !== 'follow') {
        const districtPreset = getCameraPresetForState(
          cameraMode === 'overview' ? phase : 'exploring',
          focusedDistrictId
        );
        const preset =
          cameraMode === 'interior'
            ? INTERIOR_PRESET
            : cameraMode === 'cinematic' && focusedDistrictId === 'central-plaza'
              ? { position: [10, 14, 18], target: [0, 2, 0] }
              : districtPreset;
        const focusScale =
          cameraMode === 'cinematic'
            ? focusedDistrictId === 'central-plaza'
              ? 1
              : 0.62
            : cameraMode === 'entry'
              ? 0.76
              : 1;
        const duration = reducedMotion
          ? 0.08
          : cameraMode === 'interior' || cameraMode === 'entry'
            ? 0.85
            : cameraMode === 'cinematic'
              ? 1.1
              : 1.35;
        const target = new Vector3(...preset.target);
        const position = new Vector3(
          target.x + (preset.position[0] - target.x) * focusScale,
          target.y + (preset.position[1] - target.y) * focusScale,
          target.z + (preset.position[2] - target.z) * focusScale
        );
        const controls = controlsRef.current;

        gsap.killTweensOf(camera.position);
        gsap.to(camera.position, {
          x: position.x,
          y: position.y,
          z: position.z,
          duration,
          ease: 'power3.out',
          overwrite: 'auto',
        });

        if (controls) {
          gsap.killTweensOf(controls.target);
          gsap.to(controls.target, {
            x: target.x,
            y: target.y,
            z: target.z,
            duration,
            ease: 'power3.out',
            overwrite: 'auto',
            onUpdate: () => controls.update(),
          });
        }
      } else {
        gsap.killTweensOf(camera.position);
        if (controlsRef.current) {
          gsap.killTweensOf(controlsRef.current.target);
        }
      }
    }

    if (cameraMode === 'follow' && !isPaused) {
      _playerPos.set(playerPosition[0], playerPosition[1], playerPosition[2]);
      _camGoal.copy(_playerPos).add(isCompact ? COMPACT_FOLLOW_OFFSET : FOLLOW_OFFSET);
      _lookGoal.copy(_playerPos).add(LOOK_HEIGHT);

      const followAlpha = 1 - Math.exp(-4.5 * delta);
      camera.position.lerp(_camGoal, followAlpha);

      const controls = controlsRef.current;
      if (controls) {
        controls.target.lerp(_lookGoal, followAlpha);
        controls.update();
      }
    }
  });

  const isExploring = phase === 'exploring';
  const canOrbit = isExploring && worldLocation === 'city' && !isPaused;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      enableRotate={canOrbit}
      enableZoom={canOrbit}
      autoRotate={!isExploring && !isPaused}
      autoRotateSpeed={0.28}
      minDistance={8}
      maxDistance={isExploring ? 36 : 120}
      minPolarAngle={0.3}
      maxPolarAngle={Math.PI / 2 - 0.08}
    />
  );
}
