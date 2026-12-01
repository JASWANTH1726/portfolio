import { useRef, useState, type PointerEvent } from 'react';
import { Html, Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { MathUtils, type Group, type Mesh } from 'three';
import { STUDENT_LINK_MANAGER_LIVE_URL } from '@/data/projects';
import { useCityStore } from '@/store/useCityStore';

function ServerRack({ position }: { position: [number, number, number] }) {
  const lights = [0.35, 0.75, 1.15, 1.55, 1.95, 2.35];
  return (
    <group position={position}>
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 3.1, 0.85]} />
        <meshStandardMaterial color="#1c2934" metalness={0.58} roughness={0.42} />
      </mesh>
      {lights.map((y) => (
        <group key={y} position={[0, y, 0.44]}>
          <mesh>
            <boxGeometry args={[0.95, 0.025, 0.035]} />
            <meshStandardMaterial color="#64727a" metalness={0.65} />
          </mesh>
          {[-0.36, -0.12, 0.12, 0.36].map((x, index) => (
            <mesh key={x} position={[x, 0, 0.025]}>
              <circleGeometry args={[0.022, 8]} />
              <meshBasicMaterial
                color={index === 0 ? '#70d4c2' : '#81a9d1'}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 3.18, 0]}>
        <boxGeometry args={[1.28, 0.07, 0.92]} />
        <meshStandardMaterial color="#4c6575" metalness={0.86} roughness={0.22} />
      </mesh>
    </group>
  );
}

function DataPackets() {
  const packetRefs = useRef<(Mesh | null)[]>([]);
  useFrame((state) => {
    packetRefs.current.forEach((packet, index) => {
      if (!packet) return;
      const progress = (state.clock.elapsedTime * 0.18 + index * 0.25) % 1;
      packet.position.set(-5.4 + progress * 4.1, 1.25 + Math.sin(progress * Math.PI) * 0.55, -4.7 + progress * 2.5);
    });
  });

  return (
    <group>
      <Line points={[[-5.4, 1.25, -4.7], [-2.4, 2.2, -2.4], [-1.3, 1.3, -0.9]]} color="#6dc6d2" transparent opacity={0.55} lineWidth={1} />
      {[0, 1, 2].map((index) => (
        <mesh key={index} ref={(mesh) => { packetRefs.current[index] = mesh; }}>
          <octahedronGeometry args={[0.11, 0]} />
          <meshBasicMaterial color="#b4e8df" toneMapped={false} />
        </mesh>
      ))}
      {[
        [-5.4, 1.25, -4.7],
        [-2.4, 2.2, -2.4],
        [-1.3, 1.3, -0.9],
      ].map((position, index) => (
        <mesh key={index} position={position as [number, number, number]}>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshStandardMaterial color="#6dc6d2" emissive="#6dc6d2" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function LinkManagerEnvironment() {
  const [showRouteInfo, setShowRouteInfo] = useState(false);
  return (
    <group>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.24, 7]} />
        <meshStandardMaterial color="#1b2731" roughness={0.62} metalness={0.25} />
      </mesh>
      {[-2.8, -1.4, 0, 1.4].map((x) => <ServerRack key={x} position={[x, 0.24, -2.15]} />)}
      <mesh position={[0, 3.25, -3.15]}>
        <boxGeometry args={[6.3, 0.08, 0.12]} />
        <meshStandardMaterial color="#6dc6d2" emissive="#6dc6d2" emissiveIntensity={0.6} />
      </mesh>
      <group position={[1.5, 0, 2]}>
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[2.8, 1.35, 1.5]} />
          <meshStandardMaterial color="#263843" metalness={0.75} roughness={0.26} />
        </mesh>
        <mesh position={[0, 1.55, -0.48]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[2.25, 1.18, 0.08]} />
          <meshStandardMaterial color="#07131a" emissive="#173b44" emissiveIntensity={0.35} />
        </mesh>
      </group>
      <DataPackets />
      <Html position={[1.5, 1.55, 2.45]} center style={{ pointerEvents: 'auto' }}>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowRouteInfo((visible) => !visible)}
            className="rounded border border-cyan-100/25 bg-[#071118]/95 px-2 py-1 font-mono text-[8px] uppercase text-cyan-100"
          >
            {showRouteInfo ? 'Hide URL flow details' : 'URL routing visualization · Inspect flow'}
          </button>
          <a
            href={STUDENT_LINK_MANAGER_LIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded border border-cyan-100/25 bg-[#071118]/95 px-2 py-1 font-mono text-[8px] uppercase text-cyan-100"
          >
            Open live form
          </a>
        </div>
      </Html>
      {showRouteInfo && (
        <Html position={[1.5, 2.45, 2.45]} center style={{ pointerEvents: 'none' }}>
          <p className="w-[220px] rounded border border-cyan-100/20 bg-[#071118]/95 p-2 text-[9px] leading-relaxed text-white/80">
            Requests use unique six-character IDs. Existing destination records are reused to avoid duplicate URLs.
          </p>
        </Html>
      )}
    </group>
  );
}

function NewsroomEnvironment() {
  const [source, setSource] = useState<'All sources' | 'NewsAPI' | 'RSS'>('All sources');
  const sources = ['All sources', 'NewsAPI', 'RSS'] as const;
  return (
    <group>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.24, 7]} />
        <meshStandardMaterial color="#202936" roughness={0.52} metalness={0.25} />
      </mesh>
      <mesh position={[0, 3.3, -3.3]} castShadow>
        <boxGeometry args={[7.4, 4.5, 0.24]} />
        <meshStandardMaterial color="#182531" metalness={0.55} roughness={0.34} />
      </mesh>
      <mesh position={[0, 3.3, -3.12]}>
        <boxGeometry args={[6.9, 3.9, 0.06]} />
        <meshBasicMaterial color="#0b1c28" />
      </mesh>
      <Html position={[0, 3.35, -3.04]} center style={{ pointerEvents: 'auto' }}>
        <section className="w-[260px] rounded border border-sky-200/25 bg-[#08121b]/95 p-2 text-white">
          <p className="font-mono text-[8px] uppercase tracking-wider text-sky-200">Feed source view · architecture preview</p>
          <div className="mt-2 flex gap-1">
            {sources.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSource(item)}
                className={`rounded border px-2 py-1 font-mono text-[8px] ${source === item ? 'border-sky-200/60 bg-sky-300/15 text-white' : 'border-white/10 text-white/55'}`}
              >
                {item}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[9px] leading-relaxed text-white/75">
            {source === 'All sources'
              ? 'NewsAPI + RSS feeds are combined in the full-stack news platform.'
              : `${source} is one of the source types described for NewsHub.`}
          </p>
          <p className="mt-1 text-[8px] text-white/45">No live headlines are embedded in this exhibit.</p>
        </section>
      </Html>
      <group position={[0, 0, 0.7]}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[3, 0.16, 1.5]} />
          <meshStandardMaterial color="#394453" metalness={0.65} roughness={0.3} />
        </mesh>
        {[-0.9, 0, 0.9].map((x) => (
          <mesh key={x} position={[x, 1.04, -0.12]} rotation={[-0.1, 0, 0]}>
            <boxGeometry args={[0.58, 0.4, 0.05]} />
            <meshStandardMaterial color="#183446" emissive="#1e6680" emissiveIntensity={0.25} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 2.45, 2.3]}>
        <sphereGeometry args={[1.1, 24, 16]} />
        <meshPhysicalMaterial color="#316a7e" metalness={0.48} roughness={0.38} transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 2.45, 2.3]}>
        <sphereGeometry args={[1.14, 16, 12]} />
        <meshBasicMaterial color="#9bd5e0" wireframe transparent opacity={0.5} />
      </mesh>
      <Line points={[[-0.95, 2.8, 2.1], [-0.25, 2.35, 2.18], [0.72, 2.62, 2.1]]} color="#90d5df" transparent opacity={0.72} lineWidth={1.2} />
    </group>
  );
}

function VehicleModel() {
  return (
    <group position={[0, 0, 1.1]}>
      <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.3, 0.62, 1.55]} />
        <meshPhysicalMaterial color="#aebbc2" metalness={0.72} roughness={0.24} clearcoat={0.85} />
      </mesh>
      <mesh position={[-0.1, 1.15, -0.05]} castShadow>
        <boxGeometry args={[1.65, 0.7, 1.25]} />
        <meshPhysicalMaterial color="#506a77" metalness={0.45} roughness={0.16} transparent opacity={0.82} clearcoat={1} />
      </mesh>
      <mesh position={[1.03, 0.86, 0]}>
        <boxGeometry args={[0.85, 0.24, 1.58]} />
        <meshStandardMaterial color="#bec9cb" metalness={0.65} roughness={0.26} />
      </mesh>
      {[-1.05, 1.05].map((x) =>
        [-0.78, 0.78].map((z) => (
          <group key={`${x}-${z}`} position={[x, 0.38, z]} rotation={[0, 0, Math.PI / 2]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.34, 0.34, 0.22, 24]} />
              <meshStandardMaterial color="#11171c" roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.03, 16]} />
              <meshStandardMaterial color="#aab9bd" metalness={0.85} roughness={0.18} />
            </mesh>
          </group>
        ))
      )}
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} position={[x, 0.76, 0.79]}>
          <boxGeometry args={[0.42, 0.12, 0.04]} />
          <meshBasicMaterial color={x > 0 ? '#f5d894' : '#df6870'} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function GarageEnvironment() {
  const [tab, setTab] = useState<'Vehicles' | 'Maintenance' | 'Fuel'>('Vehicles');
  const dashboardCopy = {
    Vehicles: 'Vehicle records: add and manage vehicle details.',
    Maintenance: 'Maintenance: date, mileage, cost, notes, and vehicle filter.',
    Fuel: 'Fuel logs: odometer, quantity, cost, fuel type, station, and efficiency.',
  } as const;

  return (
    <group>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.24, 7]} />
        <meshStandardMaterial color="#24292c" roughness={0.7} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <boxGeometry args={[7.2, 0.035, 5.5]} />
        <meshStandardMaterial color="#4a4b42" roughness={0.84} />
      </mesh>
      {[-3.4, 3.4].map((x) => (
        <mesh key={x} position={[x, 0.35, 0]}>
          <boxGeometry args={[0.1, 0.08, 6]} />
          <meshStandardMaterial color="#d2a74e" emissive="#8c672a" emissiveIntensity={0.3} />
        </mesh>
      ))}
      <VehicleModel />
      <group position={[-3.1, 0, -2.3]}>
        {[-1, 1].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 1.45, 0]} castShadow>
              <boxGeometry args={[0.18, 2.9, 0.18]} />
              <meshStandardMaterial color="#8d9695" metalness={0.8} roughness={0.24} />
            </mesh>
            <mesh position={[0, 2.95, 0]}>
              <boxGeometry args={[0.65, 0.12, 0.6]} />
              <meshStandardMaterial color="#d6b260" metalness={0.65} roughness={0.3} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 2.92, 0]}>
          <boxGeometry args={[2.4, 0.1, 0.16]} />
          <meshStandardMaterial color="#b39351" metalness={0.72} roughness={0.25} />
        </mesh>
      </group>
      <mesh position={[2.85, 1.6, -2.4]}>
        <boxGeometry args={[0.16, 2.8, 0.16]} />
        <meshStandardMaterial color="#6a7778" metalness={0.8} />
      </mesh>
      <mesh position={[2.76, 2.1, -2.27]} rotation={[0, -0.45, 0]}>
        <boxGeometry args={[1.25, 0.78, 0.09]} />
        <meshStandardMaterial color="#0c1820" emissive="#263d45" emissiveIntensity={0.25} />
      </mesh>
      <Html position={[2.68, 2.1, -2.18]} center style={{ pointerEvents: 'auto' }}>
        <section className="w-[195px] rounded border border-amber-100/20 bg-[#0a1116]/95 p-2 text-white">
          <p className="font-mono text-[8px] uppercase tracking-wider text-amber-200">Fleet dashboard · local app</p>
          <div className="mt-1 flex gap-1">
            {(['Vehicles', 'Maintenance', 'Fuel'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`rounded border px-1.5 py-1 font-mono text-[7px] ${tab === item ? 'border-amber-100/50 bg-amber-100/10' : 'border-white/10 text-white/55'}`}
              >
                {item}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[8px] leading-relaxed text-white/70">{dashboardCopy[tab]}</p>
          <p className="mt-1 text-[7px] text-white/40">No sample vehicle data is bundled here.</p>
        </section>
      </Html>
    </group>
  );
}

function SketchCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState('#e9795e');
  const palette = ['#e9795e', '#e7c669', '#69b6b0', '#8e9be8', '#f4eee0'];

  const pointFromEvent = (event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * event.currentTarget.width,
      y: ((event.clientY - bounds.top) / bounds.height) * event.currentTarget.height,
    };
  };
  const startStroke = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    lastPoint.current = pointFromEvent(event);
  };
  const drawStroke = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPoint.current) return;
    const point = pointFromEvent(event);
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;
    context.strokeStyle = color;
    context.lineWidth = 5;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(lastPoint.current.x, lastPoint.current.y);
    context.lineTo(point.x, point.y);
    context.stroke();
    lastPoint.current = point;
  };
  const stopStroke = () => {
    drawingRef.current = false;
    lastPoint.current = null;
  };

  return (
    <div className="w-[280px] overflow-hidden rounded border border-violet-200/25 bg-[#12131d]/95 p-2">
      <p className="font-mono text-[8px] uppercase tracking-wider text-violet-200">Local sketch preview · not multiplayer</p>
      <canvas
        ref={canvasRef}
        width={520}
        height={260}
        aria-label="Interactive local drawing canvas"
        onPointerDown={startStroke}
        onPointerMove={drawStroke}
        onPointerUp={stopStroke}
        onPointerCancel={stopStroke}
        className="mt-2 h-[140px] w-full touch-none rounded bg-[#f0eee6]"
        style={{ touchAction: 'none' }}
      />
      <div className="mt-2 flex items-center justify-between">
        <div className="flex gap-1.5">
          {palette.map((item) => (
            <button
              key={item}
              type="button"
              aria-label={`Use ${item} drawing color`}
              onClick={() => setColor(item)}
              className="h-5 w-5 rounded-full border border-white/40"
              style={{ backgroundColor: item }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            const canvas = canvasRef.current;
            canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
          }}
          className="rounded border border-white/15 px-2 py-1 font-mono text-[8px] uppercase text-white/70 hover:text-white"
        >
          Clear
        </button>
      </div>
    </div>
  );
}

function CreativeStudio() {
  const drawingBoard = useRef<Group>(null);
  useFrame((state, delta) => {
    if (drawingBoard.current) {
      drawingBoard.current.rotation.y = MathUtils.damp(
        drawingBoard.current.rotation.y,
        Math.sin(state.clock.elapsedTime * 0.25) * 0.025,
        2,
        delta
      );
    }
  });

  return (
    <group>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.24, 7]} />
        <meshStandardMaterial color="#242230" roughness={0.58} metalness={0.28} />
      </mesh>
      <group ref={drawingBoard} position={[0, 2.6, -2.35]}>
        <mesh castShadow>
          <boxGeometry args={[4.5, 2.8, 0.16]} />
          <meshStandardMaterial color="#322d3b" metalness={0.5} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0, 0.1]}>
          <boxGeometry args={[4.18, 2.48, 0.035]} />
          <meshStandardMaterial color="#eeeae1" roughness={0.86} />
        </mesh>
        <Line points={[[-1.2, -0.55, 0.13], [-0.7, 0.35, 0.13], [0.2, -0.1, 0.13], [1.25, 0.65, 0.13]]} color="#d66e62" lineWidth={3} />
        <Line points={[[-1.3, 0.75, 0.13], [-0.4, 0.25, 0.13], [0.2, 0.65, 0.13], [1.1, -0.65, 0.13]]} color="#647da4" lineWidth={2} />
      </group>
      <mesh position={[-2.45, 1.5, -2.2]} rotation={[0, 0, -0.12]}>
        <boxGeometry args={[0.2, 3.2, 0.18]} />
        <meshStandardMaterial color="#ac8b52" metalness={0.65} roughness={0.28} />
      </mesh>
      <mesh position={[2.45, 1.5, -2.2]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[0.2, 3.2, 0.18]} />
        <meshStandardMaterial color="#ac8b52" metalness={0.65} roughness={0.28} />
      </mesh>
      <group position={[0, 0, 1]}>
        <mesh position={[0, 0.82, 0]} castShadow>
          <boxGeometry args={[3.5, 0.14, 1.45]} />
          <meshStandardMaterial color="#514754" metalness={0.45} roughness={0.38} />
        </mesh>
        {[-1.25, 1.25].map((x) => (
          <mesh key={x} position={[x, 0.45, 0]}>
            <boxGeometry args={[0.12, 0.75, 1.1]} />
            <meshStandardMaterial color="#6b5c67" metalness={0.52} roughness={0.34} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 4.5, -1.8]}>
        <torusGeometry args={[2.8, 0.035, 10, 48]} />
        <meshStandardMaterial color="#b49ad9" emissive="#b49ad9" emissiveIntensity={0.45} />
      </mesh>
      <Html position={[0, 2.6, -2.15]} center style={{ pointerEvents: 'auto' }}>
        <SketchCanvas />
      </Html>
    </group>
  );
}

