import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Brasa Rewards',
  description: 'Project card for Brasa Rewards: a glossy gift box tied with a glowing ribbon whose lid hops with anticipation.',
  tags: ['card', 'rewards', 'gift', 'loyalty', 'project'],
};

export const schema = beamSchema({ name: 'Brasa Rewards', light: '#FF2E63' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'brasa-pass': { name: 'Brasa Pass' },
  'referral-credits': { name: 'Referral Credits' },
  chili: { lightMode: 'custom', light: '#FF2E63', background: '#120604' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F3EFEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3EF" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function BrasaRewards(p: P) {
  const light = beamLight(p).color;
  const lid = useRef<THREE.Group>(null);
  const bow = useRef<THREE.Group>(null);
  const ribbon = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  useLoop((m) => {
    const hop = pressBounce(m.pressAge);
    // Two little anticipatory hops per loop; hover lifts the lid.
    const h = Math.max(0, wave(m.t, 2)) ** 3 * 0.12 + m.hover * 0.18 + Math.abs(hop) * 0.35;
    if (lid.current) {
      lid.current.position.y = 0.42 + h;
      lid.current.rotation.z = wave(m.t, 2, 0.1) * 0.04 * (1 + m.hover);
    }
    if (bow.current) bow.current.rotation.y = wave(m.t, 1) * 0.25 + hop * 0.8;
    ribbon.current.forEach((r) => {
      if (r) r.emissiveIntensity = 0.45 + (wave(m.t, 2) * 0.5 + 0.5) * 0.45 + m.hover * 0.6 + Math.abs(pressBounce(m.pressAge)) * 1.5;
    });
  });

  const Ribbon = ({ i, args, pos }: { i: number; args: [number, number, number]; pos: [number, number, number] }) => (
    <mesh position={pos}>
      <boxGeometry args={args} />
      <meshStandardMaterial ref={(el) => void (ribbon.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
    </mesh>
  );

  return (
    <IconMotion seed={66} float={0.04}>
      <group position={[0, -0.6, 0]} rotation={[0.3, -0.6, 0]} scale={1.15}>
        {/* box */}
        <RoundedBox args={[1.2, 0.85, 1.2]} radius={0.08} smoothness={4} position={[0, 0, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <Ribbon i={0} args={[0.2, 0.86, 1.22]} pos={[0, 0, 0]} />
        <Ribbon i={1} args={[1.22, 0.86, 0.2]} pos={[0, 0, 0]} />
        {/* lid + bow */}
        <group ref={lid} position={[0, 0.42, 0]}>
          <RoundedBox args={[1.34, 0.26, 1.34]} radius={0.08} smoothness={4} position={[0, 0.13, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <Ribbon i={2} args={[0.22, 0.27, 1.36]} pos={[0, 0.13, 0]} />
          <Ribbon i={3} args={[1.36, 0.27, 0.22]} pos={[0, 0.13, 0]} />
          <group ref={bow} position={[0, 0.3, 0]}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.26, 0.14, 0]} rotation={[0, 0, s * 0.45]} scale={[1, 0.75, 0.7]}>
                <torusGeometry args={[0.23, 0.075, 16, 32]} />
                <meshStandardMaterial ref={(el) => void (ribbon.current[s > 0 ? 4 : 5] = el)} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
              </mesh>
            ))}
            <mesh position={[0, 0.05, 0]}>
              <sphereGeometry args={[0.09, 24, 24]} />
              <meshStandardMaterial ref={(el) => void (ribbon.current[6] = el)} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
