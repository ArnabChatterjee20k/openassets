import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, rand, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Frostvale Globe',
  description:
    'Landing-page hero: a glass snow globe holding a tiny agent world (a snowy plot tile, a pine and Pip the agent). Snow falls on a loop and Pip blinks; hover swirls the snow, a click jolts the globe and flashes Pip’s lamp.',
  tags: ['hero', 'snow globe', 'agent', 'world', '3d', 'winter'],
};

export const schema = z.object({
  material: select(['glossy', 'clay', 'metal', 'glass'], 'Base material').default('glossy'),
  base: color('Base').default('#2F6F8F'),
  tile: color('Plot tile').default('#A7C4D4'),
  snow: color('Snow').default('#F4F8FA'),
  agent: color('Agent body').default('#EEF3F6'),
  scarf: color('Scarf').default('#2F6F8F'),
  lamp: color('Lamp').default('#E4572E'),
  pine: color('Pine').default('#2C5A57'),
  flakes: num(0, 40, 2, 'Snowflakes').default(26),
  mood: select(['calm', 'lively'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', base: '#A7C4D4', scarf: '#E4572E', lamp: '#E4572E' },
  chrome: { material: 'metal', base: '#C3C8D1', scarf: '#3D5AFE', lamp: '#FF3DB4', tile: '#DADDE3' },
  'night shift': { base: '#17242E', tile: '#3E5A6E', lamp: '#FFC857', scarf: '#E4572E', pine: '#1E3B3A', mood: 'lively' },
  lilac: { material: 'clay', base: '#5E4AE3', tile: '#D6CCEC', scarf: '#F49CBB', lamp: '#2EC4B6', pine: '#3F6B5E' },
  'ice glass': { material: 'glass', base: '#A7C4D4', flakes: 40, mood: 'lively' },
};

type P = z.infer<typeof schema>;

function Shell({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.12} transmission={0.9} thickness={0.8} ior={1.4} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />;
  }
}

const Clay = ({ c, r = 0.6 }: { c: string; r?: number }) => <meshPhysicalMaterial color={c} roughness={r} sheen={0.3} sheenColor="#ffffff" />;

const R = 1.04; // glass radius
const FLOOR = -0.62; // snow floor inside the globe
const PIP_Y = FLOOR + 0.2; // Pip stands on the plot tile

export default function FrostvaleGlobe(p: P) {
  const lively = p.mood === 'lively';
  const snowGroup = useRef<THREE.Group>(null);
  const flakeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const eyes = useRef<THREE.Group>(null);
  const lampMat = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.Mesh>(null);
  const pip = useRef<THREE.Group>(null);
  const gemMat = useRef<THREE.MeshStandardMaterial>(null);

  // Base: a lathed, slightly flared plinth with a lip under the glass.
  const baseGeo = useMemo(() => {
    const pts = [
      [0, -0.42], [0.98, -0.42], [1.02, -0.38], [1.0, -0.3], [0.86, 0.02], [0.84, 0.08], [0.9, 0.12], [0.9, 0.18], [0.8, 0.2], [0, 0.2],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 72);
  }, []);

  const flakes = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        a: rand(i * 3.3) * Math.PI * 2,
        r: Math.sqrt(rand(i * 5.1)) * 0.78,
        phase: rand(i * 7.9),
        s: 0.018 + rand(i * 1.7) * 0.022,
      })),
    [],
  );

  // Micro-interactions: snow falls and drifts, Pip blinks, the lamp breathes.
  useLoop((m) => {
    const kick = pressBounce(m.pressAge);
    flakes.forEach((f, i) => {
      const mesh = flakeRefs.current[i];
      if (!mesh) return;
      const u = cycle(m.t, lively ? 2 : 1, f.phase);
      const y = 0.82 - u * (0.82 - FLOOR - 0.05) + Math.abs(kick) * 0.25;
      const swirl = f.a + wave(m.t, 1, f.phase) * 0.35 + m.hover * u * 2.2;
      const room = Math.sqrt(Math.max(0, 0.9 * 0.9 - y * y));
      const rr = Math.min(f.r, room);
      mesh.position.set(Math.cos(swirl) * rr, y, Math.sin(swirl) * rr);
      mesh.scale.setScalar(Math.min(1, Math.sin(Math.PI * u) * 3));
    });
    if (eyes.current) eyes.current.scale.y = Math.max(0.08, 1 - blink(m.t, 0.78, 0.03) - blink(m.t, 0.86, 0.025));
    const glow = 0.5 + 0.5 * wave(m.t, lively ? 2 : 1);
    const flash = Math.min(1, Math.abs(kick) * 3);
    if (lampMat.current) lampMat.current.emissiveIntensity = 1.2 + glow * 1.4 + m.hover + flash * 4;
    if (halo.current) halo.current.scale.setScalar(1 + glow * 0.35 + flash * 1.2);
    if (gemMat.current) gemMat.current.emissiveIntensity = 0.8 + glow * 0.8 + flash * 3;
    if (pip.current) {
      pip.current.rotation.z = wave(m.t, 1, 0.1) * 0.06 + kick * 0.3;
      pip.current.position.y = PIP_Y + Math.max(0, -kick) * 0.12;
    }
    if (snowGroup.current) snowGroup.current.rotation.y = m.hover * 0.4;
  });

  return (
    <IconMotion seed={31} float={0.05} sway={0.1}>
      <group position={[0, 0.12, 0]} scale={1.0}>
        {/* ── Base ── */}
        <mesh geometry={baseGeo} position={[0, -1.12, 0]}>
          <Shell kind={p.material} c={p.base} />
        </mesh>
        {/* lamp-orange gem on the front of the base */}
        <mesh position={[0, -1.24, 0.92]} rotation={[-0.25, 0, 0]}>
          <sphereGeometry args={[0.07, 24, 24]} />
          <meshStandardMaterial ref={gemMat} color={p.lamp} emissive={p.lamp} emissiveIntensity={1} roughness={0.25} />
        </mesh>

        {/* ── Inside the globe ── */}
        {/* snow mound */}
        <mesh position={[0, FLOOR - 0.12, 0]} scale={[1, 0.28, 1]}>
          <sphereGeometry args={[0.8, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <Clay c={p.snow} r={0.8} />
        </mesh>
        {/* the plot tile */}
        <RoundedBox args={[0.82, 0.12, 0.82]} radius={0.04} smoothness={4} position={[0.12, FLOOR + 0.1, 0.05]} rotation={[0, Math.PI / 4, 0]}>
          <Clay c={p.tile} r={0.4} />
        </RoundedBox>
        <RoundedBox args={[0.8, 0.04, 0.8]} radius={0.02} smoothness={3} position={[0.12, FLOOR + 0.17, 0.05]} rotation={[0, Math.PI / 4, 0]}>
          <Clay c={p.snow} r={0.85} />
        </RoundedBox>

        {/* pine */}
        <group position={[-0.42, FLOOR + 0.02, -0.2]}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.035, 0.045, 0.16, 12]} />
            <Clay c="#6B4A33" />
          </mesh>
          {[0, 1, 2].map((k) => (
            <group key={k}>
              <mesh position={[0, 0.26 + k * 0.17, 0]}>
                <coneGeometry args={[0.24 - k * 0.06, 0.28, 24]} />
                <Clay c={p.pine} r={0.55} />
              </mesh>
              {/* snow cap on each tier */}
              <mesh position={[0, 0.3 + k * 0.17, 0]}>
                <coneGeometry args={[(0.24 - k * 0.06) * 0.62, 0.17, 24]} />
                <Clay c={p.snow} r={0.85} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Pip the agent */}
        <group ref={pip} position={[0.16, PIP_Y, 0.1]} scale={1.25}>
          <mesh position={[0, 0.17, 0]} scale={[1, 0.9, 1]}>
            <sphereGeometry args={[0.19, 40, 32]} />
            <meshPhysicalMaterial color={p.agent} roughness={0.3} clearcoat={0.8} />
          </mesh>
          {/* scarf */}
          <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.135, 0.04, 16, 40]} />
            <Clay c={p.scarf} />
          </mesh>
          <mesh position={[0.07, 0.22, 0.13]} rotation={[0.3, 0, -0.15]}>
            <boxGeometry args={[0.06, 0.13, 0.03]} />
            <Clay c={p.scarf} />
          </mesh>
          {/* head */}
          <mesh position={[0, 0.46, 0]}>
            <sphereGeometry args={[0.17, 40, 32]} />
            <meshPhysicalMaterial color={p.agent} roughness={0.3} clearcoat={0.8} />
          </mesh>
          <RoundedBox args={[0.22, 0.12, 0.1]} radius={0.05} smoothness={4} position={[0, 0.47, 0.12]}>
            <meshPhysicalMaterial color="#17242E" roughness={0.15} clearcoat={1} />
          </RoundedBox>
          <group ref={eyes} position={[0, 0.47, 0.172]}>
            {[-0.045, 0.045].map((x) => (
              <mesh key={x} position={[x, 0, 0]} scale={[1, 1.3, 0.5]}>
                <sphereGeometry args={[0.02, 16, 16]} />
                <meshStandardMaterial color="#CFF3FF" emissive="#A7E4FF" emissiveIntensity={1.6} />
              </mesh>
            ))}
          </group>
          {/* antenna + lamp */}
          <mesh position={[0, 0.66, 0]}>
            <cylinderGeometry args={[0.01, 0.012, 0.1, 8]} />
            <meshStandardMaterial color="#17242E" />
          </mesh>
          <mesh position={[0, 0.73, 0]}>
            <sphereGeometry args={[0.04, 20, 20]} />
            <meshStandardMaterial ref={lampMat} color={p.lamp} emissive={p.lamp} emissiveIntensity={2} />
          </mesh>
          <mesh ref={halo} position={[0, 0.73, 0]}>
            <sphereGeometry args={[0.065, 20, 20]} />
            <meshBasicMaterial color={p.lamp} transparent opacity={0.22} depthWrite={false} />
          </mesh>
        </group>

        {/* snow */}
        <group ref={snowGroup}>
          {flakes.slice(0, p.flakes).map((f, i) => (
            <mesh key={i} ref={(el) => void (flakeRefs.current[i] = el)} position={[Math.cos(f.a) * f.r, 0.2, Math.sin(f.a) * f.r]}>
              <sphereGeometry args={[f.s, 10, 10]} />
              <meshStandardMaterial color={p.snow} emissive={p.snow} emissiveIntensity={0.35} roughness={0.6} />
            </mesh>
          ))}
        </group>

        {/* ── Glass ── */}
        {/* Clear shell without refraction, so the tiny world stays where it stands. */}
        <mesh position={[0, 0, 0]} renderOrder={2}>
          <sphereGeometry args={[R, 72, 56]} />
          <meshPhysicalMaterial color="#DDEBF2" roughness={0.03} metalness={0} clearcoat={1} clearcoatRoughness={0.02} transparent opacity={0.16} depthWrite={false} envMapIntensity={1.6} />
        </mesh>
      </group>
    </IconMotion>
  );
}
