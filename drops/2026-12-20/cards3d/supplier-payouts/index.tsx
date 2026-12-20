import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Supplier Payouts',
  description: 'Project card for Tola Supplier Payouts: a glossy white coin stack whose top coin wears a glowing rim and spins, lit by beams seeded from the project name.',
  tags: ['card', 'payouts', 'coins', 'suppliers', 'project'],
};

export const schema = beamSchema({ name: 'Supplier Payouts' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
  coins: select(['3', '4', '5'], 'Coins in stack').default('4'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  payroll: { name: 'Payroll', coins: '5' },
  'bulk-transfers': { name: 'Bulk Transfers' },
  lilac: { lightMode: 'custom', light: '#8A7BFF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', coins: '3', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D9DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F2F0F3" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F4F6" roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
}

const R = 0.6;
const H = 0.17;

function Coin({ finish }: { finish: P['finish'] }) {
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[R, R, H, 64]} />
        <Shell finish={finish} />
      </mesh>
      {/* rolled edge */}
      <mesh position={[0, H / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[R - 0.06, 0.035, 12, 64]} />
        <Shell finish={finish} />
      </mesh>
    </group>
  );
}

export default function SupplierPayouts(p: P) {
  const light = beamLight(p).color;
  const n = Number(p.coins);
  const top = useRef<THREE.Group>(null);
  const rim = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the top coin turns once per loop and its rim breathes; hover spins it
  // faster and brighter; a click flips it up and back down.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const age = m.pressAge;
    const hop = Number.isFinite(age) ? Math.max(0, Math.sin(Math.min(1, age / 0.6) * Math.PI)) : 0;
    if (top.current) {
      top.current.rotation.y = (m.t / 4) * Math.PI * 2 * (1 + Math.round(m.hover));
      top.current.position.y = (n - 1) * H * 1.02 + 0.06 + hop * 0.45;
      top.current.rotation.x = 0.0 + hop * Math.PI;
    }
    if (rim.current) rim.current.emissiveIntensity = 0.55 + (wave(m.t, 2) * 0.5 + 0.5) * 0.4 + m.hover * 0.6 + Math.abs(press) * 1.2;
  });

  const base = (-((n - 1) * H) / 2 - 0.12) * 1.3;
  return (
    <IconMotion seed={57}>
      <group rotation={[0.38, -0.3, 0.08]} position={[0, base, 0]} scale={1.3}>
        {Array.from({ length: n - 1 }, (_, i) => (
          <group key={i} position={[Math.sin(i * 2.3) * 0.05, i * H * 1.02, Math.cos(i * 1.7) * 0.04]}>
            <Coin finish={p.finish} />
          </group>
        ))}
        <group ref={top} position={[0, (n - 1) * H * 1.02 + 0.06, 0]}>
          <Coin finish={p.finish} />
          {/* glowing rim + inner disc mark on the top coin */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[R + 0.015, 0.045, 12, 72]} />
            <meshStandardMaterial ref={rim} color={light} emissive={light} emissiveIntensity={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, H / 2 + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.2, 0.27, 48]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.6} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
