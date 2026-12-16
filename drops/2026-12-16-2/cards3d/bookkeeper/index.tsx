import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Bookkeeper',
  description: 'Project card for Vera, Ensemble’s bookkeeping teammate: a glossy white calculator with a glowing display and an accent equals key, lit by beams seeded from the project name.',
  tags: ['card', 'bookkeeping', 'finance', 'calculator', 'ai teammate'],
};

export const schema = beamSchema({ name: 'Bookkeeper' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'vera-books': { name: 'Vera · Books' },
  invoicing: { name: 'Invoicing' },
  mint: { lightMode: 'custom', light: '#00D1A0' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#F2F4F8" metalness={0.9} roughness={0.4} envMapIntensity={2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

// 4 × 4 key grid; the bottom-right key is the glowing "=".
const KEYS = Array.from({ length: 16 }, (_, i) => ({ c: i % 4, r: Math.floor(i / 4) }));

export default function Bookkeeper(p: P) {
  const light = beamLight(p).color;
  const screen = useRef<THREE.MeshStandardMaterial>(null);
  const eq = useRef<THREE.Group>(null);
  const eqMat = useRef<THREE.MeshStandardMaterial>(null);
  const keyRefs = useRef<(THREE.Group | null)[]>([]);

  // Idle: keys tap in a little rhythm, the display ticks brighter on each sum,
  // the "=" key presses once per loop. Hover brightens; click presses "=" hard.
  useLoop((m) => {
    const sum = blink(m.t, 0.7, 0.05);
    if (screen.current) screen.current.emissiveIntensity = 0.9 + wave(m.t, 4) * 0.12 + sum * 1.2 + m.hover * 0.8;
    const press = Math.max(sum, Math.abs(pressBounce(m.pressAge)));
    if (eq.current) eq.current.position.z = 0.09 - press * 0.05;
    if (eqMat.current) eqMat.current.emissiveIntensity = 1.2 + press * 2 + m.hover;
    keyRefs.current.forEach((k, i) => {
      if (!k) return;
      const tap = blink(m.t, ((i * 0.23) % 0.6) + 0.05, 0.025);
      k.position.z = 0.09 - tap * 0.04;
    });
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[-0.42, -0.5, -0.12]} position={[0, -0.18, 0]} scale={1.42}>
        {/* body */}
        <RoundedBox args={[1.2, 1.6, 0.18]} radius={0.08} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* display bezel + glowing screen */}
        <RoundedBox args={[0.98, 0.36, 0.06]} radius={0.03} smoothness={3} position={[0, 0.52, 0.09]}>
          <meshStandardMaterial color="#1A1A1E" roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.52, 0.125]}>
          <planeGeometry args={[0.86, 0.24]} />
          <meshStandardMaterial ref={screen} color={light} emissive={light} emissiveIntensity={1} toneMapped={false} />
        </mesh>
        {/* digit bars on the screen (dark segments) */}
        {[0.12, 0.22, 0.32].map((x, i) => (
          <mesh key={i} position={[x, 0.52, 0.128]}>
            <planeGeometry args={[0.05, 0.14]} />
            <meshBasicMaterial color="#1A1A1E" transparent opacity={0.55} />
          </mesh>
        ))}
        {/* keys */}
        {KEYS.map(({ c, r }, i) => {
          const x = -0.42 + c * 0.28;
          const y = 0.15 - r * 0.25;
          const isEq = i === 15;
          return (
            <group key={i} ref={isEq ? eq : (el) => void (keyRefs.current[i] = el)} position={[x, y, 0.09]}>
              <RoundedBox args={[0.21, 0.18, 0.08]} radius={0.035} smoothness={3}>
                {isEq ? (
                  <meshStandardMaterial ref={eqMat} color={light} emissive={light} emissiveIntensity={1.2} toneMapped={false} />
                ) : c === 3 ? (
                  <meshPhysicalMaterial color="#C9CCD3" roughness={0.3} clearcoat={0.6} />
                ) : (
                  <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
                )}
              </RoundedBox>
            </group>
          );
        })}
      </group>
    </IconMotion>
  );
}
