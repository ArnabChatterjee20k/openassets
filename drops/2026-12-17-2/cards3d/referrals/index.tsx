import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Referrals',
  description: 'Project card for the Dovecote referral program: a glossy white gift box tied with a glowing ribbon whose lid peeks open, lit by beams seeded from the project name.',
  tags: ['card', 'referrals', 'rewards', 'gift', 'project'],
};

export const schema = beamSchema({ name: 'Referrals' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'reader-rewards': { name: 'Reader Rewards' },
  boosts: { name: 'Boosts' },
  gold: { lightMode: 'custom', light: '#FFD27F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F1" roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Referrals(p: P) {
  const light = beamLight(p).color;
  const ribbon = useRef<THREE.MeshStandardMaterial>(null);
  const lid = useRef<THREE.Group>(null);
  const bow = useRef<THREE.Group>(null);

  // Idle: the lid peeks open twice a loop and the ribbon breathes; hover lifts the lid higher;
  // click pops the lid with a little spin of the bow.
  useLoop((m) => {
    const b = pressBounce(m.pressAge);
    const peek = Math.max(0, wave(m.t, 2, 0.75)) ** 3;
    if (lid.current) {
      lid.current.position.y = 0.42 + peek * 0.12 + m.hover * 0.14 + Math.abs(b) * 0.3;
      lid.current.rotation.z = peek * 0.06 + b * 0.15;
    }
    if (bow.current) bow.current.rotation.y = wave(m.t, 1) * 0.15 + b * 1.2;
    if (ribbon.current) ribbon.current.emissiveIntensity = 1.1 + peek * 1.2 + (wave(m.t, 1) * 0.5 + 0.5) * 0.4 + m.hover * 0.8 + Math.abs(b) * 2;
  });

  const ribbonMat = <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} toneMapped={false} />;

  return (
    <IconMotion seed={88}>
      <group position={[0, -0.3, 0]} rotation={[0.32, -0.6, 0]} scale={1.2}>
        {/* box */}
        <RoundedBox args={[1, 0.78, 1]} radius={0.07} smoothness={4}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* ribbon bands on the box (the glowing accent) */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.16, 0.79, 1.02]} />
          <meshStandardMaterial ref={ribbon} color={light} emissive={light} emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
        <mesh>
          <boxGeometry args={[1.02, 0.79, 0.16]} />
          {ribbonMat}
        </mesh>
        {/* lid + bow */}
        <group ref={lid} position={[0, 0.42, 0]}>
          <RoundedBox args={[1.12, 0.22, 1.12]} radius={0.06} smoothness={4}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <mesh>
            <boxGeometry args={[0.17, 0.23, 1.14]} />
            {ribbonMat}
          </mesh>
          <mesh>
            <boxGeometry args={[1.14, 0.23, 0.17]} />
            {ribbonMat}
          </mesh>
          <group ref={bow} position={[0, 0.17, 0]}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.17, 0.06, 0]} rotation={[Math.PI / 2, s * 0.5, 0]} scale={[1, 1.4, 1]}>
                <torusGeometry args={[0.12, 0.045, 16, 32]} />
                {ribbonMat}
              </mesh>
            ))}
            <mesh>
              <sphereGeometry args={[0.07, 20, 20]} />
              {ribbonMat}
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
