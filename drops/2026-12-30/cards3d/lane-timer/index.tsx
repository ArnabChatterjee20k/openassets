import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Lane Timer',
  description: 'Project card for the lane timer: a poolside pace clock on its stand, with one glowing hand sweeping the face.',
  tags: ['card', 'timer', 'pace clock', 'swimming', 'training', 'project'],
};

export const schema = beamSchema({ name: 'Lane Timer', light: '#2EF2C4' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'interval-coach': { name: 'Interval Coach' },
  'race-day': { name: 'Race Day' },
  'pool-light': { lightMode: 'custom', light: '#2EF2C4' },
  chrome: { finish: 'chrome', name: 'Split Times' },
  matte: { finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EE" metalness={0.72} roughness={0.3} envMapIntensity={1.8} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const REST = -0.9; // both hands start clear of the vertical

export default function LaneTimer(p: P) {
  const light = beamLight(p).color;
  const sweep = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.MeshBasicMaterial>(null);

  // One turn per loop; the hand flares as it passes the top. Hover brightens, a click kicks it.
  useLoop((m) => {
    if (sweep.current) sweep.current.rotation.z = REST - (m.t / 4) * Math.PI * 2 + pressBounce(m.pressAge) * 0.5;
    const g = 0.85 + blink(m.t, 0.86, 0.07) * 0.9 + m.hover * 0.4;
    if (glow.current) glow.current.emissiveIntensity = g;
    if (halo.current) halo.current.opacity = 0.16 + g * 0.1;
  });

  return (
    <IconMotion seed={12}>
      <group position={[0, 0.08, 0]} rotation={[-0.06, 0.02, 0]} scale={1.16}>
        {/* Case: a fat rounded rim, with the dark face set back inside it. */}
        <mesh>
          <torusGeometry args={[0.84, 0.13, 32, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.03]}>
          <cylinderGeometry args={[0.85, 0.85, 0.14, 72]} />
          <meshPhysicalMaterial color="#0C1115" roughness={0.35} clearcoat={0.6} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          const main = i % 3 === 0;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.6, Math.cos(a) * 0.6, 0.05]} rotation={[0, 0, -a]}>
              <boxGeometry args={[main ? 0.075 : 0.035, main ? 0.17 : 0.11, 0.025]} />
              <meshStandardMaterial color="#F4F4F6" roughness={0.4} />
            </mesh>
          );
        })}
        {/* Two hands in a line, as on a real pace clock: one lit, one white. */}
        <group ref={sweep} position={[0, 0, 0.1]} rotation={[0, 0, REST]}>
          {/* The time swept so far glows on the face behind the hand. */}
          <mesh position={[0, 0, -0.055]}>
            <circleGeometry args={[0.5, 48, Math.PI / 2, Math.PI * 0.42]} />
            <meshBasicMaterial ref={halo} color={light} transparent opacity={0.25} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <capsuleGeometry args={[0.062, 0.54, 8, 20]} />
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={0.85} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <capsuleGeometry args={[0.042, 0.34, 8, 20]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]}>
            <cylinderGeometry args={[0.11, 0.11, 0.1, 36]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        {/* Stand */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.56, -0.98, -0.02]} rotation={[0, 0, s * 0.3]}>
            <capsuleGeometry args={[0.07, 0.42, 8, 20]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        <RoundedBox args={[1.75, 0.13, 0.5]} radius={0.06} smoothness={5} position={[0, -1.27, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
      </group>
    </IconMotion>
  );
}
