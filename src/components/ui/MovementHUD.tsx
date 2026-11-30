import { useRef, useState, type PointerEvent } from 'react';
import { useCityStore, type MovementDirection } from '@/store/useCityStore';

const DIRECTIONS: readonly MovementDirection[] = [
  'forward',
  'backward',
  'left',
  'right',
];

export function MovementHUD() {
  const phase = useCityStore((state) => state.phase);
  const worldLocation = useCityStore((state) => state.worldLocation);
  const isPaused = useCityStore((state) => state.isPaused);
  const touchMovement = useCityStore((state) => state.touchMovement);
  const setTouchMovementState = useCityStore((state) => state.setTouchMovementState);
  const clearTouchMovement = useCityStore((state) => state.clearTouchMovement);

  if (phase !== 'exploring' || worldLocation !== 'city') return null;

  return (
    <>
      <div className="pointer-events-none fixed bottom-4 left-4 z-20 hidden select-none sm:left-auto sm:right-4 sm:block">
        <div className="rounded-[10px] border border-sky-400/30 bg-[rgba(0,8,20,0.78)] px-3.5 py-2 font-mono text-[10px] leading-[1.7] text-slate-400 shadow-lg backdrop-blur-md sm:text-[11px]">
          <div className="mb-1 text-[9px] font-bold tracking-[0.12em] text-sky-300">
            CONTROLS
          </div>
          <div><span className="text-slate-100">W A S D</span> / Arrows · Move</div>
          <div><span className="text-slate-100">Shift</span> · Run</div>
          <div><span className="text-slate-100">E</span> · Interact</div>
          <div><span className="text-slate-100">F</span> · Wave</div>
          <div className="hidden sm:block"><span className="text-slate-100">M / P</span> · Map / Pause</div>
          <div className="hidden sm:block">Drag · Rotate camera</div>
          <div className="hidden sm:block">Right-drag · Pan · Scroll · Zoom</div>
        </div>
      </div>

      <VirtualJoystick
        disabled={isPaused}
        touchMovement={touchMovement}
        setTouchMovementState={setTouchMovementState}
        clearTouchMovement={clearTouchMovement}
      />
    </>
  );
}

interface VirtualJoystickProps {
  disabled: boolean;
  touchMovement: Record<MovementDirection, boolean>;
  setTouchMovementState: (movement: Record<MovementDirection, boolean>) => void;
  clearTouchMovement: () => void;
}

function VirtualJoystick({
  disabled,
  touchMovement,
  setTouchMovementState,
  clearTouchMovement,
}: VirtualJoystickProps) {
  const pointerId = useRef<number | null>(null);
  const [stickOffset, setStickOffset] = useState({ x: 0, y: 0 });
  const isMoving = DIRECTIONS.some((direction) => touchMovement[direction]);

  const updateJoystick = (event: PointerEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const radius = Math.min(bounds.width, bounds.height) / 2;
    let x = (event.clientX - (bounds.left + bounds.width / 2)) / radius;
    let y = (event.clientY - (bounds.top + bounds.height / 2)) / radius;
    const magnitude = Math.hypot(x, y);

    if (magnitude > 1) {
      x /= magnitude;
      y /= magnitude;
    }

    setStickOffset({ x: x * 25, y: y * 25 });
    const deadZone = 0.24;
    setTouchMovementState({
      left: x < -deadZone,
      right: x > deadZone,
      forward: y < -deadZone,
      backward: y > deadZone,
    });
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    event.preventDefault();
    pointerId.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateJoystick(event);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (pointerId.current === event.pointerId) updateJoystick(event);
  };

  const releaseJoystick = (event: PointerEvent<HTMLButtonElement>) => {
    if (pointerId.current !== event.pointerId) return;
    pointerId.current = null;
    setStickOffset({ x: 0, y: 0 });
    clearTouchMovement();
  };

  return (
    <div
      aria-label="Touch movement controls"
      className="pointer-events-auto fixed left-4 top-20 z-20 lg:hidden"
    >
      <button
        type="button"
        aria-label="Virtual joystick. Drag in a direction to move."
        aria-pressed={isMoving}
        disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={releaseJoystick}
        onPointerCancel={releaseJoystick}
        onLostPointerCapture={releaseJoystick}
        className="relative grid h-28 w-28 touch-none place-items-center rounded-full border border-sky-300/40 bg-[#09111d]/75 shadow-lg backdrop-blur-md active:cursor-grabbing disabled:opacity-40"
        style={{ touchAction: 'none' }}
      >
        <span className="absolute inset-2 rounded-full border border-white/10" aria-hidden="true" />
        <span
          className="grid h-12 w-12 place-items-center rounded-full border border-sky-200/60 bg-sky-400/20 shadow-[0_0_16px_rgba(56,189,248,0.2)]"
          style={{ transform: `translate(${stickOffset.x}px, ${stickOffset.y}px)` }}
          aria-hidden="true"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-sky-100" />
        </span>
      </button>
    </div>
  );
}
