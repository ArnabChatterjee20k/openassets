import { useRef } from 'react';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Latency Check',
  description: 'Project card for Waymark Latency Check (pings every proxy before an app uses it): a glossy white stopwatch with a glowing ring and a sweeping hand.',
  tags: ['card', 'stopwatch', 'latency', 'speed', 'project'],
};

export const schema = beamSchema({ name: 'Latency Check' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'speed-test': { name: 'Speed Test' },
  'health-check': { name: 'Health Check' },
  lime: { lightMode: 'custom', light: '#B5E550' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const TAU = Math.PI * 2;

export default function LatencyCheck(p: P) {
  const light = beamLight(p).color;
  const hand = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const button = useRef<THREE.Group>(null);

  // Idle: the hand sweeps one lap per 2 s, the ring pulses on each lap.
  // Hover doubles the sweep; a click presses the crown and kicks the ring.
  useLoop((m) => {
    if (hand.current) hand.current.rotation.z = -cycle(m.t, m.hover > 0.5 ? 4 : 2) * TAU;
    const lap = Math.exp(-cycle(m.t, 2) * 6);
    if (ring.current) ring.current.emissiveIntensity = 0.8 + lap * 1.2 + m.hover * 0.6 + Math.abs(pressBounce(m.pressAge)) * 2;
    if (button.current) button.current.position.y = 0.98 - Math.max(0, pressBounce(m.pressAge)) * 0.08 - Math.max(0, wave(m.t, 1)) ** 12 * 0.04;
  });

  return (
    <IconMotion seed={53}>
      <group rotation={[0.2, -0.35, 0.08]} position={[0, -0.2, 0]} scale={1.08}>
        {/* case: a fat disc */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.78, 0.78, 0.3, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* bezel */}
        <mesh position={[0, 0, 0.15]}>
          <torusGeometry args={[0.74, 0.07, 24, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* glowing inner ring */}
        <mesh position={[0, 0, 0.17]}>
          <torusGeometry args={[0.6, 0.03, 16, 64]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.2} roughness={0.3} />
        </mesh>
        {/* face */}
        <mesh position={[0, 0, 0.152]}>
          <circleGeometry args={[0.68, 64]} />
          <meshPhysicalMaterial color="#E9EBEF" roughness={0.35} clearcoat={0.6} />
        </mesh>
        {/* tick marks */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * TAU;
          const long = i % 3 === 0;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.48, Math.cos(a) * 0.48, 0.16]} rotation={[0, 0, -a]}>
              <boxGeometry args={[0.025, long ? 0.1 : 0.05, 0.01]} />
              <meshStandardMaterial color="#5E6470" />
            </mesh>
          );
        })}
        {/* hand */}
        <group ref={hand} position={[0, 0, 0.18]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[0.035, 0.44, 0.015]} />
            <meshStandardMaterial color="#2A2E35" />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.045, 0.045, 0.03, 24]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
          </mesh>
        </group>
        {/* crown + bow */}
        <group ref={button} position={[0, 0.98, 0]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.1, 0.14, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.06, 32]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        <mesh position={[0, 0.83, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 0.12, 24]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* side lap button */}
        <mesh position={[0.6, 0.6, 0]} rotation={[0, 0, -Math.PI / 4]}>
          <cylinderGeometry args={[0.06, 0.06, 0.16, 24]} />
          <Shell finish={p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
