import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Interval Timer',
  description: 'Project card for the Fjell Interval Timer: a glossy white stopwatch whose glowing hand sweeps the dial, lit by beams seeded from the project name.',
  tags: ['card', 'timer', 'intervals', 'fitness', 'project'],
};

export const schema = beamSchema({ name: 'Interval Timer' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  hiit: { name: 'HIIT Builder' },
  'rest-timer': { name: 'Rest Timer' },
  glacier: { lightMode: 'custom', light: '#4FA3CC' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F2F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F7" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function IntervalTimer(p: P) {
  const light = beamLight(p).color;
  const hand = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const crown = useRef<THREE.Group>(null);

  // The hand sweeps one lap per loop (two on hover feel = brighter ring); click presses the crown and flashes.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (hand.current) hand.current.rotation.z = -cycle(m.t, 1) * Math.PI * 2;
    const tick = ((m.t * 2) % 1) < 0.12 ? 0.6 : 0;
    if (ring.current) ring.current.emissiveIntensity = 1.1 + tick + m.hover * 0.9 + Math.abs(press) * 2.5;
    if (crown.current) crown.current.position.y = 0.78 - Math.max(0, press) * 0.08;
  });

  return (
    <IconMotion seed={47}>
      <group rotation={[0.15, -0.4, 0.1]} position={[0, -0.18, 0]} scale={1.2}>
        {/* case */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 0.26, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0, 0.13]}>
          <torusGeometry args={[0.6, 0.05, 20, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* dial face */}
        <mesh position={[0, 0, 0.135]}>
          <circleGeometry args={[0.55, 64]} />
          <meshPhysicalMaterial color="#E6EAEE" roughness={0.35} clearcoat={0.6} />
        </mesh>
        {/* glowing progress ring */}
        <mesh position={[0, 0, 0.14]}>
          <ringGeometry args={[0.44, 0.49, 64, 1, Math.PI / 2 - Math.PI * 1.5, Math.PI * 1.5]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.3} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        {/* ticks */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0.145]} rotation={[0, 0, -a]}>
              <boxGeometry args={[0.025, i % 3 === 0 ? 0.09 : 0.05, 0.01]} />
              <meshStandardMaterial color="#6F7C86" />
            </mesh>
          );
        })}
        {/* hand */}
        <group ref={hand} position={[0, 0, 0.16]}>
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[0.035, 0.36, 0.02]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.17]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.03, 24]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* crown + side button */}
        <group ref={crown} position={[0, 0.78, 0]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.1, 0.12, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.1, 16]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        <mesh position={[0.5, 0.5, 0]} rotation={[0, 0, -Math.PI / 4]}>
          <cylinderGeometry args={[0.06, 0.06, 0.14, 24]} />
          <Shell finish={p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
