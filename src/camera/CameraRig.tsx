import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { MathUtils, PerspectiveCamera, Vector3, type Camera } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import { getCameraPresetForState } from '@/camera/cameraPresets';
import { CITY_DISTRICTS } from '@/data/districts';
import { useCityStore } from '@/store/useCityStore';

const INTERIOR_PRESETS = {
  'central-plaza': { position: [10, 7, 18], target: [0, 2.5, -1] },
  'profile-tower': { position: [9, 6.5, 12], target: [0, 2.3, -1] },
  'innovation-lab': { position: [11, 7, 12], target: [0, 2.2, -1] },
  'career-centre': { position: [11, 6.3, 13], target: [0, 2.2, 0] },
  'project-district': { position: [10, 6.6, 12.5], target: [0, 2.1, 0] },
  'achievement-museum': { position: [12, 7, 14], target: [0, 2.1, -0.5] },
  'communication-hub': { position: [11, 6.5, 12], target: [0, 2.4, -0.5] },
} as const;

const CITY_COLLIDERS = [
  { radius: 4.5, height: 9 },
  { radius: 3.5, height: 18.5 },
  { radius: 4, height: 7 },
  { radius: 4, height: 9 },
  { radius: 5.5, height: 6 },
  { radius: 4.5, height: 6 },
  { radius: 4, height: 9 },
] as const;

const FREE_CAMERA_SPEED = 15;
const _playerPos = new Vector3();
const _targetPos = new Vector3();
const _followDelta = new Vector3();
const _forward = new Vector3();
const _right = new Vector3();
const _movement = new Vector3();
const _ray = new Vector3();
const _safePosition = new Vector3();
const _worldUp = new Vector3(0, 1, 0);

type CameraMode = 'overview' | 'follow' | 'focus' | 'cinematic' | 'entry' | 'interior' | 'free';
type FreeCameraKey = 'KeyW' | 'KeyA' | 'KeyS' | 'KeyD' | 'KeyQ' | 'KeyE';

