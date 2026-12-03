import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Agent Analytics',
  description: 'Project card for Hashmark Agent Analytics: a glossy white bar chart whose tallest bar glows in the light seeded from the project name.',
  tags: ['card', 'analytics', 'chart', 'agents', 'project'],
};

export const schema = beamSchema({ name: 'Agent Analytics' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'bot report': { name: 'Bot Report' },
  'crawl stats': { name: 'Crawl Stats' },
  gold: { lightMode: 'custom', light: '#C9A45C', background: '#0D0D0F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F2EE" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const BARS = [0.5, 0.8, 0.62, 1.15];

export default function AgentAnalytics(p: P) {
  const light = beamLight(p).color;
  const bars = useRef<(THREE.Group | null)[]>([]);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: bars breathe like live traffic; hover grows them; a click bounces them in a wave.
  useLoop((m) => {
    bars.current.forEach((g, i) => {
      if (!g) return;
      const live = 1 + wave(m.t, i % 2 ? 2 : 1, i * 0.21) * 0.07 + m.hover * 0.12 * (i === 3 ? 1.4 : 1);
      const kick = pressBounce(Math.max(0, m.pressAge - i * 0.06)) * 0.25;
      g.scale.y = Math.max(0.2, live - kick);
    });
    if (glow.current) glow.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + m.hover * 0.8;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.22, -0.5, 0]} position={[0, -0.7, 0]} scale={1.3}>
        {/* base plate */}
        <RoundedBox args={[1.8, 0.12, 0.6]} radius={0.05} smoothness={4} position={[0, 0.06, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {BARS.map((h, i) => (
          <group key={i} ref={(el) => void (bars.current[i] = el)} position={[-0.6 + i * 0.4, 0.12, 0]}>
            <RoundedBox args={[0.28, h, 0.28]} radius={0.06} smoothness={4} position={[0, h / 2, 0]}>
              {i === 3 ? <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} /> : <Shell finish={p.finish} />}
            </RoundedBox>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
