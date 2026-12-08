import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Private Stats',
  description: 'Project card for Kerf Click Stats (owner-only analytics): three glossy white bars on a plinth, the tallest capped with a glowing light, guarded by a small padlock; lit by beams seeded from the name.',
  tags: ['card', 'analytics', 'chart', 'privacy', 'project'],
};

export const schema = beamSchema({ name: 'Click Stats' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  analytics: { name: 'Analytics' },
  'utm-reports': { name: 'UTM Reports' },
  cyan: { lightMode: 'custom', light: '#7FB2FF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5, background: '#081A3D' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#EEF1F6" metalness={0.85} roughness={0.32} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F2F6" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const BARS: [number, number][] = [
  [-0.42, 0.55],
  [0, 0.85],
  [0.42, 1.25],
];

export default function PrivateStats(p: P) {
  const light = beamLight(p).color;
  const bars = useRef<(THREE.Group | null)[]>([]);
  const cap = useRef<THREE.MeshStandardMaterial>(null);
  const shackle = useRef<THREE.Group>(null);

  // Idle: bars breathe like live data (each on its own phase), the cap glows.
  // Hover: bars grow a touch. Click: the lock shackle hops.
  useLoop((m) => {
    bars.current.forEach((b, i) => {
      if (!b) return;
      const s = 1 + wave(m.t, 1, i * 0.21) * 0.06 + m.hover * 0.08 * (i + 1) / 3;
      b.scale.y = s;
    });
    if (cap.current) cap.current.emissiveIntensity = 0.45 + (wave(m.t, 2) * 0.5 + 0.5) * 0.45 + m.hover * 0.6;
    if (shackle.current) shackle.current.position.y = 0.16 + Math.max(0, pressBounce(m.pressAge)) * 0.12;
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[0.22, -0.5, 0]} position={[0.1, -0.75, 0]} scale={1.2}>
        <RoundedBox args={[1.45, 0.12, 0.62]} radius={0.05} smoothness={4} position={[0, 0.06, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {BARS.map(([x, h], i) => (
          <group key={i} ref={(el) => void (bars.current[i] = el)} position={[x, 0.12, 0]}>
            <RoundedBox args={[0.3, h, 0.3]} radius={0.07} smoothness={4} position={[0, h / 2, 0]}>
              <Shell finish={p.finish} />
            </RoundedBox>
            {i === 2 && (
              <RoundedBox args={[0.32, 0.12, 0.32]} radius={0.05} smoothness={4} position={[0, h + 0.03, 0]}>
                <meshStandardMaterial ref={cap} color={light} emissive={light} emissiveIntensity={0.6} roughness={0.3} />
              </RoundedBox>
            )}
          </group>
        ))}
        {/* small padlock in front of the short bar */}
        <group position={[-0.52, 0.12, 0.46]} scale={1.15}>
          <RoundedBox args={[0.34, 0.28, 0.14]} radius={0.05} smoothness={4} position={[0, 0.14, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <group ref={shackle} position={[0, 0.16, 0]}>
            <mesh position={[0, 0.14, 0]}>
              <torusGeometry args={[0.1, 0.03, 12, 32, Math.PI]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
            </mesh>
          </group>
          <mesh position={[0, 0.14, 0.072]}>
            <circleGeometry args={[0.035, 20]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