function animateCamera(
  camera: Camera,
  controls: OrbitControlsImpl,
  position: Vector3,
  target: Vector3,
  duration: number
) {
  gsap.killTweensOf(camera.position);
  gsap.killTweensOf(controls.target);
  gsap.to(camera.position, {
    x: position.x,
    y: position.y,
    z: position.z,
    duration,
    ease: 'power3.out',
    overwrite: 'auto',
  });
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

function keepCameraOutsideBuildings(
  position: Vector3,
  target: Vector3,
  delta: number
): boolean {
  _ray.subVectors(position, target);
  const rayLength = _ray.length();
  if (rayLength < 0.01) return false;

  const directionX = _ray.x / rayLength;
  const directionY = _ray.y / rayLength;
  const directionZ = _ray.z / rayLength;
  let allowedDistance = rayLength;

  CITY_DISTRICTS.forEach((district, index) => {
    const radius = CITY_COLLIDERS[index].radius + 0.3;
    const offsetX = target.x - district.position[0];
    const offsetZ = target.z - district.position[2];
    const a = directionX * directionX + directionZ * directionZ;
    if (a < 0.0001) return;

    const b = 2 * (offsetX * directionX + offsetZ * directionZ);
    const c = offsetX * offsetX + offsetZ * offsetZ - radius * radius;
    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return;

    const root = Math.sqrt(discriminant);
    const near = (-b - root) / (2 * a);
    const far = (-b + root) / (2 * a);
    const targetInside = c < 0;
    const crossing = targetInside ? far : near;
    if (crossing < 0 || crossing > 1) return;

    const crossingHeight = target.y + directionY * rayLength * crossing;
    if (crossingHeight < -0.2 || crossingHeight > CITY_COLLIDERS[index].height) return;

    const safeFraction = targetInside
      ? Math.min(1, far + 0.035)
      : Math.max(0.04, near - 0.035);
    const candidateDistance = safeFraction * rayLength;
    if (targetInside) {
      allowedDistance = Math.max(allowedDistance, candidateDistance);
    } else {
      allowedDistance = Math.min(allowedDistance, candidateDistance);
    }
  });

  if (Math.abs(allowedDistance - rayLength) < 0.001) return false;

  _safePosition.copy(target).addScaledVector(_ray.normalize(), allowedDistance);
  const blend = 1 - Math.exp(-18 * Math.min(delta, 0.05));
  position.lerp(_safePosition, blend);
  return true;
}

export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const previousFollowPlayer = useRef(new Vector3());
  const freeKeys = useRef<Record<FreeCameraKey, boolean>>({
    KeyW: false,
    KeyA: false,
    KeyS: false,
    KeyD: false,
    KeyQ: false,
    KeyE: false,
  });
  const freeVelocity = useRef(new Vector3());
  const { camera, size } = useThree();
  const isCompact = size.width < 1024;
  const aspectRatio = Math.max(size.width / Math.max(size.height, 1), 0.35);

  const phase = useCityStore((state) => state.phase);
  const activeDistrictId = useCityStore((state) => state.activeDistrictId);
  const activePanel = useCityStore((state) => state.activePanel);
  const isDrawerOpen = useCityStore((state) => state.isDrawerOpen);
  const playerPosition = useCityStore((state) => state.playerPosition);
  const worldLocation = useCityStore((state) => state.worldLocation);
  const entryPendingDistrictId = useCityStore((state) => state.entryPendingDistrictId);
  const cameraView = useCityStore((state) => state.cameraView);
  const controlMode = useCityStore((state) => state.controlMode);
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
        : controlMode === 'free'
          ? 'free'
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

  useEffect(() => {
    const keys = freeKeys.current;
    const resetKeys = () => {
      Object.keys(keys).forEach((key) => {
        keys[key as FreeCameraKey] = false;
      });
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      const state = useCityStore.getState();
      if (
        state.phase !== 'exploring' ||
        state.worldLocation !== 'city' ||
        state.controlMode !== 'free' ||
        state.isPaused ||
        state.isDrawerOpen ||
        (event.target instanceof HTMLElement &&
          event.target.closest('input, textarea, select, [contenteditable="true"]'))
      ) {
        return;
      }

      if (event.code in keys) {
        event.preventDefault();
        keys[event.code as FreeCameraKey] = true;
      } else if (event.code === 'KeyR' && !event.repeat) {
        const district = CITY_DISTRICTS.find(
          (item) => item.id === state.activeDistrictId
        ) ?? CITY_DISTRICTS[0];
        const preset = getCameraPresetForState('exploring', district.id);
        const controls = controlsRef.current;
        if (controls) {
          _targetPos.set(...preset.target);
          _playerPos.set(...preset.position);
          animateCamera(camera, controls, _playerPos, _targetPos, reducedMotion ? 0.08 : 0.75);
        }
      } else if (event.code === 'KeyF' && !event.repeat) {
        const controls = controlsRef.current;
        if (controls) {
          _targetPos.set(...useCityStore.getState().playerPosition);
          _targetPos.y = 1.3;
          _playerPos.copy(camera.position).add(_targetPos.clone().sub(controls.target));
          animateCamera(camera, controls, _playerPos, _targetPos, reducedMotion ? 0.08 : 0.65);
        }
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code in keys) keys[event.code as FreeCameraKey] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', resetKeys);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', resetKeys);
      gsap.killTweensOf(camera.position);
      if (controlsRef.current) gsap.killTweensOf(controlsRef.current.target);
    };
  }, [camera, reducedMotion]);

  useFrame((_, delta) => {
    const modeChanged = cameraMode !== previousMode.current;
    const districtChanged = focusedDistrictId !== previousDistrict.current;

    if (
      modeChanged ||
      (districtChanged && ['focus', 'cinematic', 'entry', 'free'].includes(cameraMode))
    ) {
      const cameFromFree = previousMode.current === 'free' && cameraMode === 'follow';
      previousMode.current = cameraMode;
      previousDistrict.current = focusedDistrictId;

      if (cameraMode === 'free') {
        if (districtChanged) {
          const preset = getCameraPresetForState('exploring', focusedDistrictId);
          const controls = controlsRef.current;
          if (controls) {
            animateCamera(
              camera,
              controls,
              new Vector3(...preset.position),
              new Vector3(...preset.target),
              reducedMotion ? 0.08 : 0.75
            );
          }
        }
      } else if (cameraMode !== 'follow' || cameFromFree) {
        const districtPreset = getCameraPresetForState(
          cameraMode === 'overview' ? phase : 'exploring',
          focusedDistrictId
        );
        const preset =
          cameraMode === 'interior'
            ? INTERIOR_PRESETS[focusedDistrictId]
            : cameraMode === 'cinematic' && focusedDistrictId === 'central-plaza'
              ? { position: [10, 14, 18], target: [0, 2, 0] }
              : districtPreset;
        const isCityOverview =
          focusedDistrictId === 'central-plaza' &&
          ['overview', 'focus'].includes(cameraMode);
        const isCompactCityOverview = isCityOverview && aspectRatio < 0.8;
        const overviewScale = isCityOverview && !isCompactCityOverview
          ? Math.max(1.25, 1.2 / aspectRatio)
          : 1;
        const focusScale =
          cameraMode === 'cinematic'
            ? focusedDistrictId === 'central-plaza'
              ? 1
              : 0.62
            : cameraMode === 'entry'
              ? 0.76
              : 1;
        const target = new Vector3(...preset.target);
        const overviewDistance = isCompactCityOverview
          ? (72 / (2 * Math.tan(((isCompact ? 42 : 34) * Math.PI) / 360) * aspectRatio)) *
            1.18
          : 0;
        const position = cameFromFree
          ? new Vector3(target.x, target.y + 8.5, target.z + 13.5)
          : isCompactCityOverview
            ? new Vector3(
                target.x,
                target.y + Math.sin((50 * Math.PI) / 180) * overviewDistance,
                target.z + Math.cos((50 * Math.PI) / 180) * overviewDistance
              )
            : new Vector3(
                target.x + (preset.position[0] - target.x) * focusScale * overviewScale,
                target.y + (preset.position[1] - target.y) * focusScale * overviewScale,
                target.z + (preset.position[2] - target.z) * focusScale * overviewScale
              );
        const controls = controlsRef.current;
        const duration = reducedMotion
          ? 0.08
          : cameraMode === 'interior' || cameraMode === 'entry'
            ? 0.85
            : cameraMode === 'cinematic'
              ? 1.1
              : 1.35;

        if (controls) animateCamera(camera, controls, position, target, duration);
      }
    }

    const controls = controlsRef.current;
    if (cameraMode === 'follow' && !isPaused && controls) {
      _playerPos.set(playerPosition[0], playerPosition[1], playerPosition[2]);
      const previousPlayer = previousFollowPlayer.current;
      _followDelta.subVectors(_playerPos, previousPlayer);
      _followDelta.multiplyScalar(1 - Math.exp(-4.5 * delta));
      if (_followDelta.lengthSq() > 0.000001) {
        camera.position.add(_followDelta);
        controls.target.add(_followDelta);
        previousPlayer.add(_followDelta);
      }
    }

    if (cameraMode === 'free' && !isPaused && controls) {
      const keys = freeKeys.current;
      const direction = camera.getWorldDirection(_forward);
      direction.y = 0;
      direction.normalize();
      _right.crossVectors(direction, _worldUp).normalize();
      _movement.set(0, 0, 0);
      if (keys.KeyW) _movement.add(direction);
      if (keys.KeyS) _movement.sub(direction);
      if (keys.KeyD) _movement.add(_right);
      if (keys.KeyA) _movement.sub(_right);
      _movement.y += Number(keys.KeyE) - Number(keys.KeyQ);
      if (_movement.lengthSq() > 0) _movement.normalize().multiplyScalar(FREE_CAMERA_SPEED);
      freeVelocity.current.lerp(
        _movement,
        1 - Math.exp(-8 * Math.min(delta, 0.05))
      );
      _movement.copy(freeVelocity.current).multiplyScalar(Math.min(delta, 0.05));
      camera.position.add(_movement);
      controls.target.add(_movement);
      controls.target.x = MathUtils.clamp(controls.target.x, -34, 34);
      controls.target.z = MathUtils.clamp(controls.target.z, -34, 34);
      controls.target.y = MathUtils.clamp(controls.target.y, 0.5, 40);
    } else {
      freeVelocity.current.set(0, 0, 0);
    }

    if (
      worldLocation === 'city' &&
      phase === 'exploring' &&
      keepCameraOutsideBuildings(camera.position, controls?.target ?? _targetPos, delta)
    ) {
      controls?.update();
    } else if (controls) {
      controls.update();
    }
  });

  const isExploring = phase === 'exploring';
  const canControlCamera = isExploring && !isPaused;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.075}
      enablePan={canControlCamera && controlMode === 'free'}
      enableRotate={canControlCamera}
      enableZoom={canControlCamera}
      autoRotate={!isExploring && !isPaused}
      autoRotateSpeed={0.28}
      minDistance={5}
      maxDistance={100}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI / 2 - 0.06}
    />
  );
}
