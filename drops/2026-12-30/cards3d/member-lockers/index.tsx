import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Member Lockers',
  description: 'Project card for member lockers: a white pool locker, door ajar, lit from inside with a rolled towel waiting.',
  tags: ['card', 'locker', 'membership', 'storage', 'changing room', 'project'],
};

export const schema = beamSchema({ name: 'Member Lockers', light: '#2EF2C4' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'towel-service': { name: 'Towel Service' },
  'lost-property': { name: 'Lost Property' },
  'pool-light': { lightMode: 'custom', light: '#2EF2C4' },
  chrome: { finish: 'chrome', name: 'Day Lockers' },
  matte: { finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EE" metalness={0.72} roughness={0.32} envMapIntensity={1.8} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const W = 1.24;
const H = 1.9;
const D = 0.95;
const T = 0.1;

export default function MemberLockers(p: P) {
  const light = beamLight(p).color;
  const door = useRef<THREE.Group>(null);
  const back = useRef<THREE.MeshStandardMaterial>(null);
  const lamp = useRef<THREE.PointLight>(null);

  // The door swings a little wider and back; the light inside follows it. A click slams and rebounds.
  useLoop((m) => {
    const open = 1.45 + wave(m.t, 1) * 0.4 + m.hover * 0.45 + pressBounce(m.pressAge) * 0.7;
    if (door.current) door.current.rotation.y = -Math.max(0.05, open);
    if (back.current) back.current.emissiveIntensity = 0.45 + open * 0.3;
    if (lamp.current) lamp.current.intensity = 0.8 + open * 0.9;
  });

  return (
    <IconMotion seed={58}>
      <group position={[0.24, -0.1, 0]} rotation={[-0.04, 0.06, 0]} scale={1.04}>
        {/* Carcass: five panels, open at the front. */}
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[T, H, D]} radius={0.04} smoothness={5} position={[(s * (W - T)) / 2, 0, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
        ))}
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[W, T, D]} radius={0.04} smoothness={5} position={[0, (s * (H - T)) / 2, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
        ))}
        {/* Lit lining: one open box, seen only from inside, so the whole cavity takes the colour. */}
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[W - T * 1.96, H - T * 1.96, D - 0.12]} />
          <meshStandardMaterial ref={back} color="#101418" emissive={light} emissiveIntensity={0.75} roughness={1} side={THREE.BackSide} />
        </mesh>
        <pointLight ref={lamp} color={light} intensity={1.6} distance={2.2} position={[0, 0.05, 0.3]} />
        {/* Shelf, a rolled towel on it, a hook below. */}
        <RoundedBox args={[W - T * 1.5, 0.07, D - 0.16]} radius={0.03} smoothness={4} position={[0, 0.12, -0.03]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <group position={[0.02, 0.36, 0.08]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <capsuleGeometry args={[0.19, 0.46, 12, 32]} />
            <meshPhysicalMaterial color="#F6F4EF" roughness={0.95} sheen={0.6} sheenColor="#ffffff" />
          </mesh>
          {[-0.16, 0.16].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.19, 0.014, 10, 40]} />
              <meshStandardMaterial color="#AEB4BC" roughness={0.8} />
            </mesh>
          ))}
        </group>
        {/* Feet */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.46, -H / 2 - 0.06, 0.25]}>
            <cylinderGeometry args={[0.07, 0.06, 0.14, 24]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* Door, hinged on the left edge. */}
        <group ref={door} position={[-W / 2 + 0.02, 0, D / 2 + 0.03]} rotation={[0, -1.45, 0]}>
          <RoundedBox args={[W - 0.03, H - 0.02, 0.09]} radius={0.04} smoothness={5} position={[W / 2, 0, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* Vents cut right through, so the open door still says locker, not fridge. */}
          {[0.68, 0.54, 0.4, -0.46, -0.6].map((y) => (
            <mesh key={y} position={[W / 2, y, 0]}>
              <boxGeometry args={[0.66, 0.06, 0.104]} />
              <meshStandardMaterial color="#1A1F25" roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[W - 0.24, -0.08, 0.06]}>
            <torusGeometry args={[0.095, 0.03, 16, 40]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
          </mesh>
          <mesh position={[W - 0.24, -0.08, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.05, 24]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
