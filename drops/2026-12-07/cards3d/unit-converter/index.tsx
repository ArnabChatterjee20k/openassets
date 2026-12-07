import { useMemo, useRef, type RefObject } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Unit Converter',
  description: 'Project card for Sumline\'s unit engine ("5 km in miles", "350°F in C"): a glossy white tape measure whose glowing tape breathes in and out, lit by beams seeded from the project name.',
  tags: ['card', 'units', 'convert', 'tape measure', 'project'],
};

export const schema = beamSchema({ name: 'Unit Converter' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'recipe-scaler': { name: 'Recipe Scaler' },
  'metric-mode': { name: 'Metric Mode' },
  amber: { lightMode: 'custom', light: '#FFD600' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEF4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const TAPE = 1.1; // full tape length

export default function UnitConverter(p: P) {
  const light = beamLight(p).color;
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: light, emissive: light, emissiveIntensity: 1.3, toneMapped: false }), [light]);
  const tape = useRef<THREE.Group>(null);

  // Idle: the tape slides out and back twice per loop. Hover pulls it further;
  // a click snaps it back in with a rattle.
  useLoop((m) => {
    const out = 0.62 + wave(m.t, 2) * 0.12 + m.hover * 0.22 - Math.abs(pressBounce(m.pressAge)) * 0.5;
    if (tape.current) tape.current.scale.x = Math.max(0.15, out);
    mat.emissiveIntensity = 1.3 + m.hover * 0.9;
  });

  return (
    <IconMotion seed={91} float={0.05}>
      <group position={[-0.42, -0.1, 0]} rotation={[0.12, -0.25, 0]} scale={1.25}>
        {/* tape, pivoting from the case mouth so it extends to the right */}
        <group ref={tape} position={[0.45, -0.42, 0]}>
          <mesh position={[TAPE / 2, 0, 0]} material={mat}>
            <boxGeometry args={[TAPE, 0.04, 0.3]} />
          </mesh>
          {Array.from({ length: 10 }, (_, i) => (
            <mesh key={i} position={[0.08 + i * 0.1, 0.022, 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.012, i % 2 ? 0.08 : 0.14]} />
              <meshBasicMaterial color="#120018" />
            </mesh>
          ))}
        </group>
        {/* hook at the tape's end rides outside the scaled group so it doesn't stretch */}
        <Hook tapeRef={tape} p={p} />
        {/* case */}
        <RoundedBox args={[1.05, 1.0, 0.46]} radius={0.22} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* hub on the face */}
        <mesh position={[0, 0.04, 0.23]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.3, 0.05, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0.04, 0.262]} material={mat}>
          <torusGeometry args={[0.2, 0.025, 16, 64]} />
        </mesh>
        {/* lock slider on top */}
        <RoundedBox args={[0.3, 0.1, 0.16]} radius={0.04} smoothness={3} position={[-0.1, 0.52, 0]}>
          <meshPhysicalMaterial color="#2A2230" roughness={0.4} clearcoat={0.5} />
        </RoundedBox>
        {/* belt clip shadow line */}
        <mesh position={[0, -0.42, 0.235]}>
          <boxGeometry args={[0.7, 0.012, 0.01]} />
          <meshBasicMaterial color="#C9C2D2" />
        </mesh>
      </group>
    </IconMotion>
  );
}

function Hook({ tapeRef, p }: { tapeRef: RefObject<THREE.Group | null>; p: P }) {
  const hook = useRef<THREE.Group>(null);
  useLoop(() => {
    if (hook.current && tapeRef.current) hook.current.position.x = 0.45 + TAPE * tapeRef.current.scale.x;
  });
  return (
    <group ref={hook} position={[0.45 + TAPE * 0.62, -0.42, 0]}>
      <RoundedBox args={[0.06, 0.16, 0.34]} radius={0.02} smoothness={3} position={[0.02, -0.05, 0]}>
        {/* the hook is always bare metal, whatever the case finish */}
        <meshStandardMaterial color={p.finish === 'chrome' ? '#B9BEC8' : '#D8DCE3'} metalness={1} roughness={0.25} />
      </RoundedBox>
    </group>
  );
}
