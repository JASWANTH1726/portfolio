import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import {
  Group, Vector3, MeshStandardMaterial, Color,
  MathUtils,
} from 'three';
import type { PlayerAnimState } from '@/player/playerTypes';
import { DEFAULT_PLAYER_CONFIG } from '@/player/playerTypes';
import { usePlayerLocomotion } from '@/player/usePlayerLocomotion';
import { resolveCollision, getProximityDistrict } from '@/player/CollisionSystem';
import { useCityStore } from '@/store/useCityStore';
import { CITY_DISTRICTS } from '@/data/districts';
import { CharacterAssetBoundary, RiggedAvatar } from '@/player/RiggedAvatar';

/* ─── material palette ─────────────────────────────────────── */
const MAT = {
  skin:     new MeshStandardMaterial({ color: '#c68642', roughness: 0.65, metalness: 0 }),
  hair:     new MeshStandardMaterial({ color: '#1a0a00', roughness: 0.9,  metalness: 0 }),
  beard:    new MeshStandardMaterial({ color: '#1a0a00', roughness: 0.95, metalness: 0 }),
  shirt:    new MeshStandardMaterial({ color: '#c0392b', roughness: 0.6,  metalness: 0 }),
  shirtBtn: new MeshStandardMaterial({ color: '#8b0000', roughness: 0.7,  metalness: 0 }),
  trouser:  new MeshStandardMaterial({ color: '#3d3d3d', roughness: 0.65, metalness: 0 }),
  shoeSole: new MeshStandardMaterial({ color: '#f5f5f5', roughness: 0.6,  metalness: 0 }),
  shoeTop:  new MeshStandardMaterial({ color: '#111111', roughness: 0.5,  metalness: 0.1 }),
  watch:    new MeshStandardMaterial({ color: '#888888', roughness: 0.3,  metalness: 0.95 }),
  watchFace:new MeshStandardMaterial({ color: '#000820', roughness: 0.2,  metalness: 0.5, emissive: new Color('#0033ff'), emissiveIntensity: 0.3 }),
  bracelet: new MeshStandardMaterial({ color: '#d4a853', roughness: 0.4,  metalness: 0.8 }),
  eye:      new MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.4,  metalness: 0 }),
  white:    new MeshStandardMaterial({ color: '#eeeeee', roughness: 0.6,  metalness: 0 }),
};

/* ─── proximity prompt label ────────────────────────────────── */
interface ProximityLabelProps { districtName: string }
function ProximityLabel({ districtName }: ProximityLabelProps) {
  const worldLocation = useCityStore(s => s.worldLocation);
  return (
    <Html
      center
      position={[0, 2.5, 0]}
      style={{
        display: worldLocation === 'city' ? 'block' : 'none',
        pointerEvents: 'none',
      }}
    >
      <div style={{
        background: 'rgba(0,8,20,0.82)',
        border: '1px solid #38bdf8',
        borderRadius: 8,
        padding: '5px 12px',
        color: '#e2f4ff',
        fontSize: 12,
        fontFamily: 'monospace',
        whiteSpace: 'nowrap',
        userSelect: 'none',
        backdropFilter: 'blur(4px)',
        boxShadow: '0 0 12px rgba(56,189,248,0.3)',
      }}>
        <span style={{ color: '#38bdf8' }}>[ E ]</span> Enter {districtName}
      </div>
    </Html>
  );
}

