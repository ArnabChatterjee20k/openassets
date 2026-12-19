import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Secrets Vault',
  description: 'Project card for Punt Secrets: a glossy white padlock with a keyhole glowing in the seeded light; hover lifts the shackle, a click snaps it shut.',
  tags: ['card', 'padlock', 'secrets', 'security', 'env', 'project'],
};

export const schema = beamSchema({ name: 'Secrets Vault' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'env vars': { name: 'Env Vars' },
  'tls certs': { name: 'TLS Certs' },
  'riso yellow': { lightMode: 'custom', light: '#FFE800' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F3F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SecretsVault(p: P) {
  const light = beamLight(p).color;
  const shackle = useRef<THREE.Group>(null);
  const hole = useRef<THREE.MeshStandardMaterial>(null);

  useLoop((m) => {
    if (shackle.current) shackle.current.position.y = 0.36 + m.hover * 0.16 + Math.max(0, wave(m.t, 1, 0.75)) * 0.03 - Math.abs(pressBounce(m.pressAge)) * 0.04;
    if (hole.current) hole.current.emissiveIntensity = 1.4 + blink(m.t, 0.5, 0.06) * 1.8 + m.hover * 0.8 + Math.abs(pressBounce(m.pressAge)) * 2;
  });

  return (
    <IconMotion seed={66}>
      <group position={[0, -0.36, 0]} rotation={[0.08, -0.35, 0]} scale={1.15}>
        {/* shackle: a half torus with two legs into the body */}
        <group ref={shackle} position={[0, 0.36, 0]}>
          <mesh position={[0, 0.22, 0]}>
            <torusGeometry args={[0.34, 0.085, 24, 64, Math.PI]} />
            <meshStandardMaterial color="#E8EBF0" metalness={0.85} roughness={0.38} />
          </mesh>
          {[-0.34, 0.34].map((x) => (
            <mesh key={x} position={[x, 0.02, 0]}>
              <cylinderGeometry args={[0.085, 0.085, 0.4, 24]} />
              <meshStandardMaterial color="#E8EBF0" metalness={0.85} roughness={0.38} />
            </mesh>
          ))}
        </group>
        {/* body */}
        <RoundedBox args={[1.12, 0.92, 0.46]} radius={0.16} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* glowing keyhole: a round head and a tapering slot */}
        <mesh position={[0, 0.08, 0.235]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.02, 32]} />
          <meshStandardMaterial ref={hole} color={light} emissive={light} emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.1, 0.235]}>
          <boxGeometry args={[0.08, 0.26, 0.02]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
        {/* keyhole bezel */}
        <mesh position={[0, 0.0, 0.232]}>
          <torusGeometry args={[0.24, 0.02, 12, 48]} />
          <Shell finish={p.finish === 'chrome' ? 'glossy' : 'chrome'} />
        </mesh>
      </group>
    </IconMotion>
  );
}
