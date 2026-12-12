import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Sprint Timer',
  description: 'Project card for the Housecall Sprint Timer (shared 25-minute chore sprints): a white wind-up kitchen timer with a glowing countdown ring and a ticking pointer.',
  tags: ['card', 'timer', 'sprint', 'pomodoro', 'project'],
};

export const schema = beamSchema({ name: 'Sprint Timer' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'sunday-reset': { name: 'Sunday Reset' },
  'focus-mode': { name: 'Focus Mode' },
  teal: { lightMode: 'custom', light: '#2C9C93' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEE8" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3EE" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SprintTimer(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.Mesh>(null);
  const ringMat = useRef<THREE.MeshStandardMaterial>(null);
  const hand = useRef<THREE.Group>(null);
  const knob = useRef<THREE.Group>(null);

  // Idle: the pointer ticks round once per loop, the glowing arc rotates with it
  // and breathes; hover speeds the glow; click winds the knob.
  useLoop((m) => {
    const u = cycle(m.t);
    const step = Math.floor(u * 12) / 12 + THREE.MathUtils.smoothstep((u * 12) % 1, 0, 0.18) / 12;
    if (hand.current) hand.current.rotation.z = -step * Math.PI * 2;
    if (ring.current) ring.current.rotation.z = -step * Math.PI * 2 + Math.PI / 2;
    if (ringMat.current) ringMat.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + m.hover * 0.9;
    if (knob.current) knob.current.rotation.y = pressBounce(m.pressAge) * 1.4;
  });

  return (
    <IconMotion seed={61}>
      <group position={[0, -0.08, 0]} rotation={[0.12, -0.4, 0]} scale={1.08}>
        {/* body: a squat drum facing the viewer */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.78, 0.82, 0.5, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* bevelled rim */}
        <mesh position={[0, 0, 0.25]}>
          <torusGeometry args={[0.72, 0.06, 20, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* face */}
        <mesh position={[0, 0, 0.255]}>
          <circleGeometry args={[0.7, 64]} />
          <meshPhysicalMaterial color="#2A2723" roughness={0.4} clearcoat={0.6} />
        </mesh>
        {/* minute ticks */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.6, Math.cos(a) * 0.6, 0.27]} rotation={[0, 0, -a]}>
              <boxGeometry args={[0.025, i % 3 === 0 ? 0.1 : 0.05, 0.01]} />
              <meshStandardMaterial color="#E9E4DA" />
            </mesh>
          );
        })}
        {/* glowing countdown arc */}
        <mesh ref={ring} position={[0, 0, 0.27]}>
          <torusGeometry args={[0.47, 0.035, 16, 80, Math.PI * 1.5]} />
          <meshStandardMaterial ref={ringMat} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
        {/* pointer */}
        <group ref={hand} position={[0, 0, 0.3]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[0.05, 0.42, 0.02]} />
            <meshStandardMaterial color="#F6F3EE" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.04, 24]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.8} />
          </mesh>
        </group>
        {/* winding knob on top */}
        <group ref={knob} position={[0, 0.86, 0]}>
          <mesh>
            <cylinderGeometry args={[0.07, 0.09, 0.12, 24]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.34, 0.12, 0.08]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        {/* feet */}
        {[-0.5, 0.5].map((x) => (
          <mesh key={x} position={[x, -0.74, 0]} scale={[1, 0.6, 1]}>
            <sphereGeometry args={[0.12, 20, 16]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
