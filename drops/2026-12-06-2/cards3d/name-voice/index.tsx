import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Name Voice',
  description: 'Project card for Sleighmail’s Name Voice engine (Santa says your child’s name): a glossy vintage stage mic with a glowing grille band and voice rings.',
  tags: ['card', 'voice', 'microphone', 'name', 'project'],
};

export const schema = beamSchema({ name: 'Name Voice' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'say-it-right': { name: 'Say It Right' },
  'santa-studio': { name: 'Santa Studio' },
  coral: { lightMode: 'custom', light: '#FF4F6D' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFF2" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F4" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function NameVoice(p: P) {
  const light = beamLight(p).color;
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const head = useRef<THREE.Group>(null);

  // Idle: the grille band pulses like speech (4 syllables a loop: "Ma-ya, hel-lo"),
  // voice rings ripple out. Hover: louder. Click: the head nods.
  useLoop((m) => {
    const talk = Math.max(0, wave(m.t, 4)) * (0.7 + 0.3 * Math.max(0, wave(m.t, 1)));
    if (band.current) band.current.emissiveIntensity = 1 + talk * 2.2 + m.hover * 1.2;
    rings.current.forEach((r, i) => {
      if (!r) return;
      const u = cycle(m.t, 2, i * 0.5);
      const s = 0.55 + u * 0.75;
      r.scale.set(s, s, s);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - u) * (0.8 + m.hover * 0.2);
    });
    if (head.current) head.current.rotation.x = pressBounce(m.pressAge) * 0.35;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.1, -0.5, 0]} position={[0, 0.05, 0]} scale={1.3}>
        {/* voice rings behind the head */}
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[0, 0.45, -0.1]}>
            <torusGeometry args={[0.7, 0.02, 8, 64]} />
            <meshBasicMaterial color={light} transparent opacity={0.4} depthWrite={false} />
          </mesh>
        ))}
        <group ref={head} position={[0, 0.45, 0]}>
          {/* capsule head */}
          <mesh scale={[1, 1.22, 1]}>
            <sphereGeometry args={[0.36, 48, 48]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing grille band */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.37, 0.045, 20, 64]} />
            <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
          </mesh>
          {/* grille slits */}
          {[-0.22, -0.11, 0.11, 0.22].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[Math.sqrt(Math.max(0.01, 0.36 * 0.36 - (y / 1.22) ** 2)) + 0.004, 0.008, 8, 64]} />
              <meshStandardMaterial color="#B9B6BE" roughness={0.4} />
            </mesh>
          ))}
        </group>
        {/* neck, yoke and stand */}
        <mesh position={[0, -0.12, 0]}>
          <cylinderGeometry args={[0.1, 0.14, 0.3, 32]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.55, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.6, 16]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.86, 0]}>
          <cylinderGeometry args={[0.36, 0.42, 0.08, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.81, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.3, 0.012, 8, 48]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.9} />
        </mesh>
      </group>
    </IconMotion>
  );
}
