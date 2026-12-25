import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Kiln Stems',
  description: 'Project card for the remix stems pack: a small white four-channel mixer with glowing faders that ride the mix. The light is seeded by the project name.',
  tags: ['card', 'music', 'mixer', 'stems', 'remix', 'project'],
};

export const schema = beamSchema({ name: 'Kiln Stems', light: '#4FBF8F' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'remix-contest': { name: 'Remix Contest' },
  'live-mix': { name: 'Rooftop Live Mix' },
  sage: { lightMode: 'custom', light: '#5CCB95' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E7ED" metalness={0.72} roughness={0.26} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Vocals, guitar, bass, drums: where each fader rests, and how it rides. */
const CHANNELS = [
  { x: -0.6, rest: 0.16, cycles: 1, phase: 0 },
  { x: -0.2, rest: -0.12, cycles: 2, phase: 0.5 },
  { x: 0.2, rest: 0.26, cycles: 1, phase: 0.5 },
  { x: 0.6, rest: 0.02, cycles: 2, phase: 0 },
];
const TRAVEL = 0.36;

export default function KilnStems(p: P) {
  const light = beamLight(p).color;
  const caps = useRef<(THREE.Group | null)[]>([]);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const knobs = useRef<(THREE.Group | null)[]>([]);

  // Idle: the faders ride against each other. Hover pushes them all up; a click bumps the desk.
  useLoop((m) => {
    CHANNELS.forEach((c, i) => {
      const y = THREE.MathUtils.clamp(c.rest + wave(m.t, c.cycles, c.phase) * 0.17 + m.hover * 0.12 - pressBounce(m.pressAge) * 0.2, -TRAVEL, TRAVEL);
      const cap = caps.current[i];
      if (cap) cap.position.y = -0.2 + y;
      const mat = mats.current[i];
      if (mat) mat.emissiveIntensity = 0.65 + ((y + TRAVEL) / (TRAVEL * 2)) * 0.7 + m.hover * 0.4;
      const k = knobs.current[i];
      if (k) k.rotation.z = c.rest * 4 + wave(m.t, 1, c.phase) * 0.5;
    });
  });

  return (
    <IconMotion seed={58}>
      {/* Built flat facing the camera, then leaned back like a desk. */}
      <group rotation={[-0.62, 0.22, -0.02]} position={[0, -0.12, 0]} scale={1.16}>
        <RoundedBox args={[1.9, 1.62, 0.26]} radius={0.12} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <RoundedBox args={[1.68, 1.4, 0.04]} radius={0.02} smoothness={4} position={[0, 0, 0.125]}>
          <meshStandardMaterial color="#1D1E24" roughness={0.45} />
        </RoundedBox>
        {CHANNELS.map((c, i) => (
          <group key={i} position={[c.x, 0, 0.15]}>
            <group ref={(el) => void (knobs.current[i] = el)} position={[0, 0.48, 0.05]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.105, 0.125, 0.14, 40]} />
                <Shell finish={p.finish} />
              </mesh>
              <mesh position={[0, 0.06, 0.073]}>
                <boxGeometry args={[0.022, 0.075, 0.012]} />
                <meshStandardMaterial color="#1D1E24" roughness={0.5} />
              </mesh>
            </group>
            {/* Slot and scale marks */}
            <mesh position={[0, -0.2, 0.002]}>
              <boxGeometry args={[0.045, 0.86, 0.012]} />
              <meshStandardMaterial color="#050508" roughness={0.6} />
            </mesh>
            {[-0.36, -0.18, 0, 0.18, 0.36].map((y) => (
              <mesh key={y} position={[0.135, -0.2 + y, 0.002]}>
                <boxGeometry args={[0.05, 0.01, 0.006]} />
                <meshStandardMaterial color="#8E929C" />
              </mesh>
            ))}
            <group ref={(el) => void (caps.current[i] = el)} position={[0, -0.2 + c.rest, 0.07]}>
              <RoundedBox args={[0.27, 0.22, 0.14]} radius={0.035} smoothness={5}>
                <Shell finish={p.finish} />
              </RoundedBox>
              <mesh position={[0, 0, 0.068]}>
                <boxGeometry args={[0.272, 0.085, 0.02]} />
                <meshStandardMaterial ref={(el) => void (mats.current[i] = el)} color="#000000" emissive={light} emissiveIntensity={1} roughness={1} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
