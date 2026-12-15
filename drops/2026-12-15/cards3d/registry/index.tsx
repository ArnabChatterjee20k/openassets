import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Burnish Registry',
  description: 'Project card for the Burnish Registry: a glossy white parcel sealed with a glowing tape band, lit by beams seeded from the project name.',
  tags: ['card', 'registry', 'package', 'developer', 'project'],
};

export const schema = beamSchema({ name: 'Burnish Registry' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'npm-mirror': { name: 'npm Mirror' },
  'artifacts': { name: 'Build Artifacts' },
  electric: { lightMode: 'custom', light: '#3D5AFE' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55, beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.9} roughness={0.38} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.78} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F8" roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Registry(p: P) {
  const light = beamLight(p).color;
  const tape = useRef<THREE.MeshStandardMaterial>(null);
  const tapeTop = useRef<THREE.MeshStandardMaterial>(null);
  const flapL = useRef<THREE.Group>(null);
  const flapR = useRef<THREE.Group>(null);

  // Idle: the tape's light runs like a progress pulse; hover lifts the flaps a touch; click pops them.
  useLoop((m) => {
    const pulse = 1.1 + (wave(m.t, 2) * 0.5 + 0.5) * 0.9 + m.hover * 0.9;
    if (tape.current) tape.current.emissiveIntensity = pulse;
    if (tapeTop.current) tapeTop.current.emissiveIntensity = pulse + Math.sin(cycle(m.t, 1) * Math.PI) * 0.4;
    const open = m.hover * 0.22 + Math.abs(pressBounce(m.pressAge)) * 0.5;
    if (flapL.current) flapL.current.rotation.z = open;
    if (flapR.current) flapR.current.rotation.z = -open;
  });

  return (
    <IconMotion seed={41}>
      <group rotation={[0.38, -0.62, 0]} position={[0, -0.1, 0]} scale={1.2}>
        <RoundedBox args={[1.5, 1.0, 1.1]} radius={0.08} smoothness={4}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* top flaps, hinged on the outer edges */}
        <group ref={flapL} position={[-0.75, 0.5, 0]}>
          <RoundedBox args={[0.75, 0.05, 1.1]} radius={0.02} smoothness={3} position={[0.375, 0.025, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
        </group>
        <group ref={flapR} position={[0.75, 0.5, 0]}>
          <RoundedBox args={[0.75, 0.05, 1.1]} radius={0.02} smoothness={3} position={[-0.375, 0.025, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
        </group>
        {/* the glowing tape band: around the sides, across the top seam */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.26, 1.02, 1.12]} />
          <meshStandardMaterial ref={tape} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[0.26, 0.02, 1.12]} />
          <meshStandardMaterial ref={tapeTop} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        {/* shipping label */}
        <mesh position={[-0.45, -0.12, 0.556]}>
          <planeGeometry args={[0.38, 0.28]} />
          <meshStandardMaterial color="#E3E6EC" roughness={0.6} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[-0.47 + (i === 2 ? -0.04 : 0), -0.04 - i * 0.07, 0.558]}>
            <planeGeometry args={[i === 2 ? 0.18 : 0.26, 0.028]} />
            <meshStandardMaterial color="#9EA3AD" />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
