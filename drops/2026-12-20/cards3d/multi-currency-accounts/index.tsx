import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Multi-currency Accounts',
  description: 'Project card for Tola Multi-currency Accounts (NGN, KES, GHS, USD): a glossy white globe with a glowing equator ring and an orbiting coin, lit by beams seeded from the project name.',
  tags: ['card', 'fx', 'currency', 'globe', 'project'],
};

export const schema = beamSchema({ name: 'Multi-currency Accounts' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'fx-swaps': { name: 'FX Swaps' },
  'cross-border': { name: 'Cross-border Pay' },
  mint: { lightMode: 'custom', light: '#4FD1C5' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D9DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F2F0F3" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F4F6" roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function MultiCurrencyAccounts(p: P) {
  const light = beamLight(p).color;
  const globe = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const orbit = useRef<THREE.Group>(null);

  // Idle: the globe turns, the equator ring breathes, a coin orbits once per loop.
  // Hover speeds the orbit; click makes the ring flare.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (globe.current) globe.current.rotation.y = cycle(m.t, 1) * Math.PI * 2;
    if (ring.current) ring.current.emissiveIntensity = 0.55 + (wave(m.t, 2) * 0.5 + 0.5) * 0.4 + m.hover * 0.6 + Math.abs(press) * 1.8;
    if (orbit.current) orbit.current.rotation.y = cycle(m.t, 1 + Math.round(m.hover), 0.1) * Math.PI * 2;
  });

  return (
    <IconMotion seed={88}>
      <group position={[0, -0.08, 0]} rotation={[0.28, 0, -0.32]} scale={1.12}>
        <group ref={globe}>
          <mesh>
            <sphereGeometry args={[0.78, 64, 48]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* raised meridians and latitude bands give the white globe readable form */}
          {[0, Math.PI / 3, (2 * Math.PI) / 3].map((a) => (
            <mesh key={a} rotation={[0, a, 0]}>
              <torusGeometry args={[0.785, 0.018, 10, 96]} />
              <Shell finish={p.finish} />
            </mesh>
          ))}
          {[0.42, -0.42].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[Math.sqrt(0.785 ** 2 - y * y), 0.018, 10, 96]} />
              <Shell finish={p.finish} />
            </mesh>
          ))}
        </group>
        {/* the glowing equator */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.81, 0.05, 14, 120]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={0.7} roughness={0.3} />
        </mesh>
        {/* orbiting coin on a tilted path */}
        <group rotation={[0.35, 0, 0.2]}>
          <group ref={orbit}>
            <mesh position={[1.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.2, 0.2, 0.06, 40]} />
              <Shell finish={p.finish} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
