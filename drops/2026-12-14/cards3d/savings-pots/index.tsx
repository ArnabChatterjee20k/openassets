import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Savings Pots',
  description: 'Project card for Pinch Savings Pots: a glossy white piggy bank with a glowing coin slot and a coin that drops in on a loop, lit by beams seeded from the project name.',
  tags: ['card', 'savings', 'piggy bank', 'round-ups', 'project'],
};

export const schema = beamSchema({ name: 'Savings Pots' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'round-ups': { name: 'Round-ups' },
  'rainy-day': { name: 'Rainy Day Fund' },
  teal: { lightMode: 'custom', light: '#00B3A4' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EF" metalness={0.75} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SavingsPots(p: P) {
  const light = beamLight(p).color;
  const coin = useRef<THREE.Group>(null);
  const slot = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: a coin drops into the slot once per loop and the slot flares as it lands,
  // then a fresh coin grows back above it. Hover brightens the slot; click makes it hop.
  useLoop((m) => {
    const u = cycle(m.t, 1);
    const fall = Math.min(1, Math.max(0, (u - 0.5) / 0.18));
    const regrow = Math.min(1, Math.max(0, (u - 0.75) / 0.25));
    if (coin.current) {
      const inSlot = fall >= 1;
      coin.current.position.y = (inSlot ? 1.12 : 1.12 - fall * fall * 0.42) + Math.abs(pressBounce(m.pressAge)) * 0.3;
      coin.current.scale.setScalar(inSlot ? Math.max(0.001, regrow) : 1);
      coin.current.rotation.y = wave(m.t, 1) * 0.35;
    }
    if (slot.current) {
      const flare = fall >= 1 ? Math.max(0, 1 - regrow * 3) : 0;
      slot.current.emissiveIntensity = 1.4 + flare * 2.5 + m.hover * 1.2;
    }
  });

  return (
    <IconMotion seed={53}>
      <group rotation={[0.18, -0.62, 0]} position={[0, -0.32, 0]} scale={0.92}>
        {/* body: one ellipsoid, no seams */}
        <mesh scale={[1.22, 1, 1]}>
          <sphereGeometry args={[0.72, 64, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* snout */}
        <mesh position={[0.86, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.25, 0.22, 40]} />
          <Shell finish={p.finish} />
        </mesh>
        {[0.08, -0.08].map((z) => (
          <mesh key={z} position={[0.975, -0.02, z]}>
            <sphereGeometry args={[0.04, 16, 16]} />
            <meshStandardMaterial color="#3A3A48" />
          </mesh>
        ))}
        {/* ears */}
        {[0.28, -0.28].map((z) => (
          <mesh key={z} position={[0.42, 0.62, z]} rotation={[z > 0 ? 0.35 : -0.35, 0, -0.35]}>
            <coneGeometry args={[0.16, 0.3, 32]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* eyes */}
        {[0.24, -0.24].map((z) => (
          <mesh key={z} position={[0.68, 0.24, z]}>
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshStandardMaterial color="#23232E" roughness={0.15} />
          </mesh>
        ))}
        {/* legs */}
        {[[-0.42, 0.3], [-0.42, -0.3], [0.38, 0.3], [0.38, -0.3]].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, -0.66, z]}>
            <cylinderGeometry args={[0.15, 0.14, 0.28, 32]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* curly tail */}
        <mesh position={[-0.9, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.08, 0.03, 12, 32, Math.PI * 1.6]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* glowing coin slot */}
        <RoundedBox args={[0.5, 0.08, 0.12]} radius={0.035} smoothness={3} position={[-0.05, 0.71, 0]}>
          <meshStandardMaterial ref={slot} color={light} emissive={light} emissiveIntensity={1.6} />
        </RoundedBox>
        <group ref={coin} position={[-0.05, 1.12, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.06, 48]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.15, 0.022, 12, 40]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