export function ProjectEnvironments() {
  const selectedId = useCityStore((state) => state.selectedProjectId);

  return (
    <group>
      <mesh position={[0, -0.11, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color="#20232b" roughness={0.58} metalness={0.27} />
      </mesh>
      <ambientLight intensity={0.55} color="#d3d9df" />
      <pointLight position={[-5, 6, -2]} intensity={30} distance={18} color="#78c5d0" />
      <pointLight position={[5, 6, 3]} intensity={26} distance={18} color="#d1ac78" />
      <directionalLight position={[2, 10, 6]} intensity={2.2} color="#dce8f0" />
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[19.6, 0.08, 15.6]} />
        <meshStandardMaterial color="#303540" metalness={0.32} roughness={0.5} />
      </mesh>
      <mesh position={[0, 6.7, -7.55]}>
        <boxGeometry args={[19.4, 0.14, 0.35]} />
        <meshStandardMaterial color="#48515c" metalness={0.55} roughness={0.35} />
      </mesh>
      {selectedId === 'student-link-manager' && <LinkManagerEnvironment />}
      {selectedId === 'newshub' && <NewsroomEnvironment />}
      {selectedId === 'vehicle-management-system' && <GarageEnvironment />}
      {selectedId === 'skribbl-clone' && <CreativeStudio />}
    </group>
  );
}
