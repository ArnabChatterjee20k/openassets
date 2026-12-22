import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Birthdays',
  description: 'Project card for Overlap Birthdays & Anniversaries: a glossy white two-tier cake with one candle whose flame glows in the seeded light.',
  tags: ['card', 'birthday', 'anniversary', 'cake', 'project'],
};

export const schema = beamSchema({ name: 'Birthdays' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  anniversaries: { name: 'Anniversaries' },
  'team-moments': { name: 'Team Moments' },
  sunny: { lightMode: 'custom', light: '#FFE800' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E9EE" metalness={1} roughness={0.34} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3EF" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

// Lathe profile of a drip of icing around a tier's rim.
function Drips({ r, y, n }: { r: number; y: number; n: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const len = 0.08 + ((i * 37) % 5) * 0.025;
        return (
          <mesh key={i} position={[Math.cos(a) * r, y - len / 2, Math.sin(a) * r]}>
            <capsuleGeometry args={[0.045, len, 6, 12]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.25} clearcoat={1} />
          </mesh>
        );
      })}
    </>
  );
}

export default function Birthdays(p: P) {
  const light = beamLight(p).color;
  const flame = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.MeshBasicMaterial>(null);

  // Idle: the flame wobbles and flickers; hover makes it bigger; click blows it (it dips, then relights).
  useLoop((m) => {
    const blow = Number.isFinite(m.pressAge) && m.pressAge < 1.2 ? Math.sin(Math.min(1, m.pressAge / 1.2) * Math.PI) : 0;
    const f = 1 + wave(m.t, 4) * 0.06 + flicker(m.t, 0.4) * 0.25 + m.hover * 0.25;
    if (flame.current) {
      flame.current.scale.set(f * (1 - blow * 0.6), f * (1 - blow * 0.75) * (1 + wave(m.t, 8) * 0.05), f * (1 - blow * 0.6));
      flame.current.rotation.z = wave(m.t, 2) * 0.12 + blow * 0.5 + pressBounce(m.pressAge) * 0.3;
      (flame.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.2 * f * (1 - blow * 0.7);
    }
    if (halo.current) halo.current.opacity = (0.25 + flicker(m.t, 0.4) * 0.2 + m.hover * 0.15) * (1 - blow);
  });

  return (
    <IconMotion seed={57}>
      <group rotation={[0.32, -0.3, 0]} position={[0, -0.5, 0]} scale={1}>
        {/* Plate */}
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[1.0, 0.92, 0.08, 64]} />
          <Shell finish={p.finish === 'matte' ? 'glossy' : p.finish} />
        </mesh>
        {/* Bottom tier */}
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.78, 0.78, 0.6, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.76, 0.05, 16, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        <Drips r={0.79} y={0.58} n={14} />
        {/* Top tier */}
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.5, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.48, 0.045, 16, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        <Drips r={0.51} y={1.08} n={10} />
        {/* Candle */}
        <mesh position={[0, 1.33, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.42, 24]} />
          <meshPhysicalMaterial color="#FBF6EC" roughness={0.4} clearcoat={0.5} />
        </mesh>
        {/* Flame: the glowing accent */}
        <mesh ref={flame} position={[0, 1.66, 0]}>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2.2} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.66, 0]}>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshBasicMaterial ref={halo} color={light} transparent opacity={0.3} depthWrite={false} />
        </mesh>
      </group>
    </IconMotion>
  );
}
