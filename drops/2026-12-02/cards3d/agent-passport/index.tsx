import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Agent Passport',
  description: 'Project card for Doorlist Agent Passport, the signed identity every AI agent carries: a glossy white ID badge on a clip with a glowing chip, lit by beams seeded from the project name.',
  tags: ['card', 'identity', 'badge', 'agent', 'project'],
};

export const schema = beamSchema({ name: 'Agent Passport' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'agent-id': { name: 'Agent ID' },
  'service-accounts': { name: 'Service Accounts' },
  ultraviolet: { lightMode: 'custom', light: '#B026FF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E7EE" metalness={0.85} roughness={0.32} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const Grey = () => <meshStandardMaterial color="#A6A3B0" roughness={0.5} />;

export default function AgentPassport(p: P) {
  const light = beamLight(p).color;
  const chip = useRef<THREE.MeshStandardMaterial>(null);
  const badge = useRef<THREE.Group>(null);

  // Idle: the chip pulses like it's being read, with a quick verify blink; the badge swings on its clip.
  // Hover brightens the chip; a click swings the badge.
  useLoop((m) => {
    if (chip.current) chip.current.emissiveIntensity = 1.1 + (wave(m.t, 2) * 0.5 + 0.5) * 0.7 + blink(m.t, 0.8, 0.04) * 1.5 + m.hover * 0.9;
    if (badge.current) badge.current.rotation.z = wave(m.t, 1, 0.1) * 0.06 + pressBounce(m.pressAge) * 0.35;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.1, -0.3, 0.06]} position={[0, -0.22, 0]} scale={1.22}>
        {/* clip ring + strap tab at the top */}
        <mesh position={[0, 0.98, 0]}>
          <torusGeometry args={[0.13, 0.035, 16, 40]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        <group ref={badge} position={[0, 0.86, 0]}>
          <RoundedBox args={[0.34, 0.2, 0.08]} radius={0.04} smoothness={4} position={[0, -0.02, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* the badge card hangs below the pivot */}
          <RoundedBox args={[1.05, 1.42, 0.1]} radius={0.09} smoothness={5} position={[0, -0.86, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* slot for the clip */}
          <RoundedBox args={[0.3, 0.06, 0.02]} radius={0.02} smoothness={3} position={[0, -0.26, 0.052]}>
            <Grey />
          </RoundedBox>
          {/* portrait window: a little agent head */}
          <RoundedBox args={[0.46, 0.46, 0.03]} radius={0.06} smoothness={4} position={[0, -0.63, 0.05]}>
            <meshPhysicalMaterial color="#2A2733" roughness={0.3} clearcoat={1} />
          </RoundedBox>
          <mesh position={[-0.08, -0.61, 0.07]}>
            <circleGeometry args={[0.035, 24]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
          </mesh>
          <mesh position={[0.08, -0.61, 0.07]}>
            <circleGeometry args={[0.035, 24]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
          </mesh>
          {/* name lines */}
          <RoundedBox args={[0.6, 0.06, 0.02]} radius={0.02} smoothness={3} position={[0, -1.0, 0.055]}>
            <Grey />
          </RoundedBox>
          <RoundedBox args={[0.42, 0.045, 0.02]} radius={0.02} smoothness={3} position={[-0.09, -1.1, 0.055]}>
            <Grey />
          </RoundedBox>
          {/* the glowing chip */}
          <RoundedBox args={[0.26, 0.2, 0.04]} radius={0.04} smoothness={4} position={[0.25, -1.36, 0.06]}>
            <meshStandardMaterial ref={chip} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} toneMapped={false} />
          </RoundedBox>
          <RoundedBox args={[0.34, 0.045, 0.02]} radius={0.02} smoothness={3} position={[-0.18, -1.36, 0.055]}>
            <Grey />
          </RoundedBox>
        </group>
      </group>
    </IconMotion>
  );
}
