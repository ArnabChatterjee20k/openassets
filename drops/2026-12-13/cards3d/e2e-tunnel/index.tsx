import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'E2E Tunnel',
  description: "Project card for Farside's end-to-end encrypted tunnel: a glossy white padlock with a glowing keyhole, lit by beams seeded from the project name.",
  tags: ['card', 'security', 'padlock', 'encryption', 'project'],
};

export const schema = beamSchema({ name: 'E2E Tunnel' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'pairing-codes': { name: 'Pairing Codes' },
  'team-vault': { name: 'Team Vault' },
  cola: { lightMode: 'custom', light: '#E3173E', background: '#12040A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function E2ETunnel(p: P) {
  const light = beamLight(p).color;
  const keyhole = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0.06, 0.1, 0, Math.PI * 2, false);
    const hole = new THREE.Shape();
    hole.moveTo(-0.05, 0.02);
    hole.lineTo(-0.08, -0.22);
    hole.lineTo(0.08, -0.22);
    hole.lineTo(0.05, 0.02);
    hole.closePath();
    const g = new THREE.ExtrudeGeometry([s, hole], { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
    return g;
  }, []);

  const shackle = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the keyhole breathes and flickers once as the tunnel re-keys; hover lifts the shackle a touch; click pops it open.
  useLoop((m) => {
    const press = Math.abs(pressBounce(m.pressAge));
    if (glow.current) glow.current.emissiveIntensity = 1.2 + (wave(m.t, 1) * 0.5 + 0.5) * 0.8 + flicker(m.t, 0.6) * 1.5 + m.hover * 0.8;
    if (shackle.current) shackle.current.position.y = 0.32 + m.hover * 0.06 + press * 0.35;
  });

  return (
    <IconMotion seed={91}>
      <group rotation={[0.1, -0.4, 0]} position={[0, -0.12, 0]} scale={1.1}>
        {/* shackle */}
        <group ref={shackle} position={[0, 0.32, 0]}>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.36, 0.09, 24, 48, Math.PI]} />
            <Shell finish={p.finish === 'chrome' ? 'chrome' : 'glossy'} />
          </mesh>
          {[-0.36, 0.36].map((x) => (
            <mesh key={x} position={[x, -0.2, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.4, 24]} />
              <Shell finish={p.finish === 'chrome' ? 'chrome' : 'glossy'} />
            </mesh>
          ))}
        </group>
        {/* body */}
        <RoundedBox args={[1.12, 0.9, 0.42]} radius={0.14} smoothness={6} position={[0, -0.25, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* glowing keyhole */}
        <mesh geometry={keyhole} position={[0, -0.2, 0.2]} scale={1.5}>
          <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
      </group>
    </IconMotion>
  );
}
