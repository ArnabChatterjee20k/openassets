import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Native Builds',
  description: 'Project card for Punt Native Builds: a glossy white CPU chip whose die glows in the seeded light while a pulse runs round its pins.',
  tags: ['card', 'cpu', 'build', 'native', 'binary', 'project'],
};

export const schema = beamSchema({ name: 'Native Builds' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'rust target': { name: 'Rust Target' },
  'cross compile': { name: 'Cross Compile' },
  'riso pink': { lightMode: 'custom', light: '#FF48B0' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F3F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const PINS = 4;
// Package sides as outward [x, z] directions, in pin-chase order.
const SIDES: [number, number][] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

export default function NativeBuilds(p: P) {
  const light = beamLight(p).color;
  const die = useRef<THREE.MeshStandardMaterial>(null);
  const chip = useRef<THREE.Group>(null);
  const pins = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  useLoop((m) => {
    if (die.current) die.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.9 + m.hover * 0.9;
    // A pulse runs round the 24 pins, twice per loop.
    const head = cycle(m.t, 2) * PINS * 4;
    pins.current.forEach((mat, i) => {
      if (!mat) return;
      const d = (head - i + PINS * 4) % (PINS * 4);
      mat.emissiveIntensity = 0.35 + (d < 3 ? (1 - d / 3) * (1.6 + m.hover) : 0);
    });
    if (chip.current) chip.current.rotation.z = pressBounce(m.pressAge) * 0.9;
  });

  return (
    <IconMotion seed={41}>
      <group position={[0, -0.05, 0]} rotation={[0.42, -0.32, 0.12]} scale={1.0}>
        <group ref={chip} rotation={[Math.PI / 2, 0, 0]}>
          {/* package */}
          <RoundedBox args={[1.3, 0.2, 1.3]} radius={0.07} smoothness={5}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* glowing die */}
          <RoundedBox args={[0.6, 0.06, 0.6]} radius={0.03} smoothness={3} position={[0, 0.12, 0]}>
            <meshStandardMaterial ref={die} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.25} toneMapped={false} />
          </RoundedBox>
          {/* lid ring around the die */}
          <RoundedBox args={[0.82, 0.04, 0.82]} radius={0.02} smoothness={3} position={[0, 0.1, 0]}>
            <Shell finish={p.finish === 'chrome' ? 'glossy' : 'chrome'} />
          </RoundedBox>
          {/* pins */}
          {SIDES.flatMap(([sx, sz], s) =>
            Array.from({ length: PINS }, (_, i) => {
              const along = -0.4 + (i * 0.8) / (PINS - 1);
              const pos: [number, number, number] = sx !== 0 ? [sx * 0.8, -0.02, along * -sx] : [along * sz, -0.02, sz * 0.8];
              const idx = s * PINS + i;
              return (
                <mesh key={idx} position={pos} rotation={[0, sx !== 0 ? Math.PI / 2 : 0, 0]}>
                  <boxGeometry args={[0.13, 0.08, 0.34]} />
                  <meshStandardMaterial ref={(el) => void (pins.current[idx] = el)} color="#ECEAE4" metalness={0.25} roughness={0.35} emissive={light} emissiveIntensity={0} />
                </mesh>
              );
            }),
          )}
        </group>
      </group>
    </IconMotion>
  );
}
