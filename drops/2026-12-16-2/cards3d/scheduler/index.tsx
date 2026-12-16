import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Scheduler',
  description: 'Project card for Juno, Ensemble’s scheduling teammate: a glossy twin-bell alarm clock with a glowing face ring and sweeping hand, lit by beams seeded from the project name.',
  tags: ['card', 'scheduling', 'calendar', 'alarm clock', 'ai teammate'],
};

export const schema = beamSchema({ name: 'Scheduler' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'juno-calendar': { name: 'Juno · Calendar' },
  reminders: { name: 'Reminders' },
  cornflower: { lightMode: 'custom', light: '#5C8AFF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#F2F4F8" metalness={0.9} roughness={0.4} envMapIntensity={2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const TAU = Math.PI * 2;

export default function Scheduler(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const sweep = useRef<THREE.Group>(null);
  const bells = useRef<THREE.Group>(null);

  // Idle: the second hand sweeps once per loop and the ring breathes; at the top
  // of the loop the bells give a short ring. Hover brightens; click rings hard.
  useLoop((m) => {
    if (sweep.current) sweep.current.rotation.z = -cycle(m.t, 1) * TAU;
    const alarm = blink(m.t, 0.9, 0.06);
    const shake = Math.sin(m.t * 60) * alarm * 0.06 + pressBounce(m.pressAge) * 0.22;
    if (bells.current) bells.current.rotation.z = shake;
    if (ring.current) ring.current.emissiveIntensity = 1.2 + (0.5 + 0.5 * wave(m.t, 2)) * 0.6 + alarm * 1.5 + m.hover * 1 + Math.abs(pressBounce(m.pressAge)) * 2;
  });

  return (
    <IconMotion seed={91}>
      <group rotation={[0.1, -0.4, 0]} position={[0, -0.3, 0]} scale={1.28}>
        {/* body: a short drum facing the viewer */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 0.42, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* bevelled rim */}
        <mesh position={[0, 0, 0.21]}>
          <torusGeometry args={[0.68, 0.06, 20, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* face */}
        <mesh position={[0, 0, 0.215]}>
          <circleGeometry args={[0.62, 64]} />
          <meshStandardMaterial color="#1A1A1E" roughness={0.35} />
        </mesh>
        {/* glowing face ring */}
        <mesh position={[0, 0, 0.225]}>
          <torusGeometry args={[0.54, 0.025, 12, 72]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        {/* hour ticks */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * TAU;
          const big = i % 3 === 0;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.44, Math.cos(a) * 0.44, 0.226]} rotation={[0, 0, -a]}>
              <planeGeometry args={[big ? 0.045 : 0.025, big ? 0.11 : 0.06]} />
              <meshStandardMaterial color="#F4F4F6" emissive="#F4F4F6" emissiveIntensity={0.3} />
            </mesh>
          );
        })}
        {/* hour + minute hands at 9:05, the first meeting */}
        <mesh position={[-0.13, 0.0, 0.235]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.05, 0.28, 0.015]} />
          <meshStandardMaterial color="#F4F4F6" />
        </mesh>
        <mesh position={[0.04, 0.17, 0.24]} rotation={[0, 0, -0.52]}>
          <boxGeometry args={[0.035, 0.38, 0.015]} />
          <meshStandardMaterial color="#F4F4F6" />
        </mesh>
        <group ref={sweep} position={[0, 0, 0.25]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[0.014, 0.42, 0.01]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.5} toneMapped={false} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.255]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.03, 24]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* twin bells + hammer, which shake on the alarm */}
        <group ref={bells} position={[0, 0.62, -0.02]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.42, 0.12, 0]} rotation={[0, 0, -s * 0.6]}>
              <mesh>
                <sphereGeometry args={[0.24, 40, 24, 0, TAU, 0, Math.PI / 2]} />
                <Shell finish={p.finish} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.24, 40]} />
                <meshStandardMaterial color="#C9CCD3" side={THREE.DoubleSide} metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.27, 0]}>
                <sphereGeometry args={[0.045, 16, 16]} />
                <Shell finish={p.finish} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.24, 12]} />
            <meshStandardMaterial color="#C9CCD3" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
        {/* handle arch on top */}
        <mesh position={[0, 0.66, -0.12]}>
          <torusGeometry args={[0.2, 0.035, 12, 40, Math.PI]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* feet */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.44, -0.72, 0]} rotation={[0, 0, s * 0.5]}>
            <cylinderGeometry args={[0.05, 0.07, 0.22, 16]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
