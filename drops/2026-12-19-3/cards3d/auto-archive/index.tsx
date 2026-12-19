import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Auto-Archive',
  description: 'Project card for Kiln Auto-Archive: a glossy white archive box whose lid lifts as a session card slides in, with a glowing label slot lit in the card’s beam colour.',
  tags: ['card', 'archive', 'storage', 'kiln', 'project'],
};

export const schema = beamSchema({ name: 'Auto-Archive' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  backups: { name: 'Nightly Backups' },
  vault: { name: 'Team Vault' },
  molten: { lightMode: 'custom', light: '#FF4D00' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.25} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function AutoArchive(p: P) {
  const light = beamLight(p).color;
  const lid = useRef<THREE.Group>(null);
  const card = useRef<THREE.Group>(null);
  const slot = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the lid breathes open, a session card slides in, the slot glows on arrival.
  useLoop((m) => {
    const lift = (wave(m.t, 1, -0.25) * 0.5 + 0.5) * (0.22 + m.hover * 0.14) + Math.abs(pressBounce(m.pressAge)) * 0.4;
    if (lid.current) lid.current.rotation.x = -1.95 + wave(m.t, 2) * 0.04;
    if (card.current) card.current.position.y = 0.55 + lift;
    if (slot.current) slot.current.emissiveIntensity = 1.3 + blink(m.t, 0.5, 0.08) * 1.6 + m.hover;
  });

  return (
    <IconMotion seed={41}>
      <group rotation={[0.16, -0.42, 0]} position={[0, -0.3, 0]} scale={1.2}>
        {/* body */}
        <RoundedBox args={[1.5, 0.95, 1.05]} radius={0.1} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* glowing label slot + handle cut */}
        <mesh position={[0, 0.1, 0.53]}>
          <planeGeometry args={[0.62, 0.13]} />
          <meshStandardMaterial ref={slot} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        <RoundedBox args={[0.42, 0.09, 0.04]} radius={0.04} smoothness={4} position={[0, -0.17, 0.53]}>
          <meshStandardMaterial color="#2A2420" roughness={0.6} />
        </RoundedBox>
        {/* session card peeking out of the top */}
        <group ref={card} position={[0.05, 0.55, 0.1]} rotation={[-0.1, 0, 0.08]}>
          <RoundedBox args={[0.95, 0.66, 0.05]} radius={0.03} smoothness={4}>
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
          </RoundedBox>
          {[0.2, 0.1, 0.0].map((y, i) => (
            <mesh key={i} position={[-0.38 + [0.5, 0.36, 0.44][i] / 2, y, 0.027]}>
              <planeGeometry args={[[0.5, 0.36, 0.44][i], 0.05]} />
              <meshStandardMaterial color={i === 0 ? light : '#B7B0AA'} emissive={i === 0 ? light : '#000000'} emissiveIntensity={i === 0 ? 1.2 : 0} toneMapped={i !== 0} />
            </mesh>
          ))}
        </group>
        {/* lid, hinged at the back */}
        <group ref={lid} position={[0, 0.48, -0.55]}>
          <RoundedBox args={[1.6, 0.18, 1.15]} radius={0.08} smoothness={5} position={[0, 0.06, 0.55]}>
            <Shell finish={p.finish} />
          </RoundedBox>
        </group>
      </group>
    </IconMotion>
  );
}
