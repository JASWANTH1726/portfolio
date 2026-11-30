import type { AppPhase, DistrictId, Vector3Tuple } from '@/types/portfolio';
import { CITY_DISTRICTS } from '@/data/districts';

export interface CameraPreset {
  readonly position: Vector3Tuple;
  readonly target: Vector3Tuple;
}

/**
 * Elevated 3/4 isometric overview framing all seven city districts with margin.
 */
export const ISOMETRIC_OVERVIEW_PRESET: CameraPreset = {
  position: [60, 52, 60],
  target: [0, 1.0, 0],
};

export const INTRO_CAMERA_PRESET: CameraPreset = {
  position: [64, 48, 64],
  target: [0, 1.5, 0],
};

export function getCameraPresetForState(
  phase: AppPhase,
  districtId: DistrictId
): CameraPreset {
  if (phase !== 'exploring') {
    return INTRO_CAMERA_PRESET;
  }

  if (districtId === 'central-plaza') {
    return ISOMETRIC_OVERVIEW_PRESET;
  }

  const district =
    CITY_DISTRICTS.find((item) => item.id === districtId) ?? CITY_DISTRICTS[0];

  return {
    position: [
      district.position[0] + district.cameraOffset[0],
      district.position[1] + district.cameraOffset[1],
      district.position[2] + district.cameraOffset[2],
    ],
    target: district.cameraTarget,
  };
}
