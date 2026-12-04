import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Royalties',
  description: 'Project card for Napkin Royalties: a glossy white coin stack with one standing coin that spins on a glowing rim, lit by beams seeded from the project name.',
  tags: ['card', 'coins', 'royalties', 'payouts', 'project'],
};

export const schema = beamSchema({ name: 'Royalties' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'license-market': { name: 'License Market' },
  payouts: { name: 'Payouts' },
  mint: { lightMode: 'custom', light: '#4FD1C5' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFF4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F7" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const STACK: [number, number][] = [
  [0, 0],
  [0.03, -0.02],
  [-0.02, 0.03],
  [0.04, 0.01],
];

export default function Royalties(p: P) {
  const light = beamLight(p).color;
  const spinner = useRef<THREE.Group>(null);
  const rim = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the standing coin turns twice per loop and the rim glow pulses; hover speeds it up; click flips it.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (spinner.current) {
      spinner.current.rotation.y = cycle(m.t, m.hover > 0.5 ? 2 : 1) * Math.PI * 2;
      spinner.current.position.y = 0.95 + wave(m.t, 2) * 0.03 + Math.max(0, -press) * 0.2;
    }
    if (rim.current) rim.current.emissiveIntensity = 1.4 + (wave(m.t, 2) * 0.5 + 0.5) * 1.0 + m.hover * 0.8 + Math.abs(press) * 2;
  });

  return (
    <IconMotion seed={53} float={0.04}>
      <group rotation={[0.3, -0.3, 0]} position={[0.05, -0.62, 0]} scale={1.12}>
        {STACK.map(([x, z], i) => (
          <group key={i} position={[x, i * 0.16, z]}>
            <mesh>
              <cylinderGeometry args={[0.62, 0.62, 0.14, 64]} />
              <Shell finish={p.finish} />
            </mesh>
            <mesh position={[0, 0.071, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.44, 0.48, 64]} />
              <meshStandardMaterial color="#C9C3D3" roughness={0.4} />
            </mesh>
          </group>
        ))}
        {/* the standing coin with a glowing rim */}
        <group ref={spinner} position={[0, 0.95, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.46, 0.46, 0.11, 64]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.46, 0.04, 20, 72]} />
            <meshStandardMaterial ref={rim} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} toneMapped={false} />
          </mesh>
          {/* embossed "N" mark: two posts and a diagonal, both faces */}
          {[0, Math.PI].map((ry) => (
            <group key={ry} rotation={[0, ry, 0]} position={[0, 0, ry ? -0.06 : 0.06]}>
              <mesh position={[-0.12, 0, 0]}>
                <boxGeometry args={[0.06, 0.34, 0.02]} />
                <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.7} />
              </mesh>
              <mesh position={[0.12, 0, 0]}>
                <boxGeometry args={[0.06, 0.34, 0.02]} />
                <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.7} />
              </mesh>
              <mesh rotation={[0, 0, 0.62]}>
                <boxGeometry args={[0.06, 0.4, 0.02]} />
                <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.7} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