/* ─── main component ─────────────────────────────────────────── */
export function CharacterController() {
  const rootRef      = useRef<Group>(null);
  const bodyRef      = useRef<Group>(null);
  const headRef      = useRef<Group>(null);
  const leftArmRef   = useRef<Group>(null);
  const rightArmRef  = useRef<Group>(null);
  const leftLegRef   = useRef<Group>(null);
  const rightLegRef  = useRef<Group>(null);

  const keys         = usePlayerLocomotion();
  const setPlayerPosition = useCityStore(s => s.setPlayerPosition);
  const setPlayerAnimState = useCityStore(s => s.setPlayerAnimState);
  const setCameraView = useCityStore(s => s.setCameraView);
  const beginDistrictEntry = useCityStore(s => s.beginDistrictEntry);
  const clearDestinationPath = useCityStore(s => s.clearDestinationPath);
  const phase        = useCityStore(s => s.phase);
  const controlMode = useCityStore(s => s.controlMode);
  const worldLocation = useCityStore(s => s.worldLocation);
  const isPaused     = useCityStore(s => s.isPaused);
  const isDrawerOpen = useCityStore(s => s.isDrawerOpen);
  const touchMovement = useCityStore(s => s.touchMovement);
  const clearTouchMovement = useCityStore(s => s.clearTouchMovement);
  const destinationPath = useCityStore(s => s.destinationPath);

  // runtime state tracked via refs (no re-renders in useFrame)
  const facing       = useRef(0);           // current Y rotation (radians)
  const animState    = useRef<PlayerAnimState>('idle');
  const animTime     = useRef(0);
  const previousTargetFacing = useRef(0);
  const turnTimer    = useRef(0);
  const proximityId  = useRef<string | null>(null);
  const routeIndex = useRef(0);
  const activeRoute = useRef(destinationPath);
  const savedPosition = useCityStore.getState().playerPosition;
  const position = useRef(new Vector3(
    savedPosition[0],
    DEFAULT_PLAYER_CONFIG.groundY,
    savedPosition[2],
  ));
  const [animation, setAnimation] = useState<PlayerAnimState>('idle');
  const [riggedReady, setRiggedReady] = useState(false);
  const handleRiggedReady = useCallback(() => setRiggedReady(true), []);

  const { moveSpeed, runSpeed } = DEFAULT_PLAYER_CONFIG;

  useEffect(() => {
    if (activeRoute.current !== destinationPath) {
      activeRoute.current = destinationPath;
      routeIndex.current = 0;
    }

    if (
      !isPaused &&
      !isDrawerOpen &&
      worldLocation === 'city' &&
      controlMode === 'character'
    ) return;
    Object.assign(keys.current, {
      forward: false,
      backward: false,
      left: false,
      right: false,
      run: false,
      interact: false,
      wave: false,
    });
    clearTouchMovement();
  }, [
    clearTouchMovement,
    controlMode,
    destinationPath,
    isDrawerOpen,
    isPaused,
    keys,
    worldLocation,
  ]);

  /* ─── proximity label reactive state ─── */
  const proximityDistrict = useRef<string | null>(null);

  useFrame((_, delta) => {
    if (
      !rootRef.current ||
      phase !== 'exploring' ||
      controlMode !== 'character' ||
      worldLocation !== 'city' ||
      isPaused ||
      isDrawerOpen
    ) return;
    const dt = Math.min(delta, 0.05); // cap delta spike

    const k = keys.current;
    const manualX =
      Number(k.right || touchMovement.right) - Number(k.left || touchMovement.left);
    const manualZ =
      Number(k.backward || touchMovement.backward) - Number(k.forward || touchMovement.forward);
    const isManualMove = manualX !== 0 || manualZ !== 0;
    if (isManualMove && activeRoute.current.length > 0) {
      activeRoute.current = [];
      routeIndex.current = 0;
      clearDestinationPath();
    }

    let moveX = manualX;
    let moveZ = manualZ;
    if (!isManualMove) {
      let waypoint = activeRoute.current[routeIndex.current];
      while (waypoint) {
        const distance = Math.hypot(
          waypoint[0] - position.current.x,
          waypoint[2] - position.current.z
        );
        if (distance > 0.24) break;
        routeIndex.current += 1;
        waypoint = activeRoute.current[routeIndex.current];
      }

      if (waypoint) {
        moveX = waypoint[0] - position.current.x;
        moveZ = waypoint[2] - position.current.z;
      } else if (activeRoute.current.length > 0) {
        activeRoute.current = [];
        routeIndex.current = 0;
        clearDestinationPath();
      }
    }
    const moveLength = Math.hypot(moveX, moveZ);
    const moving = moveLength > 0;
    const isRunning = (k.run || activeRoute.current.length > 0) && moving;
    const speed = isRunning ? runSpeed : moveSpeed;

    if (moving) {
      if (useCityStore.getState().cameraView !== 'follow') {
        setCameraView('follow');
      }
      const targetFacing = Math.atan2(moveX, moveZ);
      const angleDelta = MathUtils.euclideanModulo(
        targetFacing - facing.current + Math.PI,
        Math.PI * 2
      ) - Math.PI;
      const targetDelta = MathUtils.euclideanModulo(
        targetFacing - previousTargetFacing.current + Math.PI,
        Math.PI * 2
      ) - Math.PI;
      if (Math.abs(targetDelta) > 0.8) turnTimer.current = 0.24;
      previousTargetFacing.current = targetFacing;
      facing.current += angleDelta * (1 - Math.exp(-12 * dt));
    }
    turnTimer.current = Math.max(0, turnTimer.current - dt);

    /* ── move & collide ── */
    if (moving) {
      const nx = position.current.x + (moveX / moveLength) * speed * dt;
      const nz = position.current.z + (moveZ / moveLength) * speed * dt;
      const proposed = new Vector3(nx, 0, nz);
      const safe = resolveCollision(proposed);
      position.current.copy(safe);
    }

    /* ── update root transform ── */
    rootRef.current.position.set(position.current.x, 0, position.current.z);
    rootRef.current.rotation.y = facing.current;

    /* ── proximity detection ── */
    const pid = getProximityDistrict(position.current);
    if (pid !== proximityId.current) {
      proximityId.current = pid;
      proximityDistrict.current = pid;
    }

    /* ── E key interaction ── */
    if (k.interact && pid) {
      const district = CITY_DISTRICTS.find((d) => d.id === pid);
      if (district) {
        beginDistrictEntry(district.id);
        keys.current.interact = false; // consume
      }
    }

    /* ── animation state machine ── */
    animTime.current += dt;
    const idleLookAround = !moving && !k.interact && !k.wave && animTime.current % 10 > 8;
    const nextAnimation = k.wave
      ? 'wave'
      : k.interact
        ? 'interact'
        : idleLookAround
          ? 'lookAround'
          : turnTimer.current > 0
            ? 'turn'
            : !moving
              ? 'idle'
              : isRunning
                ? 'run'
                : 'walk';
    if (nextAnimation !== animState.current) {
      animState.current = nextAnimation;
      setAnimation(nextAnimation);
      setPlayerAnimState(nextAnimation);
    }

    const t = animTime.current;
    const anim = animState.current;
    const isWalk = anim === 'walk';
    const isRun  = anim === 'run';
    const freq   = isRun ? 10 : isWalk ? 6 : 1.4;
    const amp    = isRun ? 1 : isWalk ? 0.65 : 0.12;

    /* ── body bob ── */
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.abs(Math.sin(t * freq)) * 0.06 * amp;
    }

    /* ── head look-around idle ── */
    if (headRef.current) {
      if (anim === 'idle' || anim === 'lookAround') {
        headRef.current.rotation.y = Math.sin(t * 0.4) * 0.22;
        headRef.current.rotation.x = Math.sin(t * 0.3) * 0.06;
      } else {
        headRef.current.rotation.y = MathUtils.lerp(headRef.current.rotation.y, 0, 0.12);
        headRef.current.rotation.x = MathUtils.lerp(headRef.current.rotation.x, 0, 0.12);
      }
    }

    /* ── arm swing ── */
    if (leftArmRef.current && rightArmRef.current) {
      if (anim === 'wave') {
        rightArmRef.current.rotation.x = MathUtils.lerp(rightArmRef.current.rotation.x, -1.6, 0.14);
        rightArmRef.current.rotation.z = Math.sin(t * 5.5) * 0.4 - 0.3;
        leftArmRef.current.rotation.x  = MathUtils.lerp(leftArmRef.current.rotation.x, 0, 0.1);
      } else {
        const armSwing = Math.sin(t * freq) * 0.55 * amp;
        leftArmRef.current.rotation.x  = armSwing;
        rightArmRef.current.rotation.x = -armSwing;
        leftArmRef.current.rotation.z  = MathUtils.lerp(leftArmRef.current.rotation.z, 0, 0.1);
        rightArmRef.current.rotation.z = MathUtils.lerp(rightArmRef.current.rotation.z, 0, 0.1);
        rightArmRef.current.rotation.x = MathUtils.lerp(rightArmRef.current.rotation.x, anim === 'interact' ? -0.9 : -armSwing, 0.14);
      }
    }

    /* ── leg swing ── */
    if (leftLegRef.current && rightLegRef.current) {
      const legSwing = Math.sin(t * freq) * 0.6 * amp;
      leftLegRef.current.rotation.x  = legSwing;
      rightLegRef.current.rotation.x = -legSwing;
    }

    /* ── publish position to store (throttle: every 6th frame approx) ── */
    if (Math.round(t * 60) % 6 === 0) {
      setPlayerPosition([position.current.x, 0, position.current.z]);
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 4.5]}>
      {/* proximity prompt */}
      <ProximityLabelWrapper proximityRef={proximityDistrict} />

      <CharacterAssetBoundary fallback={null}>
        <Suspense fallback={null}>
          <RiggedAvatar animation={animation} onReady={handleRiggedReady} />
        </Suspense>
      </CharacterAssetBoundary>

      {!riggedReady && (
        <>
      {/* animated body pivot */}
      <group ref={bodyRef}>

        {/* ═══ LEGS ═══ */}
        {/* left leg pivot (top of leg) */}
        <group ref={leftLegRef} position={[-0.13, 0.78, 0]}>
          {/* thigh */}
          <mesh castShadow position={[0, -0.22, 0]} material={MAT.trouser}>
            <capsuleGeometry args={[0.09, 0.32, 8, 12]} />
          </mesh>
          {/* shin */}
          <mesh castShadow position={[0, -0.6, 0]} material={MAT.trouser}>
            <capsuleGeometry args={[0.07, 0.3, 8, 12]} />
          </mesh>
          {/* left shoe */}
          <group position={[0, -0.82, 0.045]}>
            <mesh castShadow material={MAT.shoeTop}>
              <boxGeometry args={[0.14, 0.09, 0.26]} />
            </mesh>
            <mesh castShadow position={[0, -0.052, 0]} material={MAT.shoeSole}>
              <boxGeometry args={[0.15, 0.04, 0.27]} />
            </mesh>
          </group>
        </group>

        {/* right leg pivot */}
        <group ref={rightLegRef} position={[0.13, 0.78, 0]}>
          <mesh castShadow position={[0, -0.22, 0]} material={MAT.trouser}>
            <capsuleGeometry args={[0.09, 0.32, 8, 12]} />
          </mesh>
          <mesh castShadow position={[0, -0.6, 0]} material={MAT.trouser}>
            <capsuleGeometry args={[0.07, 0.3, 8, 12]} />
          </mesh>
          {/* right shoe */}
          <group position={[0, -0.82, 0.045]}>
            <mesh castShadow material={MAT.shoeTop}>
              <boxGeometry args={[0.14, 0.09, 0.26]} />
            </mesh>
            <mesh castShadow position={[0, -0.052, 0]} material={MAT.shoeSole}>
              <boxGeometry args={[0.15, 0.04, 0.27]} />
            </mesh>
          </group>
        </group>

        {/* ═══ TORSO ═══ */}
        {/* lower torso / waist */}
        <mesh castShadow position={[0, 0.9, 0]} material={MAT.trouser}>
          <cylinderGeometry args={[0.185, 0.21, 0.22, 16]} />
        </mesh>

        {/* shirt body */}
        <mesh castShadow position={[0, 1.14, 0]} material={MAT.shirt}>
          <cylinderGeometry args={[0.21, 0.19, 0.46, 16]} />
        </mesh>

        {/* shirt button strip */}
        <mesh castShadow position={[0, 1.14, 0.205]} material={MAT.shirtBtn}>
          <boxGeometry args={[0.04, 0.42, 0.012]} />
        </mesh>

        {/* chest */}
        <mesh castShadow position={[0, 1.37, 0]} material={MAT.shirt}>
          <cylinderGeometry args={[0.195, 0.21, 0.22, 16]} />
        </mesh>

        {/* collar */}
        <mesh castShadow position={[0, 1.5, 0]} material={MAT.shirt}>
          <cylinderGeometry args={[0.155, 0.19, 0.08, 16]} />
        </mesh>

        {/* ═══ LEFT ARM ═══  pivot at shoulder */}
        <group ref={leftArmRef} position={[-0.26, 1.42, 0]}>
          {/* upper arm */}
          <mesh castShadow position={[0, -0.18, 0]} material={MAT.shirt}>
            <capsuleGeometry args={[0.07, 0.24, 8, 12]} />
          </mesh>
          {/* rolled sleeve cuff */}
          <mesh castShadow position={[0, -0.37, 0]} material={MAT.shirtBtn}>
            <cylinderGeometry args={[0.075, 0.075, 0.07, 12]} />
          </mesh>
          {/* forearm (skin) */}
          <mesh castShadow position={[0, -0.57, 0]} material={MAT.skin}>
            <capsuleGeometry args={[0.055, 0.22, 8, 12]} />
          </mesh>
          {/* wristwatch — left wrist */}
          <group position={[0, -0.73, 0]}>
            <mesh castShadow material={MAT.watch}>
              <torusGeometry args={[0.065, 0.015, 8, 24]} />
            </mesh>
            <mesh castShadow position={[0, 0, 0.065]} rotation={[Math.PI / 2, 0, 0]} material={MAT.watchFace}>
              <boxGeometry args={[0.055, 0.045, 0.012]} />
            </mesh>
          </group>
          {/* hand */}
          <mesh castShadow position={[0, -0.84, 0]} material={MAT.skin}>
            <sphereGeometry args={[0.055, 10, 10]} />
          </mesh>
        </group>

        {/* ═══ RIGHT ARM ═══ pivot at shoulder */}
        <group ref={rightArmRef} position={[0.26, 1.42, 0]}>
          {/* upper arm */}
          <mesh castShadow position={[0, -0.18, 0]} material={MAT.shirt}>
            <capsuleGeometry args={[0.07, 0.24, 8, 12]} />
          </mesh>
          {/* rolled sleeve cuff */}
          <mesh castShadow position={[0, -0.37, 0]} material={MAT.shirtBtn}>
            <cylinderGeometry args={[0.075, 0.075, 0.07, 12]} />
          </mesh>
          {/* forearm (skin) */}
          <mesh castShadow position={[0, -0.57, 0]} material={MAT.skin}>
            <capsuleGeometry args={[0.055, 0.22, 8, 12]} />
          </mesh>
          {/* bracelet — right wrist */}
          <mesh castShadow position={[0, -0.73, 0]} material={MAT.bracelet}>
            <torusGeometry args={[0.065, 0.013, 8, 24]} />
          </mesh>
          {/* hand */}
          <mesh castShadow position={[0, -0.84, 0]} material={MAT.skin}>
            <sphereGeometry args={[0.055, 10, 10]} />
          </mesh>
        </group>

        {/* ═══ NECK ═══ */}
        <mesh castShadow position={[0, 1.56, 0]} material={MAT.skin}>
          <cylinderGeometry args={[0.07, 0.085, 0.14, 12]} />
        </mesh>

        {/* ═══ HEAD ═══ */}
        <group ref={headRef} position={[0, 1.73, 0]}>
          {/* skull */}
          <mesh castShadow material={MAT.skin}>
            <sphereGeometry args={[0.185, 20, 20]} />
          </mesh>

          {/* jaw / chin extension */}
          <mesh castShadow position={[0, -0.1, 0.06]} material={MAT.skin}>
            <sphereGeometry args={[0.13, 14, 14]} />
          </mesh>

          {/* ── HAIR ── thick wavy black hairstyle ── */}
          {/* main hair cap */}
          <mesh castShadow position={[0, 0.1, -0.015]} material={MAT.hair}>
            <sphereGeometry args={[0.195, 18, 18]} />
          </mesh>
          {/* forehead wave left */}
          <mesh castShadow position={[-0.09, 0.22, 0.12]} rotation={[0.3, 0.4, 0]} material={MAT.hair}>
            <sphereGeometry args={[0.075, 10, 10]} />
          </mesh>
          {/* forehead wave right */}
          <mesh castShadow position={[0.09, 0.22, 0.12]} rotation={[0.3, -0.4, 0]} material={MAT.hair}>
            <sphereGeometry args={[0.075, 10, 10]} />
          </mesh>
          {/* side wave left */}
          <mesh castShadow position={[-0.185, 0.07, 0]} material={MAT.hair}>
            <sphereGeometry args={[0.07, 10, 10]} />
          </mesh>
          {/* side wave right */}
          <mesh castShadow position={[0.185, 0.07, 0]} material={MAT.hair}>
            <sphereGeometry args={[0.07, 10, 10]} />
          </mesh>
          {/* back crest */}
          <mesh castShadow position={[0, 0.08, -0.165]} material={MAT.hair}>
            <sphereGeometry args={[0.11, 12, 12]} />
          </mesh>

          {/* ── EYES ── */}
          {/* left eye white */}
          <mesh position={[-0.068, 0.025, 0.165]} material={MAT.white}>
            <sphereGeometry args={[0.028, 10, 10]} />
          </mesh>
          {/* left iris */}
          <mesh position={[-0.068, 0.025, 0.188]} material={MAT.eye}>
            <sphereGeometry args={[0.016, 8, 8]} />
          </mesh>
          {/* right eye white */}
          <mesh position={[0.068, 0.025, 0.165]} material={MAT.white}>
            <sphereGeometry args={[0.028, 10, 10]} />
          </mesh>
          {/* right iris */}
          <mesh position={[0.068, 0.025, 0.188]} material={MAT.eye}>
            <sphereGeometry args={[0.016, 8, 8]} />
          </mesh>

          {/* ── EYEBROWS ── */}
          <mesh position={[-0.065, 0.065, 0.173]} rotation={[0, 0, 0.18]} material={MAT.hair}>
            <boxGeometry args={[0.055, 0.012, 0.01]} />
          </mesh>
          <mesh position={[0.065, 0.065, 0.173]} rotation={[0, 0, -0.18]} material={MAT.hair}>
            <boxGeometry args={[0.055, 0.012, 0.01]} />
          </mesh>

          {/* ── MOUSTACHE ── */}
          <mesh position={[-0.028, -0.038, 0.185]} rotation={[0, 0, 0.3]} material={MAT.beard}>
            <capsuleGeometry args={[0.016, 0.03, 6, 10]} />
          </mesh>
          <mesh position={[0.028, -0.038, 0.185]} rotation={[0, 0, -0.3]} material={MAT.beard}>
            <capsuleGeometry args={[0.016, 0.03, 6, 10]} />
          </mesh>

          {/* ── SHORT BEARD ── */}
          <mesh position={[0, -0.09, 0.158]} material={MAT.beard}>
            <sphereGeometry args={[0.055, 10, 10]} />
          </mesh>
          {/* beard sides */}
          <mesh position={[-0.055, -0.055, 0.145]} material={MAT.beard}>
            <sphereGeometry args={[0.038, 8, 8]} />
          </mesh>
          <mesh position={[0.055, -0.055, 0.145]} material={MAT.beard}>
            <sphereGeometry args={[0.038, 8, 8]} />
          </mesh>

          {/* ── NOSE ── */}
          <mesh position={[0, -0.005, 0.185]} material={MAT.skin}>
            <sphereGeometry args={[0.025, 10, 10]} />
          </mesh>
        </group>

      </group>

      {/* ground shadow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.28, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.18} />
      </mesh>
        </>
      )}
    </group>
  );
}

/* ─── wrapper to reactively show proximity label ─── */
function ProximityLabelWrapper({ proximityRef }: { proximityRef: React.MutableRefObject<string | null> }) {
  // We read ref inside useFrame and trigger a mini update via a local store subscription
  // Instead: use a simple polling approach with useState + useFrame
  return <ProximityLabelPoller proximityRef={proximityRef} />;
}

function ProximityLabelPoller({ proximityRef }: { proximityRef: React.MutableRefObject<string | null> }) {
  const [districtName, setDistrictName] = useState<string | null>(null);
  const lastId = useRef<string | null>(null);

  useFrame(() => {
    const pid = proximityRef.current;
    if (pid !== lastId.current) {
      lastId.current = pid;
      const d = CITY_DISTRICTS.find(x => x.id === pid);
      setDistrictName(d?.name ?? null);
    }
  });

  if (!districtName) return null;
  return <ProximityLabel districtName={districtName} />;
}
