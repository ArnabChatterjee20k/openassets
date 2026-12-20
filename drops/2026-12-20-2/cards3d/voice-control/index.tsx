import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Voice Control',
  description: 'Project card for Mynah Voice Control: a glossy white studio mic whose grille ring glows and pulses like it is hearing you, lit by beams seeded from the project name.',
  tags: ['card', 'voice', 'microphone', 'feature', 'project'],
};

export const schema = beamSchema({ name: 'Voice Control' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dictation: { name: 'Dictation' },
  'wake-word': { name: 'Wake Word' },
  'swiss-red': { lightMode: 'custom', light: '#E3000F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1EE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F1" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function VoiceControl(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const head = useRef<THREE.Group>(null);

  // Idle: the grille ring pulses in syllables; hover makes it louder; click = a "tap" nod.
  useLoop((m) => {
    const syll = Math.max(0, wave(m.t, 4)) * Math.max(0, wave(m.t, 1, 0.1) * 0.5 + 0.5);
    if (ring.current) ring.current.emissiveIntensity = 1.4 + syll * 1.8 + m.hover * 1.2;
    if (head.current) head.current.rotation.x = 0.12 + pressBounce(m.pressAge) * 0.35;
  });

  return (
    <IconMotion seed={23}>
      <group position={[0, -0.02, 0]} rotation={[0.1, -0.35, 0]} scale={1.22}>
        {/* base */}
        <mesh position={[0, -0.82, 0]}>
          <cylinderGeometry args={[0.46, 0.52, 0.12, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* stem */}
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.6, 24]} />
          <meshStandardMaterial color="#B9BCC2" metalness={1} roughness={0.3} />
        </mesh>
        {/* yoke */}
        <mesh position={[0, 0.18, 0]} rotation={[0, Math.PI / 2, Math.PI]}>
          <torusGeometry args={[0.44, 0.05, 16, 64, Math.PI]} />
          <meshStandardMaterial color="#B9BCC2" metalness={1} roughness={0.3} />
        </mesh>
        <group ref={head} position={[0, 0.18, 0]}>
          {/* capsule body */}
          <mesh>
            <capsuleGeometry args={[0.36, 0.5, 16, 48]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* grille bands */}
          {[0.12, 0.26, 0.4].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.345 - (y > 0.3 ? 0.06 : 0), 0.018, 12, 64]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.28} />
            </mesh>
          ))}
          {/* glowing ring: the one accent */}
          <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.37, 0.065, 20, 64]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.8} roughness={0.3} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
