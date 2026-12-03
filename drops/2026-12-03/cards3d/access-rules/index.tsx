import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Access Rules',
  description: 'Project card for Hashmark Access Rules (allow, block or serve per agent): a glossy padlock with a glowing keyhole in the name-seeded light.',
  tags: ['card', 'rules', 'padlock', 'access', 'project'],
};

export const schema = beamSchema({ name: 'Access Rules' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'robots policy': { name: 'Robots Policy' },
  'bot firewall': { name: 'Bot Firewall' },
  gold: { lightMode: 'custom', light: '#C9A45C', background: '#0D0D0F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F2EE" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function AccessRules(p: P) {
  const light = beamLight(p).color;
  const shackle = useRef<THREE.Group>(null);
  const hole = useRef<THREE.MeshStandardMaterial>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the keyhole breathes and blinks like a status LED.
  // Hover brightens it and lifts the shackle a little; a click springs it open.
  useLoop((m) => {
    const lift = m.hover * 0.08 + Math.abs(pressBounce(m.pressAge)) * 0.35;
    if (shackle.current) {
      shackle.current.position.y = 0.55 + lift;
      shackle.current.rotation.y = lift * 1.6;
    }
    const k = 1.3 + (wave(m.t, 1) * 0.5 + 0.5) * 0.6 + blink(m.t, 0.7, 0.04) * 1.5 + m.hover;
    if (hole.current) hole.current.emissiveIntensity = k;
    if (ring.current) ring.current.emissiveIntensity = k * 0.6;
  });

  return (
    <IconMotion seed={88}>
      <group rotation={[0.2, -0.45, 0]} position={[0, -0.3, 0]} scale={1.05}>
        {/* shackle: an arch + two legs, sliding into the body */}
        <group ref={shackle} position={[0, 0.55, 0]}>
          <mesh position={[0, 0.12, 0]}>
            <torusGeometry args={[0.4, 0.09, 24, 64, Math.PI]} />
            <meshStandardMaterial color="#E4E6EA" metalness={0.65} roughness={0.32} />
          </mesh>
          {[-0.4, 0.4].map((x) => (
            <mesh key={x} position={[x, -0.1, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.45, 24]} />
              <meshStandardMaterial color="#E4E6EA" metalness={0.65} roughness={0.32} />
            </mesh>
          ))}
        </group>
        {/* body */}
        <RoundedBox args={[1.25, 1.0, 0.55]} radius={0.16} smoothness={5} position={[0, 0, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* keyhole: a glowing ring, round hole and slot on the front face */}
        <mesh position={[0, 0.0, 0.28]}>
          <torusGeometry args={[0.28, 0.035, 16, 48]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.06, 0.278]}>
          <circleGeometry args={[0.1, 32]} />
          <meshStandardMaterial ref={hole} color={light} emissive={light} emissiveIntensity={1.5} />
        </mesh>
        <mesh position={[0, -0.07, 0.278]}>
          <planeGeometry args={[0.09, 0.2]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.5} />
        </mesh>
      </group>
    </IconMotion>
  );
}
