import { useRef } from 'react';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Voice Scroll',
  description: 'Project card for Eyeline Voice Scroll: a glossy white desk microphone with a glowing level ring that pulses as if you were speaking, lit by beams seeded from the name.',
  tags: ['card', 'microphone', 'voice', 'feature', 'eyeline'],
};

export const schema = beamSchema({ name: 'Voice Scroll' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'podcast-mode': { name: 'Podcast Mode' },
  dictation: { name: 'Dictation' },
  tally: { lightMode: 'custom', light: '#E3000F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1EE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F1" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function VoiceScroll(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const ringMesh = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Group>(null);

  // Idle: the level ring pulses with a speech-like rhythm; hover talks louder; a click nods the head.
  useLoop((m) => {
    const speech = Math.max(0, wave(m.t, 4) * 0.6 + wave(m.t, 6, 0.3) * 0.4);
    if (ring.current) ring.current.emissiveIntensity = 1 + speech * 1.6 + m.hover * 1;
    if (ringMesh.current) ringMesh.current.scale.setScalar(1 + speech * 0.05 + m.hover * 0.04);
    if (head.current) head.current.rotation.x = -0.18 + pressBounce(m.pressAge) * 0.5;
  });

  return (
    <IconMotion seed={23}>
      <group position={[0, -0.2, 0]} rotation={[0.1, -0.3, 0]} scale={1.3}>
        {/* Weighted base and stem */}
        <mesh position={[0, -0.7, 0]}>
          <cylinderGeometry args={[0.5, 0.56, 0.12, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.6, 16]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        <group ref={head} position={[0, -0.05, 0]}>
          {/* Yoke */}
          <mesh rotation={[0, 0, Math.PI]} position={[0, 0.46, 0]}>
            <torusGeometry args={[0.42, 0.04, 16, 48, Math.PI]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          {/* Capsule: a capped cylinder */}
          <mesh position={[0, 0.55, 0]}>
            <capsuleGeometry args={[0.3, 0.5, 12, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* Grille bands */}
          {[0.75, 0.62, 0.49].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.302, 0.012, 8, 48]} />
              <meshStandardMaterial color="#B8BBC2" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
          {/* Glowing level ring */}
          <mesh ref={ringMesh} position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.31, 0.065, 16, 64]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={2} roughness={0.3} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
