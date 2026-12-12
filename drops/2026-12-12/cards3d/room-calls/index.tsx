import { useRef } from 'react';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Room Calls',
  description: 'Project card for Housecall Room Calls (group voice rooms): a glossy white retro handset with a glowing voice-level band, lit by beams seeded from the project name.',
  tags: ['card', 'call', 'voice', 'handset', 'project'],
};

export const schema = beamSchema({ name: 'Room Calls' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'party-line': { name: 'Party Line' },
  'late-night': { name: 'Late-Night Clean' },
  orange: { lightMode: 'custom', light: '#D96C3D' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEE8" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3EE" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function RoomCalls(p: P) {
  const light = beamLight(p).color;
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  const set = useRef<THREE.Group>(null);

  // Idle: the voice band pulses like someone talking, level bars bob;
  // hover turns the volume up; click rattles the handset like a ring.
  useLoop((m) => {
    const talk = 0.5 + 0.5 * Math.abs(wave(m.t, 4) * wave(m.t, 3, 0.2));
    if (band.current) band.current.emissiveIntensity = 1.1 + talk * 1.4 + m.hover * 1;
    bars.current.forEach((b, i) => {
      if (b) b.scale.y = 0.5 + Math.abs(wave(m.t, 4 + i, i * 0.17)) * (0.9 + m.hover * 0.6);
    });
    if (set.current) set.current.rotation.z = 0.42 + pressBounce(m.pressAge) * 0.35;
  });

  return (
    <IconMotion seed={23}>
      <group position={[-0.15, -0.05, 0]} rotation={[-0.75, -0.25, 0]} scale={1.45}>
        <group ref={set} rotation={[0, 0, 0.42]}>
          {/* grip */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.15, 1.1, 10, 24]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* ear + mouth cups */}
          {[-0.72, 0.72].map((x) => (
            <group key={x} position={[x, -0.12, 0]}>
              <mesh scale={[1, 0.62, 1]}>
                <sphereGeometry args={[0.3, 40, 32]} />
                <Shell finish={p.finish} />
              </mesh>
              <mesh position={[0, -0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.2, 0.025, 12, 40]} />
                <meshStandardMaterial color="#9EA3AD" metalness={0.6} roughness={0.35} />
              </mesh>
            </group>
          ))}
          {/* glowing voice band round the grip */}
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.165, 0.035, 16, 48]} />
            <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
        </group>
        {/* voice level bars floating beside it */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => void (bars.current[i] = el)} position={[0.88 + i * 0.13, 0.42, 0.35]} rotation={[0.75, 0, 0]}>
            <capsuleGeometry args={[0.035, 0.22, 6, 12]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
