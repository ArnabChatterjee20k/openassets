import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Snooze',
  description: "Project card for Kempt's Snooze: a glossy white twin-bell alarm clock with a glowing face, ticking hands and bells that rattle on the hour.",
  tags: ['card', 'alarm', 'clock', 'snooze', 'project'],
};

export const schema = beamSchema({ name: 'Snooze' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  later: { name: 'Remind Me Later' },
  quiet: { name: 'Quiet Hours' },
  teal: { lightMode: 'custom', light: '#00B3A4' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0F2" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const HAND = '#2A2A3A';

export default function Snooze(p: P) {
  const light = beamLight(p).color;
  const minute = useRef<THREE.Group>(null);
  const hour = useRef<THREE.Group>(null);
  const bells = useRef<THREE.Group>(null);
  const face = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the minute hand sweeps once per loop, the face breathes; at 0.85 of the
  // loop the bells rattle. Hover makes the face glow; click rings the bells.
  useLoop((m) => {
    const ring = blink(m.t, 0.85, 0.06);
    const pop = pressBounce(m.pressAge);
    if (minute.current) minute.current.rotation.z = -(m.t / 4) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = -0.9 - (m.t / 4) * Math.PI * 0.17;
    if (bells.current) bells.current.rotation.z = Math.sin(m.t * 60) * 0.06 * (ring + Math.abs(pop) * 2 + m.hover * 0.3);
    if (face.current) face.current.emissiveIntensity = 0.7 + (wave(m.t, 1) * 0.5 + 0.5) * 0.35 + m.hover * 0.6 + ring * 0.8 + Math.abs(pop) * 1.5;
  });

  return (
    <IconMotion seed={57}>
      <group rotation={[0.08, -0.38, 0.05]} position={[0, -0.12, 0]} scale={1.22}>
        {/* body: a short drum facing the camera */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 0.42, 72]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0, 0.21]}>
          <torusGeometry args={[0.68, 0.06, 24, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* glowing face */}
        <mesh position={[0, 0, 0.215]}>
          <circleGeometry args={[0.62, 72]} />
          <meshStandardMaterial ref={face} color={light} emissive={light} emissiveIntensity={0.9} roughness={0.4} />
        </mesh>
        {/* hour ticks */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.5, Math.cos(a) * 0.5, 0.225]} rotation={[0, 0, -a]}>
              <boxGeometry args={[0.03, i % 3 === 0 ? 0.1 : 0.05, 0.01]} />
              <meshStandardMaterial color={HAND} />
            </mesh>
          );
        })}
        <group ref={hour} position={[0, 0, 0.235]}>
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[0.055, 0.3, 0.02]} />
            <meshStandardMaterial color={HAND} />
          </mesh>
        </group>
        <group ref={minute} position={[0, 0, 0.25]}>
          <mesh position={[0, 0.21, 0]}>
            <boxGeometry args={[0.04, 0.42, 0.02]} />
            <meshStandardMaterial color={HAND} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.27]}>
          <cylinderGeometry args={[0.05, 0.05, 0.03, 24]} />
          <meshStandardMaterial color={HAND} />
        </mesh>
        {/* twin bells + hammer, rattling together */}
        <group ref={bells} position={[0, 0.62, 0]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.4, 0.14, 0]} rotation={[0, 0, -s * 0.5]}>
              <mesh>
                <sphereGeometry args={[0.24, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <Shell finish={p.finish} />
              </mesh>
              <mesh position={[0, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.235, 0.025, 12, 48]} />
                <Shell finish={p.finish} />
              </mesh>
              <mesh position={[0, 0.26, 0]}>
                <sphereGeometry args={[0.05, 16, 16]} />
                <Shell finish={p.finish} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.3, 16]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
          </mesh>
        </group>
        {/* legs */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.44, -0.72, 0]} rotation={[0, 0, s * 0.5]}>
            <cylinderGeometry args={[0.05, 0.035, 0.32, 16]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
