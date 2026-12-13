import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Listening Time',
  description: 'Project card for Backspin Listening Time (minutes listened per year): a glossy white stopwatch with a glowing dial ring and a sweeping hand.',
  tags: ['card', 'minutes', 'stopwatch', 'stats', 'project'],
};

export const schema = beamSchema({ name: 'Listening Time' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  streaks: { name: 'Streaks' },
  'daily-mix': { name: 'Daily Mix' },
  saffron: { lightMode: 'custom', light: '#F2A541' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ListeningTime(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const hand = useRef<THREE.Group>(null);
  const crown = useRef<THREE.Group>(null);

  // Idle: the hand sweeps one full turn per loop, the ring breathes; hover
  // brightens; a click presses the crown.
  useLoop((m) => {
    if (hand.current) hand.current.rotation.z = -cycle(m.t, 1) * Math.PI * 2;
    if (ring.current) ring.current.emissiveIntensity = 1.2 + (wave(m.t, 2) * 0.5 + 0.5) * 0.7 + m.hover * 0.9;
    if (crown.current) crown.current.position.y = 0.72 - Math.max(0, pressBounce(m.pressAge)) * 0.08;
  });

  return (
    <IconMotion seed={57}>
      <group rotation={[0.15, -0.4, 0.12]} position={[0, -0.05, 0]} scale={1.35}>
        {/* case */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 0.26, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.62, 0.07, 24, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* glowing dial ring */}
        <mesh position={[0, 0, 0.135]}>
          <torusGeometry args={[0.5, 0.025, 16, 96]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
        </mesh>
        {/* hour ticks */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.135]} rotation={[0, 0, -a]}>
              <boxGeometry args={[0.022, i % 3 === 0 ? 0.09 : 0.05, 0.01]} />
              <meshStandardMaterial color="#8E8A86" />
            </mesh>
          );
        })}
        {/* hand */}
        <group ref={hand} position={[0, 0, 0.15]}>
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[0.03, 0.38, 0.015]} />
            <meshStandardMaterial color="#2A2522" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.03, 24]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
          </mesh>
        </group>
        {/* crown + bow */}
        <mesh position={[0, 0.66, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.12, 24]} />
          <Shell finish={p.finish} />
        </mesh>
        <group ref={crown} position={[0, 0.72, 0]}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.1, 32]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        <mesh position={[0.42, 0.5, 0]} rotation={[0, 0, -0.75]}>
          <cylinderGeometry args={[0.06, 0.06, 0.12, 24]} />
          <Shell finish={p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
