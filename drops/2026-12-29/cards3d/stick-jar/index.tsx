import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Stick Jar',
  description: 'Project card for streaks: a glass jar filling up with the sticks of finished days, today’s one glowing. The light is seeded by the project name.',
  tags: ['card', 'streak', 'habit', 'jar', 'feature'],
};

export const schema = beamSchema({ name: 'The Stick Jar' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
  sticks: num(3, 9, 1, 'Sticks kept').default(7),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'thirty-day-streak': { name: 'Thirty Day Streak', sticks: 9 },
  'reading-habit': { name: 'Reading Habit', sticks: 5 },
  blackcurrant: { lightMode: 'custom', light: '#A855F7' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome', sticks: 8 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E9EF" metalness={0.72} roughness={0.26} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

// Lean (x), depth (z) and height of each stick. The first one glows: it is today's.
const STICKS: [number, number, number][] = [
  [0.05, 0.16, 0.3], [-0.24, -0.02, 0.1], [0.27, -0.04, 0.12], [-0.1, -0.2, 0.2], [0.17, -0.22, 0.04], [-0.33, 0.12, -0.04], [0.36, 0.14, -0.06], [-0.14, 0.2, -0.02], [0.02, -0.3, 0.26],
];

export default function StickJar(p: P) {
  const light = beamLight(p).color;
  const glass = useMemo(() => {
    const v = (x: number, y: number) => new THREE.Vector2(x, y);
    return new THREE.LatheGeometry([v(0, -0.98), v(0.46, -0.98), v(0.56, -0.94), v(0.6, -0.84), v(0.6, -0.1), v(0.58, 0.02), v(0.5, 0.1), v(0.48, 0.16)], 96);
  }, []);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: today's stick bobs up out of the jar while the others settle. Hover lifts it
  // further; a click rattles the lot.
  useLoop((m) => {
    const rattle = pressBounce(m.pressAge);
    refs.current.forEach((g, i) => {
      if (!g) return;
      const [lean, , h] = STICKS[i];
      const lift = i === 0 ? (0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 2)) * 0.2 + m.hover * 0.12 : wave(m.t, 1, i * 0.17) * 0.012;
      g.position.y = -0.22 + h + lift + Math.abs(rattle) * 0.12 * ((i % 3) + 1) * 0.5;
      g.rotation.z = -lean * 0.62 + wave(m.t, 1, i * 0.13) * 0.02 + rattle * (i % 2 ? 0.14 : -0.14);
    });
    if (glow.current) glow.current.emissiveIntensity = 0.95 + wave(m.t, 2) * 0.15 + m.hover * 0.4 + Math.abs(rattle) * 1.5;
  });

  return (
    <IconMotion seed={83}>
      <group position={[0, -0.06, 0]} scale={1.2}>
        {STICKS.slice(0, p.sticks).map(([lean, dz, h], i) => (
          <group key={i} ref={(el) => void (refs.current[i] = el)} position={[lean * 0.8, -0.22 + h, dz]} rotation={[0, i * 0.5 - 0.4, -lean * 0.62]}>
            <mesh scale={[1, 1, 0.42]}>
              <capsuleGeometry args={[0.095, 1.12, 12, 28]} />
              {i === 0 ? <meshStandardMaterial ref={glow} color="#101014" emissive={light} emissiveIntensity={0.95} roughness={0.9} /> : <Shell finish={p.finish} />}
            </mesh>
          </group>
        ))}
        <mesh geometry={glass} renderOrder={2}>
          <meshPhysicalMaterial color="#EAF0F8" transparent opacity={0.3} roughness={0.04} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} envMapIntensity={1.8} />
        </mesh>
        {/* Rolled lip and a heavy base: the parts of a clear jar you actually see. */}
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.49, 0.05, 24, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.95, 0]}>
          <cylinderGeometry args={[0.56, 0.52, 0.08, 72]} />
          <Shell finish={p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
