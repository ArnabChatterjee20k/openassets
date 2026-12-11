import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'AI Voiceover',
  description: 'Project card for Reelway AI Voiceover: a glossy white studio microphone on a yoke, with a level ring that pulses in the card light like a voice.',
  tags: ['card', 'microphone', 'voiceover', 'audio', 'project'],
};

export const schema = beamSchema({ name: 'AI Voiceover' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'voice-clone': { name: 'Voice Clone' },
  'narrator-pro': { name: 'Narrator Pro' },
  lime: { lightMode: 'custom', light: '#2BB24C' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function AiVoiceover(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const ringMesh = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Group>(null);

  // Idle: the level ring pulses with a syllable rhythm. Hover = louder; click = a shout and a nod.
  useLoop((m) => {
    const speech = Math.abs(wave(m.t, 4) * 0.6 + wave(m.t, 7, 0.3) * 0.4);
    const press = pressBounce(m.pressAge);
    if (ring.current) ring.current.emissiveIntensity = 0.9 + speech * 1.6 * (1 + m.hover) + Math.abs(press) * 2;
    if (ringMesh.current) ringMesh.current.scale.setScalar(1 + speech * 0.05 + Math.abs(press) * 0.1);
    if (head.current) head.current.rotation.x = -0.12 + wave(m.t, 1) * 0.05 + press * 0.25;
  });

  return (
    <IconMotion seed={57}>
      <group position={[0, -0.12, 0]} rotation={[0.1, -0.3, 0]} scale={1.2}>
        {/* base and stem */}
        <mesh position={[0, -0.78, 0]}>
          <cylinderGeometry args={[0.42, 0.46, 0.1, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.6, 24]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        {/* yoke */}
        <mesh position={[0, 0.15, 0]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.5, 0.045, 16, 48, Math.PI]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        <group ref={head} position={[0, 0.2, 0]}>
          {/* capsule body */}
          <mesh>
            <capsuleGeometry args={[0.36, 0.55, 12, 48]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* grille rings */}
          {[0.08, 0.2, 0.32].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.365, 0.012, 8, 48]} />
              <meshStandardMaterial color="#A9ADB6" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
          {/* glowing level ring */}
          <mesh ref={ringMesh} position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38, 0.045, 16, 64]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
          </mesh>
          {/* yoke pivots */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.45, -0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.07, 0.07, 0.1, 20]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
            </mesh>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
