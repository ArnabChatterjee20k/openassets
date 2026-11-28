import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, flicker, pressBounce, rand, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Sandbox Globe',
  description:
    'Coldrun hero: a snow globe holding a tiny three-node cluster on a frosted floor. Flakes swirl, status lights chase, and the fault light flares when you shake it with a click: a whole system sealed in a replayable world.',
  tags: ['hero', 'simulation', 'snow globe', 'cluster', '3d', 'sandbox'],
};

export const schema = z.object({
  material: select(['glossy', 'clay', 'metal', 'glass'], 'Base material').default('glossy'),
  baseColor: color('Base').default('#E9EEF1'),
  ringColor: color('Base ring').default('#2F6F8F'),
  nodeColor: color('Nodes').default('#F4F7F9'),
  ledColor: color('Status lights').default('#4FB3D9'),
  faultColor: color('Fault light').default('#E4572E'),
  snowColor: color('Snow').default('#FFFFFF'),
  snow: num(10, 80, 2, 'Snowflakes').default(46),
  mood: select(['calm', 'chaos'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  chaos: { mood: 'chaos', snow: 70 },
  clay: { material: 'clay', baseColor: '#D3DDE3', ringColor: '#E4572E', nodeColor: '#E9EEF1' },
  midnight: { baseColor: '#17242E', ringColor: '#A7C4D4', nodeColor: '#2B3D4A', ledColor: '#7FE7FF', snowColor: '#DDEFF7' },
  chrome: { material: 'metal', baseColor: '#C9D1D8', ringColor: '#17242E', ledColor: '#3DDC97' },
  riso: { material: 'clay', baseColor: '#F4EFE6', ringColor: '#FF48B0', nodeColor: '#F4EFE6', ledColor: '#0078BF', faultColor: '#FF48B0', snowColor: '#FFE800' },
};

type P = z.infer<typeof schema>;

function BaseSurface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} metalness={1} roughness={0.3} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.12} transmission={1} thickness={0.8} ior={1.4} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />;
  }
}

const GLOBE_R = 0.98;
const GLOBE_Y = 0.12;
const NODES: [number, number, number][] = [
  [-0.36, -0.42, 0.12],
  [0.0, -0.36, -0.22],
  [0.36, -0.42, 0.12],
];

