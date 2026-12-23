import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Referral Bonus',
  description: 'Card for Pomelo’s €2,000 referral program: a glossy white gift box tied with a glowing ribbon whose lid peeks open, lit by beams seeded from the program name.',
  tags: ['card', 'referral', 'gift', 'bonus', 'hiring'],
};

export const schema = beamSchema({ name: 'Refer a Friend' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  perks: { name: 'Perks & Benefits' },
  signing: { name: 'Signing Bonus' },
  referrals: { name: 'Referrals' },
  leaf: { lightMode: 'custom', light: '#2BB24C' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ReferralBonus(p: P) {
  const light = beamLight(p).color;
  const lid = useRef<THREE.Group>(null);
  // One shared ribbon material so every band and the bow pulse together.
  const ribbon = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.3 }), []);
  ribbon.color.set(light);
  ribbon.emissive.set(light);

  // Idle: the lid peeks open twice a loop, the ribbon breathes; hover lifts it more; click pops it.
  useLoop((m) => {
    const peek = blink(m.t, 0.35, 0.06) + blink(m.t, 0.85, 0.06) * 0.6;
    const pop = Math.abs(pressBounce(m.pressAge));
    if (lid.current) {
      lid.current.position.y = 0.42 + peek * 0.1 + m.hover * 0.08 + pop * 0.3;
      lid.current.rotation.z = peek * 0.06 + pop * 0.15;
    }
    ribbon.emissiveIntensity = 0.45 + (wave(m.t, 1) * 0.5 + 0.5) * 0.45 + m.hover * 0.5 + pop * 1.2;
  });

  return (
    <IconMotion seed={66}>
      <group rotation={[0.32, -0.55, 0]} position={[0, -0.3, 0]} scale={1.4}>
        {/* box */}
        <RoundedBox args={[1, 0.78, 1]} radius={0.07} smoothness={5} position={[0, 0, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* ribbon bands on the box */}
        <mesh material={ribbon}>
          <boxGeometry args={[0.16, 0.8, 1.02]} />
        </mesh>
        <mesh material={ribbon}>
          <boxGeometry args={[1.02, 0.8, 0.16]} />
        </mesh>
        {/* lid + bow */}
        <group ref={lid} position={[0, 0.42, 0]}>
          <RoundedBox args={[1.12, 0.24, 1.12]} radius={0.06} smoothness={5}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <mesh material={ribbon}>
            <boxGeometry args={[0.17, 0.26, 1.14]} />
          </mesh>
          <mesh material={ribbon}>
            <boxGeometry args={[1.14, 0.26, 0.17]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} material={ribbon} position={[s * 0.17, 0.26, 0]} rotation={[0, 0, s * 0.6]} scale={[1, 0.75, 0.6]}>
              <torusGeometry args={[0.16, 0.055, 16, 40]} />
            </mesh>
          ))}
          <mesh material={ribbon} position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.08, 24, 24]} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
