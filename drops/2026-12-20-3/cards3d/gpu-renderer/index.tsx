import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'GPU Renderer',
  description: 'Project card for Torque\'s GPU renderer: a glossy white chip with chunky pins and a glowing die that pulses on every frame, lit by beams seeded from the project name.',
  tags: ['card', 'gpu', 'chip', 'performance', 'renderer', 'project'],
};

export const schema = beamSchema({ name: 'GPU Renderer' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'frame-pacing': { name: 'Frame Pacing' },
  'text-shaping': { name: 'Text Shaping' },
  acid: { lightMode: 'custom', light: '#C6FF00' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const PINS = [-0.42, -0.21, 0, 0.21, 0.42];

export default function GpuRenderer(p: P) {
  const light = beamLight(p).color;
  const die = useRef<THREE.MeshStandardMaterial>(null);
  const chip = useRef<THREE.Group>(null);

  // Idle: the die pulses twice per beat-pair like a frame tick; hover overclocks it; click jolts the chip.
  useLoop((m) => {
    const tick = 1 - cycle(m.t, 8);
    if (die.current) die.current.emissiveIntensity = 0.9 + tick * tick * 1.1 + m.hover * 1.2 + blink(m.t, 0.5, 0.05) * 1.5;
    if (chip.current) {
      chip.current.rotation.y = wave(m.t, 1) * 0.12 + pressBounce(m.pressAge) * 0.5;
      chip.current.position.y = Math.abs(pressBounce(m.pressAge)) * 0.15;
    }
  });

  return (
    <IconMotion seed={23}>
      <group position={[0, -0.2, 0]} rotation={[0.75, -0.2, 0.12]} scale={1.85}>
        <group ref={chip}>
          {/* package */}
          <RoundedBox args={[1.2, 1.2, 0.2]} radius={0.07} smoothness={5}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* pins on four sides */}
          {PINS.flatMap((o, i) => [
            [o, 0.68, 0],
            [o, -0.68, 0],
            [0.68, o, 0],
            [-0.68, o, 0],
          ].map(([x, y, z], k) => (
            <RoundedBox key={`${i}-${k}`} args={k < 2 ? [0.1, 0.2, 0.08] : [0.2, 0.1, 0.08]} radius={0.025} smoothness={3} position={[x, y, z - 0.04]}>
              <Shell finish={p.finish === 'chrome' ? 'chrome' : 'glossy'} />
            </RoundedBox>
          )))}
          {/* die seat + glowing die */}
          <RoundedBox args={[0.66, 0.66, 0.08]} radius={0.04} smoothness={4} position={[0, 0, 0.12]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <RoundedBox args={[0.48, 0.48, 0.06]} radius={0.03} smoothness={4} position={[0, 0, 0.17]}>
            <meshStandardMaterial ref={die} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
          </RoundedBox>
        </group>
      </group>
    </IconMotion>
  );
}
