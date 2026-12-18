import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Proxy Pool',
  description: 'Project card for Waymark Proxy Pool (saved SOCKS5/HTTP servers): a stack of three glossy white server units with LED strips that light up in sequence.',
  tags: ['card', 'server', 'proxy', 'infrastructure', 'project'],
};

export const schema = beamSchema({ name: 'Proxy Pool' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'socks5-servers': { name: 'SOCKS5 Servers' },
  'exit-nodes': { name: 'Exit Nodes' },
  amber: { lightMode: 'custom', light: '#FF9F43' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const UNITS = [0.42, 0, -0.42];

export default function ProxyPool(p: P) {
  const light = beamLight(p).color;
  const leds = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const units = useRef<(THREE.Group | null)[]>([]);

  // Idle: a chase runs down the LED strips (one pass per second) and each unit
  // blinks once per loop. Hover speeds everything up; click pops the units apart.
  useLoop((m) => {
    UNITS.forEach((_, i) => {
      const mat = leds.current[i];
      if (mat) {
        const chase = 0.5 + 0.5 * wave(m.t, m.hover > 0.5 ? 8 : 4, -i / 3);
        mat.emissiveIntensity = 0.5 + chase * 0.9 + blink(m.t, 0.2 + i * 0.25, 0.03) * 1.2 + m.hover * 0.4;
      }
      const g = units.current[i];
      if (g) g.position.x = (i - 1) * pressBounce(m.pressAge) * 0.18 + wave(m.t, 1, i * 0.2) * 0.02;
    });
  });

  return (
    <IconMotion seed={29}>
      <group rotation={[0.32, -0.32, 0]} position={[0, -0.08, 0]} scale={1.15}>
        {UNITS.map((y, i) => (
          <group key={i} ref={(el) => void (units.current[i] = el)} position={[0, y, 0]}>
            <RoundedBox args={[1.5, 0.36, 0.9]} radius={0.08} smoothness={5}>
              <Shell finish={p.finish} />
            </RoundedBox>
            {/* LED strip on the front face */}
            <RoundedBox args={[0.7, 0.09, 0.05]} radius={0.025} smoothness={3} position={[-0.28, 0, 0.45]}>
              <meshStandardMaterial ref={(el) => void (leds.current[i] = el)} color={light} emissive={light} emissiveIntensity={1} roughness={0.3} />
            </RoundedBox>
            {/* drive bays */}
            {[0.3, 0.5].map((x) => (
              <RoundedBox key={x} args={[0.12, 0.16, 0.03]} radius={0.02} smoothness={3} position={[x, 0, 0.45]}>
                <meshStandardMaterial color="#9EA3AD" roughness={0.5} />
              </RoundedBox>
            ))}
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
