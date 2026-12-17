import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Paid Tiers',
  description: 'Project card for Dovecote paid subscriptions: a glossy white piggy bank with a glowing coin slot and a coin dropping in, lit by beams seeded from the project name.',
  tags: ['card', 'paid', 'subscriptions', 'piggy bank', 'project'],
};

export const schema = beamSchema({ name: 'Paid Tiers' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'founding-members': { name: 'Founding Members' },
  payouts: { name: 'Payouts' },
  rose: { lightMode: 'custom', light: '#E5487A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F1" roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function PaidTiers(p: P) {
  const light = beamLight(p).color;
  const slot = useRef<THREE.MeshStandardMaterial>(null);
  const coin = useRef<THREE.Group>(null);

  // Idle: a coin drops into the glowing slot each loop, and the slot flares as it lands.
  // Hover speeds the coins up; click makes the pig hop and the slot flash.
  useLoop((m) => {
    const fast = m.hover > 0.5 ? 2 : 1;
    const u = cycle(m.t, fast, 0.5);
    if (coin.current) {
      const fall = Math.min(1, u / 0.55);
      coin.current.position.y = 1.05 - fall * fall * 0.6;
      coin.current.rotation.x = (1 - fall) * Math.PI * 2; // flips as it falls, lands edge-on
      coin.current.scale.setScalar(u < 0.55 ? 1 : Math.max(0.001, 1 - (u - 0.55) * 6));
    }
    const landed = u > 0.5 && u < 0.75 ? Math.sin(((u - 0.5) / 0.25) * Math.PI) : 0;
    if (slot.current) slot.current.emissiveIntensity = 1.3 + landed * 2 + (wave(m.t, 1) * 0.5 + 0.5) * 0.4 + Math.abs(pressBounce(m.pressAge)) * 3;
  });

  return (
    <IconMotion seed={61}>
      <group position={[0, -0.12, 0]} rotation={[0.18, -0.55, 0]} scale={1.15}>
        {/* one smooth ellipsoid body */}
        <mesh scale={[1.25, 1, 0.95]}>
          <sphereGeometry args={[0.62, 64, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* snout */}
        <mesh position={[0.76, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.23, 0.16, 40]} />
          <Shell finish={p.finish} />
        </mesh>
        {[-0.07, 0.07].map((z) => (
          <mesh key={z} position={[0.845, -0.02, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, 0.02, 16]} />
            <meshStandardMaterial color="#9EA3AD" />
          </mesh>
        ))}
        {/* ears */}
        {[-0.24, 0.24].map((z) => (
          <mesh key={z} position={[0.42, 0.52, z]} rotation={[z * 1.2, 0, -0.45]}>
            <coneGeometry args={[0.14, 0.26, 24]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* legs */}
        {[
          [-0.36, -0.26],
          [-0.36, 0.26],
          [0.36, -0.26],
          [0.36, 0.26],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, -0.6, z]}>
            <cylinderGeometry args={[0.12, 0.13, 0.24, 24]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* curly tail */}
        <mesh position={[-0.78, 0.12, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.07, 0.022, 10, 24, Math.PI * 1.6]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* eyes */}
        {[-0.2, 0.2].map((z) => (
          <mesh key={z} position={[0.64, 0.2, z]}>
            <sphereGeometry args={[0.04, 16, 16]} />
            <meshStandardMaterial color="#2A2230" roughness={0.3} />
          </mesh>
        ))}
        {/* glowing coin slot on the back */}
        <mesh position={[-0.05, 0.615, 0]}>
          <boxGeometry args={[0.08, 0.03, 0.4]} />
          <meshStandardMaterial ref={slot} color={light} emissive={light} emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
        {/* the coin */}
        <group ref={coin} position={[-0.05, 1.05, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.16, 0.04, 32]} />
            <meshPhysicalMaterial color="#EDE6DC" metalness={0.35} roughness={0.25} clearcoat={1} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
