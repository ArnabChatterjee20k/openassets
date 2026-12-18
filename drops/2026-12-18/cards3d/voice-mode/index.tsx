import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Voice Mode',
  description: 'Project card for Sotto Voice Mode: a glossy white studio mic on a yoke with a glowing grille band, lit by beams seeded from the project name.',
  tags: ['card', 'voice', 'microphone', 'feature', 'project'],
};

export const schema = beamSchema({ name: 'Voice Mode' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dictation: { name: 'Dictation' },
  'hey-sotto': { name: 'Hey Sotto' },
  lilac: { lightMode: 'custom', light: '#8E7BFF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F3F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function VoiceMode(p: P) {
  const light = beamLight(p).color;
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const head = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: the band pulses like a voice level, sound rings ripple out; hover
  // makes it louder, a click nods the capsule on its yoke.
  useLoop((m) => {
    const level = 0.5 + 0.5 * Math.abs(wave(m.t, 4) * 0.6 + wave(m.t, 6, 0.3) * 0.4);
    if (band.current) band.current.emissiveIntensity = 0.9 + level * 1.4 + m.hover * 1 + blink(m.t, 0.5, 0.04) * 1.5;
    if (head.current) head.current.rotation.x = -0.12 + wave(m.t, 1) * 0.04 + pressBounce(m.pressAge) * 0.5;
    rings.current.forEach((r, i) => {
      if (!r) return;
      const u = ((m.t / 4) * 2 + i * 0.5) % 1;
      r.scale.setScalar(1 + u * 0.9);
      (r.material as THREE.MeshStandardMaterial).opacity = (1 - u) * (0.45 + m.hover * 0.4);
    });
  });

  return (
    <IconMotion seed={23}>
      <group position={[0, -0.15, 0]} rotation={[0.12, -0.35, 0]} scale={1.12}>
        {/* base and stem */}
        <mesh position={[0, -0.92, 0]}>
          <cylinderGeometry args={[0.5, 0.56, 0.12, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.55, 24]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* yoke */}
        <mesh position={[0, 0.05, 0]} rotation={[0, Math.PI / 2, Math.PI]}>
          <torusGeometry args={[0.46, 0.045, 16, 48, Math.PI]} />
          <Shell finish={p.finish} />
        </mesh>
        <group ref={head} position={[0, 0.2, 0]}>
          <mesh>
            <capsuleGeometry args={[0.34, 0.55, 12, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing grille band */}
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.355, 0.355, 0.12, 48]} />
            <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} toneMapped={false} />
          </mesh>
          {/* grille slots */}
          {[-0.18, 0, 0.18].map((x) => (
            <mesh key={x} position={[x, 0.3, 0.3]} rotation={[-0.25, 0, 0]}>
              <capsuleGeometry args={[0.025, 0.24, 6, 12]} />
              <meshStandardMaterial color="#9EA3AD" roughness={0.5} />
            </mesh>
          ))}
        </group>
        {/* sound rings */}
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[0, 0.2, -0.05]}>
            <torusGeometry args={[0.62, 0.012, 8, 64]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.5} transparent opacity={0.3} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
