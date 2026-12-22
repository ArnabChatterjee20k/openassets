import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Time Off',
  description: 'Project card for Overlap Time Off: a glossy white suitcase with a glowing handle and luggage tag, lit by beams seeded from the project name.',
  tags: ['card', 'time off', 'vacation', 'suitcase', 'project'],
};

export const schema = beamSchema({ name: 'Time Off' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'pto-requests': { name: 'PTO Requests' },
  'out-of-office': { name: 'Out of Office' },
  riso: { lightMode: 'custom', light: '#FF48B0' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E9EE" metalness={1} roughness={0.34} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3EF" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function TimeOff(p: P) {
  const light = beamLight(p).color;
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const tag = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);

  // Idle: the handle glow breathes, the tag swings; hover brightens; click makes the case hop.
  useLoop((m) => {
    if (glow.current) glow.current.emissiveIntensity = 1.3 + (wave(m.t, 1) * 0.5 + 0.5) * 0.9 + m.hover * 0.8 + blink(m.t, 0.3, 0.04) * 1.2;
    if (tag.current) tag.current.rotation.z = 0.25 + wave(m.t, 2, 0.1) * 0.18 + pressBounce(m.pressAge) * 0.8;
    if (lid.current) lid.current.position.y = Math.max(0, pressBounce(m.pressAge)) * 0.06;
  });

  return (
    <IconMotion seed={41}>
      <group rotation={[0.18, -0.5, 0.04]} position={[0, -0.2, 0]} scale={1.15}>
        {/* Case body */}
        <RoundedBox args={[1.7, 1.15, 0.62]} radius={0.16} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* Vertical ribs */}
        {[-0.45, 0, 0.45].map((x) => (
          <RoundedBox key={x} args={[0.08, 1.1, 0.66]} radius={0.04} smoothness={3} position={[x, 0, 0]}>
            <meshPhysicalMaterial color="#E4E1DA" roughness={0.3} clearcoat={0.6} />
          </RoundedBox>
        ))}
        {/* Seam with latches */}
        <mesh position={[0, 0.3, 0.32]}>
          <boxGeometry args={[1.5, 0.03, 0.02]} />
          <meshStandardMaterial color="#B9B6AF" />
        </mesh>
        {/* Handle: the glowing accent */}
        <group ref={lid}>
          <mesh position={[0, 0.72, 0]}>
            <torusGeometry args={[0.24, 0.055, 20, 48, Math.PI]} />
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
          {[-0.24, 0.24].map((x) => (
            <RoundedBox key={x} args={[0.14, 0.1, 0.16]} radius={0.04} smoothness={3} position={[x, 0.6, 0]}>
              <Shell finish={p.finish} />
            </RoundedBox>
          ))}
        </group>
        {/* Wheels */}
        {[-0.6, 0.6].map((x) => (
          <mesh key={x} position={[x, -0.64, 0.12]} rotation={[0, Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.08, 24]} />
            <meshStandardMaterial color="#3A3A40" roughness={0.6} />
          </mesh>
        ))}
        {/* Luggage tag */}
        <group ref={tag} position={[0.26, 0.62, 0.36]}>
          <mesh position={[0.05, -0.12, 0]} rotation={[0, 0, 0.3]}>
            <cylinderGeometry args={[0.012, 0.012, 0.26, 8]} />
            <meshStandardMaterial color="#9A9893" />
          </mesh>
          <RoundedBox args={[0.24, 0.34, 0.04]} radius={0.04} smoothness={3} position={[0.12, -0.38, 0.06]}>
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
          </RoundedBox>
          <mesh position={[0.12, -0.3, 0.085]}>
            <planeGeometry args={[0.14, 0.04]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.9} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
