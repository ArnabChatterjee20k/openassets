import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Time Math',
  description: 'Project card for Sumline\'s date and duration engine ("Dec 24 − today", "9:40 + 2h 35m"): a glossy white stopwatch with a glowing sweep hand, lit by beams seeded from the project name.',
  tags: ['card', 'time', 'stopwatch', 'dates', 'project'],
};

export const schema = beamSchema({ name: 'Time Math' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'date-diff': { name: 'Date Diff' },
  timesheets: { name: 'Timesheets' },
  pink: { lightMode: 'custom', light: '#FF2E88' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEF4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function TimeMath(p: P) {
  const light = beamLight(p).color;
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: light, emissive: light, emissiveIntensity: 1.6, toneMapped: false }), [light]);
  const hand = useRef<THREE.Group>(null);
  const button = useRef<THREE.Group>(null);

  // Idle: the hand sweeps one full lap per loop (so it ends where it began) and
  // ticks between seconds. Hover brightens; a click presses the crown button.
  useLoop((m) => {
    const steps = 60;
    const u = cycle(m.t, 1);
    const s = Math.floor(u * steps);
    const tick = Math.min(1, ((u * steps) % 1) / 0.25);
    const ease = 1 - Math.pow(1 - tick, 3);
    if (hand.current) hand.current.rotation.z = -((s + ease) / steps) * Math.PI * 2;
    mat.emissiveIntensity = 1.6 + m.hover * 1.1 + Math.abs(pressBounce(m.pressAge)) * 2;
    if (button.current) button.current.position.y = 0.92 - Math.max(0, pressBounce(m.pressAge)) * 0.08;
  });

  const ticks = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);

  return (
    <IconMotion seed={58} float={0.05}>
      <group position={[0, -0.18, 0]} rotation={[0.1, -0.3, 0]} scale={1.15}>
        {/* case */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.74, 0.74, 0.3, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0, 0.15]}>
          <torusGeometry args={[0.7, 0.05, 20, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* dark dial so the hand glows against it */}
        <mesh position={[0, 0, 0.152]}>
          <circleGeometry args={[0.64, 96]} />
          <meshPhysicalMaterial color="#17121E" roughness={0.25} clearcoat={1} />
        </mesh>
        {ticks.map((a, i) => (
          <mesh key={i} position={[Math.sin(a) * 0.54, Math.cos(a) * 0.54, 0.158]} rotation={[0, 0, -a]} material={i % 3 === 0 ? mat : undefined}>
            <boxGeometry args={[0.03, i % 3 === 0 ? 0.11 : 0.06, 0.01]} />
            {i % 3 !== 0 && <meshStandardMaterial color="#8E8799" />}
          </mesh>
        ))}
        {/* sweep hand + hub */}
        <group ref={hand} position={[0, 0, 0.17]}>
          <mesh position={[0, 0.2, 0]} material={mat}>
            <boxGeometry args={[0.035, 0.52, 0.02]} />
          </mesh>
          <mesh position={[0, -0.07, 0]} material={mat}>
            <boxGeometry args={[0.035, 0.12, 0.02]} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.185]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.03, 32]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* crown stem + button */}
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.16, 32]} />
          <Shell finish={p.finish} />
        </mesh>
        <group ref={button} position={[0, 0.92, 0]}>
          <mesh>
            <cylinderGeometry args={[0.15, 0.15, 0.1, 48]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        {/* side pusher */}
        <mesh position={[0.56, 0.56, 0]} rotation={[0, 0, -Math.PI / 4]}>
          <cylinderGeometry args={[0.055, 0.055, 0.16, 24]} />
          <Shell finish={p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
