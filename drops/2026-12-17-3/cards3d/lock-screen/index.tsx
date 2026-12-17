import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Lock Screen',
  description: 'Project card for Lapel Lock Screen widgets: a glossy white padlock with a glowing keyhole; the shackle lifts on hover and springs on click.',
  tags: ['card', 'lock screen', 'padlock', 'widgets', 'project'],
};

export const schema = beamSchema({ name: 'Lock Screen' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'private-widgets': { name: 'Private Widgets' },
  standby: { name: 'StandBy Mode' },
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

export default function LockScreen(p: P) {
  const light = beamLight(p).color;
  const shackle = useRef<THREE.Group>(null);
  const key = useRef<THREE.MeshStandardMaterial>(null);
  const keySlot = useRef<THREE.MeshStandardMaterial>(null);

  // Keyhole glow breathes; hover lifts the shackle a touch; a click springs it open and flashes the keyhole.
  useLoop((m) => {
    const pop = Math.abs(pressBounce(m.pressAge));
    const g = 1.3 + (wave(m.t, 1) * 0.5 + 0.5) * 1.1 + m.hover * 0.8 + pop * 3;
    if (key.current) key.current.emissiveIntensity = g;
    if (keySlot.current) keySlot.current.emissiveIntensity = g;
    if (shackle.current) {
      shackle.current.position.y = 0.3 + m.hover * 0.08 + pop * 0.22;
      shackle.current.rotation.y = pop * 0.5;
    }
  });

  return (
    <IconMotion seed={91}>
      <group rotation={[0.16, -0.36, 0.05]} position={[0, -0.05, 0]} scale={1.3}>
        <group ref={shackle} position={[0, 0.3, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <torusGeometry args={[0.36, 0.085, 24, 64, Math.PI]} />
            <Shell finish={p.finish} />
          </mesh>
          {[-0.36, 0.36].map((x) => (
            <mesh key={x} position={[x, -0.12, 0]}>
              <cylinderGeometry args={[0.085, 0.085, 0.28, 32]} />
              <Shell finish={p.finish} />
            </mesh>
          ))}
        </group>
        <RoundedBox args={[1.16, 0.92, 0.42]} radius={0.16} smoothness={6} position={[0, -0.18, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* keyhole */}
        <mesh position={[0, -0.1, 0.212]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.02, 32]} />
          <meshStandardMaterial ref={key} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
        <RoundedBox args={[0.1, 0.26, 0.02]} radius={0.03} smoothness={2} position={[0, -0.24, 0.212]}>
          <meshStandardMaterial ref={keySlot} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </RoundedBox>
        {/* glowing seam around the face */}
        <mesh position={[0, -0.18, 0.205]}>
          <torusGeometry args={[0.32, 0.008, 8, 64]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.6} transparent opacity={0.6} />
        </mesh>
      </group>
    </IconMotion>
  );
}
