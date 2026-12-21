import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Tape Measure',
  description: 'Project card for Plinth Measurements: a glossy white tape-measure case with a glowing tape that eases out and back, lit by beams seeded from the project name.',
  tags: ['card', 'measurements', 'tape', 'fitness', 'project'],
};

export const schema = beamSchema({ name: 'Measurements' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'waist-tracker': { name: 'Waist Tracker' },
  'body-metrics': { name: 'Body Metrics' },
  mint: { lightMode: 'custom', light: '#00D1A0' },
  matte: { finish: 'matte', glow: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const TAPE = 0.95;

export default function TapeMeasureCard(p: P) {
  const light = beamLight(p).color;
  const tape = useRef<THREE.Group>(null);
  const tab = useRef<THREE.Group>(null);
  const hub = useRef<THREE.Group>(null);
  const tapeMat = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the tape eases out and back once per loop and the hub turns with it.
  // Hover pulls it further and brightens it; a click snaps it back with a jolt.
  useLoop((m) => {
    const out = 0.62 + (0.5 + 0.5 * wave(m.t, 1, -0.25)) * 0.3 + m.hover * 0.08 - Math.abs(pressBounce(m.pressAge)) * 0.3;
    if (tape.current) tape.current.scale.x = Math.max(0.05, out);
    if (tab.current) tab.current.position.x = 0.5 + TAPE * Math.max(0.05, out);
    if (hub.current) hub.current.rotation.z = -out * 4;
    if (tapeMat.current) tapeMat.current.emissiveIntensity = 1.1 + m.hover * 0.8;
  });

  return (
    <IconMotion seed={29}>
      <group rotation={[0.15, -0.3, 0.04]} position={[-0.45, -0.05, 0]} scale={1.45}>
        {/* case */}
        <RoundedBox args={[1.1, 1.1, 0.46]} radius={0.2} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* glowing hub ring with a rotating spoke */}
        <group position={[-0.05, 0.02, 0.235]}>
          <mesh>
            <torusGeometry args={[0.26, 0.035, 16, 64]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.22, 48]} />
            <Shell finish={p.finish} color="#E6E7EB" />
          </mesh>
          <group ref={hub}>
            <mesh position={[0, 0, 0.01]}>
              <boxGeometry args={[0.3, 0.05, 0.02]} />
              <meshStandardMaterial color="#9EA3AD" />
            </mesh>
          </group>
        </group>
        {/* lock button */}
        <RoundedBox args={[0.26, 0.1, 0.22]} radius={0.04} smoothness={4} position={[-0.15, 0.57, 0]}>
          <Shell finish={p.finish} color="#E6E7EB" />
        </RoundedBox>
        {/* the tape, scaled from the case mouth */}
        <group ref={tape} position={[0.5, -0.42, 0]}>
          <mesh position={[TAPE / 2, 0, 0]}>
            <boxGeometry args={[TAPE, 0.16, 0.02]} />
            <meshStandardMaterial ref={tapeMat} color={light} emissive={light} emissiveIntensity={1.1} />
          </mesh>
        </group>
        <group ref={tab} position={[1.4, -0.42, 0]}>
          <RoundedBox args={[0.05, 0.26, 0.12]} radius={0.02} smoothness={4}>
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </RoundedBox>
        </group>
      </group>
    </IconMotion>
  );
}
