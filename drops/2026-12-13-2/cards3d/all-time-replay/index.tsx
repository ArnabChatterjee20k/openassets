import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'All-Time Replay',
  description: 'Project card for Backspin All-Time Replay (every year before this one): a glossy white cassette whose reels glow and rewind.',
  tags: ['card', 'history', 'cassette', 'rewind', 'project'],
};

export const schema = beamSchema({ name: 'All-Time Replay' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'class-of-2019': { name: 'Class of 2019' },
  mixtapes: { name: 'Mixtapes' },
  sage: { lightMode: 'custom', light: '#7FB08D' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

function Reel({ x, light, glowRef, spinRef }: { x: number; light: string; glowRef: (m: THREE.MeshStandardMaterial | null) => void; spinRef: (g: THREE.Group | null) => void }) {
  return (
    <group position={[x, 0.08, 0.1]}>
      <mesh>
        <torusGeometry args={[0.15, 0.03, 16, 48]} />
        <meshStandardMaterial ref={glowRef} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
      </mesh>
      <group ref={spinRef}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 3) * Math.PI * 2]} position={[0, 0, 0]}>
            <boxGeometry args={[0.035, 0.2, 0.03]} />
            <meshStandardMaterial color="#E9E6E2" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function AllTimeReplay(p: P) {
  const light = beamLight(p).color;
  const glows = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const spins = useRef<(THREE.Group | null)[]>([]);

  // Idle: both reels rewind (counter-clockwise, two turns a loop), glow breathes;
  // hover spins them faster; click flashes the reels.
  useLoop((m) => {
    const turns = cycle(m.t, 2) * Math.PI * 2 + m.hover * cycle(m.t, 4) * Math.PI * 2;
    spins.current.forEach((s) => s && (s.rotation.z = turns));
    glows.current.forEach((g) => g && (g.emissiveIntensity = 1.2 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + m.hover * 0.8 + Math.abs(pressBounce(m.pressAge)) * 2.5));
  });

  return (
    <IconMotion seed={88}>
      <group rotation={[0.2, -0.45, 0.08]} position={[0, -0.05, 0]} scale={1.4}>
        <RoundedBox args={[1.7, 1.08, 0.2]} radius={0.08} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* tape window */}
        <RoundedBox args={[0.92, 0.36, 0.04]} radius={0.12} smoothness={4} position={[0, 0.08, 0.09]}>
          <meshPhysicalMaterial color="#2A2420" roughness={0.15} clearcoat={1} />
        </RoundedBox>
        <Reel x={-0.3} light={light} glowRef={(m) => void (glows.current[0] = m)} spinRef={(g) => void (spins.current[0] = g)} />
        <Reel x={0.3} light={light} glowRef={(m) => void (glows.current[1] = m)} spinRef={(g) => void (spins.current[1] = g)} />
        {/* bottom bridge */}
        <mesh position={[0, -0.42, 0.12]}>
          <boxGeometry args={[0.9, 0.2, 0.06]} />
          <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
        </mesh>
        {[-0.3, 0, 0.3].map((x) => (
          <mesh key={x} position={[x, -0.42, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.02, 16]} />
            <meshStandardMaterial color="#9E9A96" />
          </mesh>
        ))}
        {/* screws */}
        {[
          [-0.75, 0.44],
          [0.75, 0.44],
          [-0.75, -0.44],
          [0.75, -0.44],
        ].map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.105]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.01, 16]} />
            <meshStandardMaterial color="#B7B3AF" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
