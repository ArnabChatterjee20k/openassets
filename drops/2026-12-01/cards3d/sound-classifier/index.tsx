import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Sound Classifier',
  description: 'Project card for Tessel’s Sound Classifier: a white studio microphone on a yoke with a glowing band that pulses like it’s listening.',
  tags: ['card', 'microphone', 'audio', 'sound classifier', 'project'],
};

export const schema = beamSchema({ name: 'Sound Classifier' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'bird-calls': { name: 'Bird Calls' },
  'clap-counter': { name: 'Clap Counter' },
  cobalt: { lightMode: 'custom', light: '#3D7BFF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3EF" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SoundClassifierCard(p: P) {
  const light = beamLight(p).color;
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const head = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: band pulses on a 4-per-loop beat, head nods slightly; hover listens harder; click wobbles the head.
  useLoop((m) => {
    const beat = Math.max(0, wave(m.t, 4));
    if (band.current) band.current.emissiveIntensity = 1.1 + beat * 1.2 + m.hover * 0.8;
    if (head.current) head.current.rotation.x = -0.12 + wave(m.t, 1) * 0.06 + pressBounce(m.pressAge) * 0.4;
    rings.current.forEach((r, i) => {
      if (!r) return;
      const u = (((m.t / 4) * 2 + i * 0.5) % 1 + 1) % 1;
      r.scale.setScalar(0.6 + u * 0.9);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - u) * (0.35 + m.hover * 0.35);
    });
  });

  const grille = new THREE.Color('#BDBAB3');

  return (
    <IconMotion seed={57}>
      <group position={[0, -0.18, 0]} rotation={[0.1, -0.35, 0]} scale={1.3}>
        {/* sound rings radiating behind the head */}
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[0, 0.42, -0.2]}>
            <torusGeometry args={[0.55, 0.022, 8, 64]} />
            <meshBasicMaterial color={light} transparent opacity={0.3} toneMapped={false} />
          </mesh>
        ))}
        <group ref={head} position={[0, 0.42, 0]}>
          {/* capsule head: two hemispheres + body */}
          <mesh>
            <capsuleGeometry args={[0.32, 0.38, 16, 48]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* grille lines */}
          {[-0.12, 0, 0.12, 0.24].map((y) => (
            <mesh key={y} position={[0, y + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.322, 0.008, 8, 64]} />
              <meshStandardMaterial color={grille} roughness={0.4} />
            </mesh>
          ))}
          {/* glowing band */}
          <mesh position={[0, -0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.335, 0.065, 16, 64]} />
            <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
          </mesh>
        </group>
        {/* yoke */}
        <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.44, 0.04, 16, 48, Math.PI]} />
          <Shell finish={p.finish === 'chrome' ? 'glossy' : 'chrome'} />
        </mesh>
        {/* stem + base */}
        <mesh position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.5, 24]} />
          <Shell finish={p.finish === 'chrome' ? 'glossy' : 'chrome'} />
        </mesh>
        <mesh position={[0, -0.52, 0]}>
          <cylinderGeometry args={[0.42, 0.46, 0.1, 48]} />
          <Shell finish={p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
