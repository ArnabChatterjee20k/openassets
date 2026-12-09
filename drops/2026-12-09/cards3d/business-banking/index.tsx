import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Business Banking',
  description: 'Project card for Stampwell Business Banking: a glossy white vault with a glowing combination dial that spins open, lit by beams seeded from the project name.',
  tags: ['card', 'banking', 'vault', 'safe', 'project'],
};

export const schema = beamSchema({ name: 'Business Banking' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  treasury: { name: 'Treasury' },
  cards: { name: 'Corporate Cards' },
  cyan: { lightMode: 'custom', light: '#00F0FF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function BusinessBanking(p: P) {
  const light = beamLight(p).color;
  const dial = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the dial turns back and forth like a combination; hover spins it faster; click whirls it.
  useLoop((m) => {
    if (dial.current) {
      const press = Number.isFinite(m.pressAge) ? (1 - Math.exp(-m.pressAge * 3)) * Math.PI * 2 : 0;
      dial.current.rotation.z = wave(m.t, 1) * 1.2 + wave(m.t, 2, 0.1) * 0.3 * (1 + m.hover * 2) + press;
    }
    if (ring.current) ring.current.emissiveIntensity = 1.2 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + m.hover * 0.8 + Math.abs(pressBounce(m.pressAge)) * 2;
  });

  return (
    <IconMotion seed={67}>
      <group rotation={[0.12, 0.42, 0]} position={[0, -0.05, 0]} scale={0.9}>
        <RoundedBox args={[1.5, 1.5, 1.2]} radius={0.16} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* door panel */}
        <RoundedBox args={[1.22, 1.22, 0.1]} radius={0.08} smoothness={4} position={[0, 0, 0.62]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* hinges */}
        {[-0.4, 0.4].map((y) => (
          <mesh key={y} position={[-0.66, y, 0.62]}>
            <cylinderGeometry args={[0.05, 0.05, 0.22, 16]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
        ))}
        {/* feet */}
        {[-0.55, 0.55].map((x) => (
          <RoundedBox key={x} args={[0.24, 0.1, 0.9]} radius={0.04} smoothness={3} position={[x, -0.8, 0]}>
            <meshStandardMaterial color="#2A2A2E" roughness={0.5} />
          </RoundedBox>
        ))}
        {/* glowing dial ring + spinning knob with spokes */}
        <mesh position={[0, 0, 0.69]}>
          <torusGeometry args={[0.36, 0.04, 20, 64]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
        </mesh>
        <group ref={dial} position={[0, 0, 0.72]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.22, 0.12, 40]} />
            <meshPhysicalMaterial color="#E9E9EE" roughness={0.18} clearcoat={1} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]} position={[0, 0, 0.02]}>
              <boxGeometry args={[0.07, 0.62, 0.06]} />
              <meshPhysicalMaterial color="#E9E9EE" roughness={0.18} clearcoat={1} />
            </mesh>
          ))}
          <mesh position={[0, 0.27, 0.07]}>
            <sphereGeometry args={[0.04, 16, 16]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
