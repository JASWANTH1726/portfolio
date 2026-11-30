import type { Vector3Tuple } from '@/types/portfolio';

export type PlayerControlMode = 'idle' | 'autopilot' | 'manual';

export type PlayerAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'turn'
  | 'lookAround'
  | 'interact'
  | 'wave';

export interface PlayerConfig {
  readonly spawnPosition: Vector3Tuple;
  readonly moveSpeed: number;
  readonly runSpeed: number;
  readonly hoverHeight: number;
  readonly groundY: number;
}

export const DEFAULT_PLAYER_CONFIG: PlayerConfig = {
  spawnPosition: [0, 0, 4.5],
  moveSpeed: 5.5,
  runSpeed: 10.5,
  hoverHeight: 0.95,
  groundY: 0,
};
