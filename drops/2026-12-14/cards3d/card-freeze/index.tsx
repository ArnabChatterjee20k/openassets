import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Card Freeze',
  description: 'Project card for Pinch Card Freeze: a glossy white padlock with a glowing keyhole ring whose shackle peeks open and snaps shut, lit by beams seeded from the project name.',
  tags: ['card', 'security', 'padlock', 'freeze', 'project'],
};

export const schema = beamSchema({ name: 'Card Freeze' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'fraud-shield': { name: 'Fraud Shield' },
  'two-step': { name: 'Two-Step Login' },
  sunflower: { lightMode: 'custom', light: '#FFC93C' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EF" metalness={0.75} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function CardFreeze(p: P) {
  const light = beamLight(p).color;
  const shackle = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the keyhole ring breathes; once per loop the shackle peeks open and
  // snaps shut with a flash. Hover lifts it a little; click rattles it.
  useLoop((m) => {
    const peek = blink(m.t, 0.7, 0.12);
    const snap = blink(m.t, 0.83, 0.04);
    if (shackle.current) {
      shackle.current.position.y = 0.42 + peek * 0.16 + m.hover * 0.06 + Math.abs(pressBounce(m.pressAge)) * 0.12;
      shackle.current.rotation.y = peek * 0.5;
    }
    if (ring.current) ring.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + snap * 2.5 + m.hover * 1;
  });

  return (
    <IconMotion seed={67}>
      <group rotation={[0.12, -0.45, 0]} position={[0, -0.42, 0]} scale={1.3}>
        <group ref={shackle} position={[0, 0.42, 0]}>
          <group position={[-0.26, 0, 0]}>
            <mesh position={[0.26, 0.28, 0]}>
              <torusGeometry args={[0.26, 0.085, 24, 48, Math.PI]} />
              <meshPhysicalMaterial color="#E9ECF2" metalness={0.55} roughness={0.25} clearcoat={1} />
            </mesh>
            {[0, 0.52].map((x) => (
              <mesh key={x} position={[x, 0.08, 0]}>
                <cylinderGeometry args={[0.085, 0.085, 0.4, 24]} />
                <meshPhysicalMaterial color="#E9ECF2" metalness={0.55} roughness={0.25} clearcoat={1} />
              </mesh>
            ))}
          </group>
        </group>
        <RoundedBox args={[1.05, 0.85, 0.42]} radius={0.14} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* glowing keyhole ring + keyhole */}
        <mesh position={[0, 0.02, 0.215]}>
          <torusGeometry args={[0.17, 0.03, 16, 48]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 0.06, 0.212]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.02, 24]} />
          <meshStandardMaterial color="#2A2A36" />
        </mesh>
        <mesh position={[0, -0.03, 0.212]}>
          <boxGeometry args={[0.045, 0.13, 0.02]} />
          <meshStandardMaterial color="#2A2A36" />
        </mesh>
      </group>
    </IconMotion>
  );
}
