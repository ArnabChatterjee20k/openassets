import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Voice Library',
  description: "Project card for Fathom's Voice Library (40 narrator voices in 29 languages): glossy white headphones with glowing ear cups, lit by beams seeded from the project name.",
  tags: ['fathom', 'card', 'voices', 'headphones', 'project'],
};

export const schema = beamSchema({ name: 'Voice Library' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'voice-clone': { name: 'Voice Clone' },
  'listen-later': { name: 'Listen Later' },
  coral: { lightMode: 'custom', light: '#FF7A59' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function VoiceLibrary(p: P) {
  const light = beamLight(p).color;
  const glows = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const band = useRef<THREE.Group>(null);

  // Idle: the cups glow in alternation (left voice / right voice); hover brightens; click squeezes the band.
  useLoop((m) => {
    glows.current.forEach((g, i) => {
      if (g) g.emissiveIntensity = 1 + (0.5 + 0.5 * wave(m.t, 2, i * 0.5)) * 1.1 + m.hover * 0.8;
    });
    if (band.current) {
      const s = 1 - pressBounce(m.pressAge) * 0.12;
      band.current.scale.set(s, 1, 1);
    }
  });

  return (
    <IconMotion seed={57}>
      <group position={[0, -0.05, 0]} rotation={[0.12, -0.22, 0]} scale={1.15}>
        <group ref={band}>
          {/* headband */}
          <mesh position={[0, 0.05, 0]}>
            <torusGeometry args={[0.82, 0.09, 24, 64, Math.PI]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* inner cushion strip */}
          <mesh position={[0, 0.05, 0]} scale={[1, 1, 0.8]}>
            <torusGeometry args={[0.72, 0.05, 16, 64, Math.PI]} />
            <meshPhysicalMaterial color="#C7CCD4" roughness={0.6} />
          </mesh>
          {/* ear cups */}
          {[-1, 1].map((side, i) => (
            <group key={side} position={[side * 0.84, -0.38, 0]} rotation={[0, 0, 0]}>
              <mesh position={[0, 0.3, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 0.3, 16]} />
                <meshStandardMaterial color="#B9BEC7" metalness={1} roughness={0.3} />
              </mesh>
              <RoundedBox args={[0.32, 0.72, 0.6]} radius={0.15} smoothness={8}>
                <Shell finish={p.finish} />
              </RoundedBox>
              {/* glowing outer ring on the cup */}
              <mesh position={[side * 0.17, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1.25, 1, 1]}>
                <torusGeometry args={[0.22, 0.05, 16, 48]} />
                <meshStandardMaterial ref={(el) => void (glows.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.5} toneMapped={false} />
              </mesh>
              {/* cushion */}
              <RoundedBox args={[0.14, 0.66, 0.54]} radius={0.06} smoothness={4} position={[-side * 0.2, 0, 0]}>
                <meshPhysicalMaterial color="#D9DDE3" roughness={0.7} sheen={0.5} sheenColor="#ffffff" />
              </RoundedBox>
            </group>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