export default function SandboxGlobe(p: P) {
  const chaos = p.mood === 'chaos';

  // Lathe profile for the plinth: a flared foot, a waist and a lip that cups the globe.
  const plinth = useMemo(() => {
    const pts = [
      [0, -1.34],
      [0.98, -1.34],
      [1.04, -1.3],
      [1.04, -1.2],
      [0.92, -1.08],
      [0.8, -0.98],
      [0.8, -0.86],
      [0.86, -0.8],
      [0.74, -0.74],
      [0, -0.74],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 96);
  }, []);

  // Snowflakes: seeded positions inside the globe (deterministic, like the product).
  const flakes = useMemo(
    () =>
      Array.from({ length: p.snow }, (_, i) => {
        const y = -0.2 + rand(i * 1.7) * 0.85;
        // Keep every flake (plus its bob) inside the glass.
        const rMax = Math.sqrt(Math.max(0.04, 0.78 * 0.78 - (Math.abs(y) + 0.15) ** 2));
        const r = 0.12 + rand(i * 3.1) * (rMax - 0.12);
        const a = rand(i * 7.3) * Math.PI * 2;
        return { r, a, y, s: 0.018 + rand(i * 5.5) * 0.022, ph: rand(i * 9.2) };
      }),
    [p.snow],
  );

  const swirl = useRef<THREE.Group>(null);
  const flakeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const leds = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const fault = useRef<THREE.MeshStandardMaterial>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const inner = useRef<THREE.Group>(null);

  // Idle: snow orbits and bobs, status lights chase across the three nodes.
  // Hover: the swirl speeds up. Click: the globe is shaken (inner wobble) and the fault light flares.
  useLoop((m) => {
    const shake = pressBounce(m.pressAge);
    if (swirl.current) {
      const turns = (chaos ? 2 : 1) + (m.hover > 0.5 ? 1 : 0);
      swirl.current.rotation.y = cycle(m.t, turns) * Math.PI * 2 * (m.hover > 0.5 || chaos ? 1 : 0.25) + shake * 0.8;
    }
    flakeRefs.current.forEach((f, i) => {
      if (!f) return;
      const fl = flakes[i];
      f.position.y = fl.y + wave(m.t, chaos ? 2 : 1, fl.ph) * (chaos ? 0.14 : 0.07) + Math.abs(shake) * 0.3 * (fl.ph - 0.5);
    });
    leds.current.forEach((mat, i) => {
      if (!mat) return;
      const chase = blink(m.t, (i / 3 + 0.1) % 1, 0.12);
      mat.emissiveIntensity = 0.5 + chase * 2.2 + m.hover * 0.6;
    });
    if (fault.current) {
      const f = Math.max(chaos ? flicker(m.t, 0.62) : 0, Math.abs(shake) * 3);
      fault.current.emissiveIntensity = 0.25 + f * 3.5;
    }
    if (ring.current) ring.current.emissiveIntensity = 0.15 + (wave(m.t, 1) * 0.5 + 0.5) * 0.25 + m.hover * 0.4;
    if (inner.current) inner.current.rotation.z = shake * 0.12;
  });

  return (
    <IconMotion seed={41} float={0.05}>
      <group rotation={[0.12, -0.35, 0]}>
        {/* plinth + accent ring */}
        <mesh geometry={plinth} castShadow>
          <BaseSurface kind={p.material} c={p.baseColor} />
        </mesh>
        <mesh position={[0, -1.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.87, 0.035, 16, 96]} />
          <meshStandardMaterial ref={ring} color={p.ringColor} emissive={p.ringColor} emissiveIntensity={0.2} roughness={0.3} />
        </mesh>
        {/* fault lamp on the plinth front */}
        <mesh position={[0, -1.15, 0.97]}>
          <sphereGeometry args={[0.06, 24, 24]} />
          <meshStandardMaterial ref={fault} color={p.faultColor} emissive={p.faultColor} emissiveIntensity={0.25} roughness={0.25} />
        </mesh>

        <group ref={inner} position={[0, GLOBE_Y, 0]}>
          {/* frosted floor: a snowy mound */}
          <mesh position={[0, -0.6, 0]} scale={[1, 0.24, 1]}>
            <sphereGeometry args={[0.74, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshPhysicalMaterial color="#CFE0EA" roughness={0.85} sheen={0.8} sheenColor="#FFFFFF" />
          </mesh>
          {/* the cluster: three server nodes with a status light each */}
          {NODES.map(([x, y, z], i) => (
            <group key={i} position={[x * 1.05, y + (i === 1 ? 0.06 : 0), z]} scale={1.3}>
              <RoundedBox args={[0.24, i === 1 ? 0.5 : 0.4, 0.24]} radius={0.045} smoothness={4} position={[0, i === 1 ? 0.25 : 0.2, 0]}>
                <meshPhysicalMaterial color={p.nodeColor} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />
              </RoundedBox>
              {[0, 1].map((k) => (
                <mesh key={k} position={[0, (i === 1 ? 0.3 : 0.22) + k * 0.1, 0.122]}>
                  <boxGeometry args={[0.16, 0.035, 0.006]} />
                  <meshStandardMaterial
                    ref={k === 1 ? (el) => void (leds.current[i] = el) : undefined}
                    color={p.ledColor}
                    emissive={p.ledColor}
                    emissiveIntensity={k === 1 ? 0.6 : 0.3}
                  />
                </mesh>
              ))}
              {/* snow cap */}
              <mesh position={[0, i === 1 ? 0.5 : 0.4, 0]} scale={[1, 0.35, 1]}>
                <sphereGeometry args={[0.13, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshPhysicalMaterial color="#FFFFFF" roughness={0.8} sheen={0.5} />
              </mesh>
            </group>
          ))}
          {/* little cables between nodes on the snow */}
          {[
            [-0.18, -0.06],
            [0.18, -0.06],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, -0.41, z]} rotation={[Math.PI / 2, 0, i ? -0.75 : 0.75]}>
              <cylinderGeometry args={[0.012, 0.012, 0.42, 8]} />
              <meshStandardMaterial color={p.ringColor} emissive={p.ringColor} emissiveIntensity={0.3} />
            </mesh>
          ))}
          {/* swirling snow */}
          <group ref={swirl}>
            {flakes.map((f, i) => (
              <mesh key={i} ref={(el) => void (flakeRefs.current[i] = el)} position={[Math.cos(f.a) * f.r, f.y, Math.sin(f.a) * f.r]}>
                <icosahedronGeometry args={[f.s, 1]} />
                <meshStandardMaterial color={p.snowColor} emissive={p.snowColor} emissiveIntensity={0.25} roughness={0.6} />
              </mesh>
            ))}
          </group>
        </group>

        {/* the glass globe */}
        <mesh position={[0, GLOBE_Y, 0]}>
          <sphereGeometry args={[GLOBE_R, 64, 48, 0, Math.PI * 2, 0, Math.PI * 0.86]} />
          {/* Clear glass: mostly transparent with sharp env reflections (transmission fogged the interior). */}
          <meshPhysicalMaterial
            color="#DDEFF8"
            roughness={0.02}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.02}
            envMapIntensity={1.6}
            transparent
            opacity={0.16}
            depthWrite={false}
          />
        </mesh>
        {/* a rim highlight so the glass edge reads */}
        <mesh position={[0, GLOBE_Y, 0]} scale={1.003}>
          <sphereGeometry args={[GLOBE_R, 64, 48, 0, Math.PI * 2, 0, Math.PI * 0.86]} />
          <meshBasicMaterial color="#A7C4D4" transparent opacity={0.12} side={THREE.BackSide} depthWrite={false} />
        </mesh>
      </group>
    </IconMotion>
  );
}
