import { Vector3 } from 'three';
import { CITY_DISTRICTS } from '@/data/districts';

/** Approximate bounding radius for each district (in world units). */
const DISTRICT_RADII: Record<string, number> = {
  'central-plaza':    4.5,
  'profile-tower':    3.5,
  'innovation-lab':   4.0,
  'career-centre':    4.0,
  'project-district': 5.5,
  'achievement-museum': 4.5,
  'communication-hub': 4.0,
};

/** Hard boundary of the city ground plane. */
const CITY_HALF_EXTENT = 30;

const _districtPos = new Vector3();

/**
 * Given a proposed position, returns a clamped safe position
 * that does not overlap any district building footprint or city boundary.
 */
export function resolveCollision(next: Vector3): Vector3 {
  let resolved = next.clone();

  // Clamp to city boundary
  resolved.x = Math.max(-CITY_HALF_EXTENT, Math.min(CITY_HALF_EXTENT, resolved.x));
  resolved.z = Math.max(-CITY_HALF_EXTENT, Math.min(CITY_HALF_EXTENT, resolved.z));

  // Push out of district footprints
  for (const district of CITY_DISTRICTS) {
    const radius = DISTRICT_RADII[district.id] ?? 3.5;
    _districtPos.set(district.position[0], 0, district.position[2]);
    const dx = resolved.x - _districtPos.x;
    const dz = resolved.z - _districtPos.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < radius && dist > 0.001) {
      // Push the player out along the radial direction
      const pushFactor = radius / dist;
      resolved.x = _districtPos.x + dx * pushFactor;
      resolved.z = _districtPos.z + dz * pushFactor;
    }
  }

  return resolved;
}

/**
 * Returns whether a position is within interaction range of any district.
 * Returns the district id or null.
 */
export function getProximityDistrict(pos: Vector3): string | null {
  const INTERACT_RADIUS = 6.5;
  for (const district of CITY_DISTRICTS) {
    const dx = pos.x - district.position[0];
    const dz = pos.z - district.position[2];
    if (Math.sqrt(dx * dx + dz * dz) < INTERACT_RADIUS) {
      return district.id;
    }
  }
  return null;
}
