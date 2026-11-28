import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Seeded Scenarios',
  description: 'Project card for Coldrun Seeded Scenarios: a glossy white die with glowing pips, tumbling a quarter turn when clicked, lit by beams seeded from the project name.',
  tags: ['card', 'seed', 'dice', 'simulation', 'project'],
};

export const schema = beamSchema({ name: 'Seeded Scenarios' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'chaos-mode': { name: 'Chaos Mode' },
  'seed-vault': { name: 'Seed Vault' },
  glacier: { lightMode: 'custom', light: '#4FB3D9' },
  ember: { lightMode: 'custom', light: '#E4572E', finish: 'matte' },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F3F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F6F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const S = 0.5; // half size of the die
// Pip layouts on a face, in -1..1 face units.
const FACES: { n: [number, number, number]; pips: [number, number][] }[] = [
  { n: [0, 0, 1], pips: [[-0.5, 0.5], [0.5, 0.5], [0, 0], [-0.5, -0.5], [0.5, -0.5]] }, // 5 front
  { n: [0, 1, 0], pips: [[-0.5, -0.5], [0.5, 0.5]] }, // 2 top
  { n: [1, 0, 0], pips: [[-0.5, 0.5], [0, 0], [0.5, -0.5]] }, // 3 right
];

export default function SeededScenarios(p: P) {
  const light = beamLight(p).color;
  const die = useRef<THREE.Group>(null);
  const pipMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Idle: pips light up one after another (a seed being read). Hover: all glow. Click: a quick tumble.
  useLoop((m) => {
    pipMats.current.forEach((mat, i) => {
      if (!mat) return;
      const read = blink(m.t, (i / 10 + 0.05) % 1, 0.06);
      mat.emissiveIntensity = 1.1 + read * 2 + m.hover * 0.8 + (wave(m.t, 2) * 0.5 + 0.5) * 0.3;
    });
    if (die.current) {
      const b = pressBounce(m.pressAge);
      die.current.rotation.x = 0.5 + b * 0.5;
      die.current.rotation.y = -0.65 + wave(m.t, 1) * 0.06 + b * 0.4;
    }
  });

  let k = 0;
  return (
    <IconMotion seed={23}>
      <group position={[0, -0.1, 0]} scale={1.4}>
        <group ref={die} rotation={[0.5, -0.65, 0]}>
          <RoundedBox args={[S * 2, S * 2, S * 2]} radius={0.16} smoothness={6}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {FACES.flatMap((f) =>
            f.pips.map(([u, v]) => {
              const idx = k++;
              const pos: [number, number, number] =
                f.n[2] === 1 ? [u * S * 0.9, v * S * 0.9, S + 0.003] : f.n[1] === 1 ? [u * S * 0.9, S + 0.003, -v * S * 0.9] : [S + 0.003, v * S * 0.9, -u * S * 0.9];
              const rot: [number, number, number] = f.n[2] === 1 ? [0, 0, 0] : f.n[1] === 1 ? [-Math.PI / 2, 0, 0] : [0, Math.PI / 2, 0];
              return (
                <mesh key={idx} position={pos} rotation={rot}>
                  <circleGeometry args={[0.1, 32]} />
                  <meshStandardMaterial ref={(el) => void (pipMats.current[idx] = el)} color={light} emissive={light} emissiveIntensity={1.2} toneMapped={false} />
                </mesh>
              );
            }),
          )}
        </group>
      </group>
    </IconMotion>
  );
}
