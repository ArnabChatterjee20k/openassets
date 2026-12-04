import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Patent Filing',
  description: 'Project card for Napkin Patent Filing: a glossy white rubber stamp that thumps down onto a glowing ink pad, lit by beams seeded from the project name.',
  tags: ['card', 'stamp', 'patent', 'filing', 'project'],
};

export const schema = beamSchema({ name: 'Patent Filing' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'provisional-draft': { name: 'Provisional Draft' },
  'claims-writer': { name: 'Claims Writer' },
  violet: { lightMode: 'custom', light: '#8A7BFF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFF4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F7" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Stamp lift over one loop: rest high, quick thump down at ~25%, hold, slow rise. */
function lift(u: number) {
  if (u < 0.2) return 1;
  if (u < 0.26) return 1 - (u - 0.2) / 0.06; // drop
  if (u < 0.34) return 0; // hold on the pad
  return Math.min(1, (u - 0.34) / 0.4) ** 0.6; // rise
}

export default function PatentFiling(p: P) {
  const light = beamLight(p).color;
  const stamp = useRef<THREE.Group>(null);
  const pad = useRef<THREE.MeshStandardMaterial>(null);
  const face = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: one stamp per loop; the pad flares on contact. Hover lifts higher; click thumps again.
  useLoop((m) => {
    const u = cycle(m.t, 1);
    const press = pressBounce(m.pressAge);
    const h = lift(u) * (0.32 + m.hover * 0.12) - Math.max(0, press) * 0.3;
    const contact = 1 - Math.min(1, Math.abs(u - 0.3) / 0.08);
    if (stamp.current) {
      stamp.current.position.y = 0.06 + Math.max(0, h);
      stamp.current.rotation.z = wave(m.t, 1, 0.3) * 0.04;
    }
    if (pad.current) pad.current.emissiveIntensity = 0.9 + Math.max(0, contact) * 2.2 + Math.abs(press) * 2;
    if (face.current) face.current.emissiveIntensity = 0.6 + (1 - lift(u)) * 1.4;
  });

  return (
    <IconMotion seed={29} float={0.03}>
      <group rotation={[0.32, -0.5, 0]} position={[0, -0.45, 0]} scale={1.2}>
        {/* ink pad tray */}
        <RoundedBox args={[1.8, 0.16, 1.1]} radius={0.06} smoothness={4} position={[0, -0.08, 0]}>
          <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
        </RoundedBox>
        <RoundedBox args={[1.5, 0.04, 0.82]} radius={0.02} smoothness={3} position={[0, 0.01, 0]}>
          <meshStandardMaterial ref={pad} color={light} emissive={light} emissiveIntensity={1} roughness={0.6} toneMapped={false} />
        </RoundedBox>
        {/* the stamp */}
        <group ref={stamp} position={[0, 0.38, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.98, 0.04, 0.58]} />
            <meshStandardMaterial ref={face} color={light} emissive={light} emissiveIntensity={0.6} roughness={0.5} />
          </mesh>
          <RoundedBox args={[1.04, 0.22, 0.64]} radius={0.06} smoothness={4} position={[0, 0.15, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.1, 0.16, 0.36, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.74, 0]} scale={[1, 0.85, 1]}>
            <sphereGeometry args={[0.24, 40, 32]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
