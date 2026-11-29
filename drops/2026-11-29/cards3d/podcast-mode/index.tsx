import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Podcast Mode',
  description: 'Project card for Fathom Podcast Mode (turn a PDF into a two-host episode): a glossy white studio mic with a glowing ring, lit by beams seeded from the project name.',
  tags: ['fathom', 'card', 'podcast', 'microphone', 'project'],
};

export const schema = beamSchema({ name: 'Podcast Mode' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  briefings: { name: 'Daily Briefings' },
  'study-mode': { name: 'Study Mode' },
  biolume: { lightMode: 'custom', light: '#2EF2C4', background: '#021B26' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function PodcastMode(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const head = useRef<THREE.Group>(null);

  // Idle: the "on air" ring pulses like a voice level; hover brightens; click nods the mic.
  useLoop((m) => {
    if (ring.current) ring.current.emissiveIntensity = 1.1 + (0.5 + 0.5 * wave(m.t, 4)) * 0.9 * (0.6 + 0.4 * (0.5 + 0.5 * wave(m.t, 1))) + m.hover;
    if (head.current) head.current.rotation.x = 0.18 + wave(m.t, 1, 0.1) * 0.04 + pressBounce(m.pressAge) * 0.3;
  });

  return (
    <IconMotion seed={41}>
      <group position={[0, -0.05, 0]} rotation={[0, -0.4, 0]} scale={1.2}>
        {/* base + stem */}
        <mesh position={[0, -0.9, 0]}>
          <cylinderGeometry args={[0.5, 0.56, 0.12, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.75, 20]} />
          <meshStandardMaterial color="#B9BEC7" metalness={1} roughness={0.28} />
        </mesh>
        {/* yoke */}
        <mesh position={[0, -0.12, 0]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.46, 0.04, 16, 48, Math.PI]} />
          <meshStandardMaterial color="#B9BEC7" metalness={1} roughness={0.28} />
        </mesh>
        {/* capsule head */}
        <group ref={head} position={[0, 0.25, 0]} rotation={[0.18, 0, 0]}>
          <RoundedBox args={[0.74, 1.1, 0.74]} radius={0.36} smoothness={10}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* grille bands */}
          {[-0.18, 0, 0.18].map((y) => (
            <mesh key={y} position={[0, y + 0.12, 0]}>
              <cylinderGeometry args={[0.375, 0.375, 0.03, 48]} />
              <meshStandardMaterial color="#AEB4BE" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
          {/* glowing on-air ring */}
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.07, 48]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
