import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Top Artists',
  description: 'Project card for Backspin Top Artists: a glossy white stage microphone with a glowing grille band, lit by beams seeded from the project name.',
  tags: ['card', 'artists', 'microphone', 'music', 'project'],
};

export const schema = beamSchema({ name: 'Top Artists' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'on-tour': { name: 'On Tour' },
  'live-sets': { name: 'Live Sets' },
  terracotta: { lightMode: 'custom', light: '#E0694F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function TopArtists(p: P) {
  const light = beamLight(p).color;
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const head = useRef<THREE.Group>(null);

  // Idle: the grille band pulses like a level meter, with a quick double flash
  // once per loop; hover brightens it; a click makes the head nod.
  useLoop((m) => {
    if (band.current) band.current.emissiveIntensity = 1.1 + (wave(m.t, 4) * 0.5 + 0.5) * 0.6 + blink(m.t, 0.7, 0.03) * 1.5 + m.hover * 0.9;
    if (head.current) head.current.rotation.x = pressBounce(m.pressAge) * 0.25;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.1, -0.3, -0.4]} position={[0.1, 0.05, 0]} scale={1.3}>
        {/* handle: tapered body */}
        <mesh position={[0, -0.55, 0]}>
          <cylinderGeometry args={[0.2, 0.12, 1.1, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -1.12, 0]}>
          <sphereGeometry args={[0.12, 32, 16]} />
          <Shell finish={p.finish} />
        </mesh>
        <group ref={head}>
          {/* neck collar */}
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.27, 0.22, 0.16, 48]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing band */}
          <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.28, 0.05, 16, 64]} />
            <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.3} roughness={0.3} />
          </mesh>
          {/* ball grille */}
          <mesh position={[0, 0.42, 0]}>
            <sphereGeometry args={[0.36, 48, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* grille ribs */}
          {[-0.18, 0, 0.18].map((y) => (
            <mesh key={y} position={[0, 0.42 + y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[Math.sqrt(0.36 * 0.36 - y * y) + 0.004, 0.012, 8, 64]} />
              <meshStandardMaterial color="#B9B6B2" metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
