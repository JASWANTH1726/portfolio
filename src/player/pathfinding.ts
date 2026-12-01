import type { DistrictId, Vector3Tuple } from '@/types/portfolio';
import { CITY_DISTRICTS } from '@/data/districts';

const CITY_LIMIT = 30;
const GRID_SIZE = CITY_LIMIT * 2 + 1;
const DISTRICT_RADII: Readonly<Record<DistrictId, number>> = {
  'central-plaza': 4.5,
  'profile-tower': 3.5,
  'innovation-lab': 4,
  'career-centre': 4,
  'project-district': 5.5,
  'achievement-museum': 4.5,
  'communication-hub': 4,
};
const DIRECTIONS = [
  [-1, -1, Math.SQRT2],
  [0, -1, 1],
  [1, -1, Math.SQRT2],
  [-1, 0, 1],
  [1, 0, 1],
  [-1, 1, Math.SQRT2],
  [0, 1, 1],
  [1, 1, Math.SQRT2],
] as const;

function toIndex(x: number, z: number): number {
  return (z + CITY_LIMIT) * GRID_SIZE + x + CITY_LIMIT;
}

function fromIndex(index: number): [number, number] {
  const row = Math.floor(index / GRID_SIZE);
  return [index % GRID_SIZE - CITY_LIMIT, row - CITY_LIMIT];
}

function isWalkable(x: number, z: number): boolean {
  if (Math.abs(x) > CITY_LIMIT || Math.abs(z) > CITY_LIMIT) return false;

  return CITY_DISTRICTS.every((district) => {
    const dx = x - district.position[0];
    const dz = z - district.position[2];
    return Math.hypot(dx, dz) >= DISTRICT_RADII[district.id] + 0.6;
  });
}

function heuristic(x: number, z: number, goalX: number, goalZ: number): number {
  const dx = Math.abs(goalX - x);
  const dz = Math.abs(goalZ - z);
  return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz);
}

interface FrontierNode {
  index: number;
  score: number;
}

function pushFrontier(frontier: FrontierNode[], node: FrontierNode): void {
  let index = frontier.push(node) - 1;
  while (index > 0) {
    const parent = Math.floor((index - 1) / 2);
    if (frontier[parent].score <= node.score) break;
    frontier[index] = frontier[parent];
    index = parent;
  }
  frontier[index] = node;
}

function popFrontier(frontier: FrontierNode[]): FrontierNode | undefined {
  const first = frontier[0];
  const last = frontier.pop();
  if (!first || !last || frontier.length === 0) return first;

  let index = 0;
  while (true) {
    const left = index * 2 + 1;
    const right = left + 1;
    if (left >= frontier.length) break;
    const child =
      right < frontier.length && frontier[right].score < frontier[left].score
        ? right
        : left;
    if (frontier[child].score >= last.score) break;
    frontier[index] = frontier[child];
    index = child;
  }
  frontier[index] = last;
  return first;
}

function findNearbyWalkable(x: number, z: number): [number, number] | null {
  if (isWalkable(x, z)) return [x, z];

  for (let radius = 1; radius <= 6; radius += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== radius) continue;
        if (isWalkable(x + dx, z + dz)) return [x + dx, z + dz];
      }
    }
  }

  return null;
}

export function getDistrictEntrancePosition(districtId: DistrictId): Vector3Tuple {
  const district = CITY_DISTRICTS.find((item) => item.id === districtId) ?? CITY_DISTRICTS[0];
  return [
    district.position[0],
    0,
    district.position[2] + DISTRICT_RADII[district.id] + 1.2,
  ];
}

export function findCityPath(
  start: Vector3Tuple,
  destination: Vector3Tuple
): Vector3Tuple[] | null {
  const startCell = findNearbyWalkable(Math.round(start[0]), Math.round(start[2]));
  const goalX = Math.round(destination[0]);
  const goalZ = Math.round(destination[2]);
  const goalCell = isWalkable(goalX, goalZ) ? [goalX, goalZ] as [number, number] : null;

  if (!startCell || !goalCell) return null;

  const startIndex = toIndex(startCell[0], startCell[1]);
  const goalIndex = toIndex(goalCell[0], goalCell[1]);
  const frontier: FrontierNode[] = [];
  pushFrontier(frontier, { index: startIndex, score: 0 });
  const costs = new Map<number, number>([[startIndex, 0]]);
  const previous = new Map<number, number>();
  const visited = new Set<number>();

  while (frontier.length) {
    const current = popFrontier(frontier)?.index;
    if (current === undefined) break;
    if (current === goalIndex) break;
    if (visited.has(current)) continue;
    visited.add(current);

    const [x, z] = fromIndex(current);
    for (const [stepX, stepZ, stepCost] of DIRECTIONS) {
      const nextX = x + stepX;
      const nextZ = z + stepZ;
      if (!isWalkable(nextX, nextZ)) continue;
      if (stepX !== 0 && stepZ !== 0) {
        if (!isWalkable(x + stepX, z) || !isWalkable(x, z + stepZ)) continue;
      }

      const next = toIndex(nextX, nextZ);
      if (visited.has(next)) continue;
      const cost = (costs.get(current) ?? Infinity) + stepCost;
      if (cost >= (costs.get(next) ?? Infinity)) continue;

      costs.set(next, cost);
      previous.set(next, current);
      pushFrontier(frontier, {
        index: next,
        score: cost + heuristic(nextX, nextZ, goalCell[0], goalCell[1]),
      });
    }
  }

  if (!previous.has(goalIndex) && goalIndex !== startIndex) return null;

  const indices = [goalIndex];
  let current = goalIndex;
  while (current !== startIndex) {
    const parent = previous.get(current);
    if (parent === undefined) return null;
    current = parent;
    indices.push(current);
  }
  indices.reverse();

  return indices.slice(1).map((index) => {
    const [x, z] = fromIndex(index);
    return [x, 0, z];
  });
}
