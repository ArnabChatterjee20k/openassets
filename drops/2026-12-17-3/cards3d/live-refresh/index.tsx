import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Live Refresh',
  description: 'Project card for Lapel Live Refresh, which keeps widget data fresh: a glossy white stopwatch with a glowing hand that sweeps round, lit by beams seeded from the name.',
  tags: ['card', 'refresh', 'stopwatch', 'live data', 'project'],
};

export const schema = beamSchema({ name: 'Live Refresh' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'smart-schedule': { name: 'Smart Schedule' },
  'data-sources': { name: 'Data Sources' },
  gold: { lightMode: 'custom', light: '#C9A45C', background: '#0D0D0F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E6EB" metalness={0.9} roughness={0.34} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F3F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function LiveRefresh(p: P) {
  const light = beamLight(p).color;
  const hand = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const crown = useRef<THREE.Group>(null);

  // The glowing hand sweeps once per loop (twice on hover feel via glow); ticks flash at the top;
  // a click presses the crown and kicks the hand forward.
  useLoop((m) => {
    const pop = pressBounce(m.pressAge);
    if (hand.current) hand.current.rotation.z = -cycle(m.t, 1) * Math.PI * 2 - pop * 0.6;
    if (ring.current) ring.current.emissiveIntensity = 0.9 + blink(m.t, 0, 0.05) * 2 + blink(m.t, 1, 0.05) * 2 + m.hover * 0.9;
    if (crown.current) crown.current.position.y = 0.74 - Math.abs(pop) * 0.08;
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[0.12, -0.22, 0.12]} position={[0, -0.12, 0]} scale={1.3}>
        {/* case */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 0.26, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0, 0.13]}>
          <torusGeometry args={[0.6, 0.05, 20, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* recessed dial */}
        <mesh position={[0, 0, 0.131]}>
          <circleGeometry args={[0.52, 64]} />
          <meshPhysicalMaterial color="#E9E7E1" roughness={0.35} clearcoat={0.6} />
        </mesh>
        {/* glowing inner ring */}
        <mesh position={[0, 0, 0.14]}>
          <torusGeometry args={[0.46, 0.028, 12, 64]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.2} roughness={0.3} />
        </mesh>
        {/* hour ticks */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.38, Math.cos(a) * 0.38, 0.145]} rotation={[0, 0, -a]}>
              <boxGeometry args={[0.022, i % 3 === 0 ? 0.08 : 0.045, 0.01]} />
              <meshStandardMaterial color="#8E8A82" />
            </mesh>
          );
        })}
        {/* glowing hand */}
        <group ref={hand} position={[0, 0, 0.16]}>
          <RoundedBox args={[0.075, 0.42, 0.04]} radius={0.02} smoothness={2} position={[0, 0.18, 0]}>
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2.4} roughness={0.3} />
          </RoundedBox>
        </group>
        <mesh position={[0, 0, 0.175]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.03, 24]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* crown + bow */}
        <group ref={crown} position={[0, 0.74, 0]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.09, 0.14, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <torusGeometry args={[0.09, 0.03, 16, 32]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        <mesh position={[0, 0.64, 0]}>
          <cylinderGeometry args={[0.05, 0.06, 0.1, 24]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* side lap button */}
        <mesh position={[0.48, 0.48, 0]} rotation={[0, 0, -Math.PI / 4]}>
          <cylinderGeometry args={[0.06, 0.06, 0.12, 24]} />
          <Shell finish={p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
