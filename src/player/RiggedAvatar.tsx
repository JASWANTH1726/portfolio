import { Component, type ErrorInfo, type ReactNode, useEffect, useRef } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import type { AnimationAction } from 'three';
import type { PlayerAnimState } from '@/player/playerTypes';

const MODEL_URL = '/models/character/jaswanth.glb';
useGLTF.preload(MODEL_URL);

const CLIP_BY_STATE: Record<PlayerAnimState, string> = {
  idle: 'Idle',
  walk: 'Walk',
  run: 'Run',
  turn: 'Turn',
  lookAround: 'LookAround',
  interact: 'Interact',
  wave: 'Wave',
};

interface RiggedAvatarProps {
  animation: PlayerAnimState;
  onReady: () => void;
}

export function RiggedAvatar({ animation, onReady }: RiggedAvatarProps) {
  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, scene);
  const currentAction = useRef<AnimationAction | null>(null);

  useEffect(() => {
    const clipName = CLIP_BY_STATE[animation];
    const nextAction = actions[clipName];
    if (!nextAction) {
      console.error(`Character GLB is missing the "${clipName}" animation.`);
      return;
    }

    if (currentAction.current && currentAction.current !== nextAction) {
      currentAction.current.fadeOut(0.18);
    }
    nextAction.reset().fadeIn(0.18).play();
    currentAction.current = nextAction;

    return () => {
      nextAction.fadeOut(0.18);
    };
  }, [actions, animation]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  return <primitive object={scene} dispose={null} />;
}

interface CharacterAssetBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface CharacterAssetBoundaryState {
  failed: boolean;
}

export class CharacterAssetBoundary extends Component<
  CharacterAssetBoundaryProps,
  CharacterAssetBoundaryState
> {
  state: CharacterAssetBoundaryState = { failed: false };

  static getDerivedStateFromError(): CharacterAssetBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Could not load the custom character GLB; using the procedural avatar.', error, info);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
