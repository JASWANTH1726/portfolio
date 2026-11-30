import { useEffect, useRef } from 'react';

export interface LocomotionKeys {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  run: boolean;
  interact: boolean;
  wave: boolean;
}

const INITIAL_KEYS: LocomotionKeys = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  run: false,
  interact: false,
  wave: false,
};

/**
 * Tracks WASD / arrow key state via refs (no re-renders).
 * Returns a stable ref to the current key state.
 */
export function usePlayerLocomotion() {
  const keys = useRef<LocomotionKeys>({ ...INITIAL_KEYS });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          e.target.closest('input, textarea, select, [contenteditable="true"]'))
      ) {
        return;
      }

      if (e.repeat && (e.code === 'KeyE' || e.code === 'KeyF')) return;

      if (e.code.startsWith('Arrow')) e.preventDefault();

      switch (e.code) {
        case 'KeyW': case 'ArrowUp':    keys.current.forward   = true; break;
        case 'KeyS': case 'ArrowDown':  keys.current.backward  = true; break;
        case 'KeyA': case 'ArrowLeft':  keys.current.left      = true; break;
        case 'KeyD': case 'ArrowRight': keys.current.right     = true; break;
        case 'ShiftLeft': case 'ShiftRight': keys.current.run  = true; break;
        case 'KeyE':                    keys.current.interact  = true; break;
        case 'KeyF':                    keys.current.wave      = true; break;
      }
    };

    const up = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': case 'ArrowUp':    keys.current.forward   = false; break;
        case 'KeyS': case 'ArrowDown':  keys.current.backward  = false; break;
        case 'KeyA': case 'ArrowLeft':  keys.current.left      = false; break;
        case 'KeyD': case 'ArrowRight': keys.current.right     = false; break;
        case 'ShiftLeft': case 'ShiftRight': keys.current.run  = false; break;
        case 'KeyE':                    keys.current.interact  = false; break;
        case 'KeyF':                    keys.current.wave      = false; break;
      }
    };

    const reset = () => {
      Object.assign(keys.current, INITIAL_KEYS);
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', reset);

    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', reset);
    };
  }, []);

  return keys;
}
