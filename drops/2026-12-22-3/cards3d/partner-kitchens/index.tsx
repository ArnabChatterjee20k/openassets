import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Partner Kitchens',
  description: 'Project card for Brasa Partner Kitchens: a glossy serving cloche on a plate that peeks open to let out a warm glow.',
  tags: ['card', 'restaurant', 'cloche', 'kitchen', 'project'],
};

export const schema = beamSchema({ name: 'Partner Kitchens', light: '#FFB000' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'menu-studio': { name: 'Menu Studio' },
  'chef-portal': { name: 'Chef Portal' },
  yolk: { lightMode: 'custom', light: '#FFB000', background: '#120604' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F3EFEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F6F3EF" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

export default function PartnerKitchens(p: P) {
  const light = beamLight(p).color;
  const lid = useRef<THREE.Group>(null);
  const knob = useRef<THREE.MeshStandardMaterial>(null);
  const inner = useRef<THREE.MeshStandardMaterial>(null);

  useLoop((m) => {
    // Once per loop the lid peeks open; hover holds it ajar; a click pops it.
    const peek = Math.max(blink(m.t, 0.55, 0.12), m.hover * 0.7, Math.abs(pressBounce(m.pressAge)) * 1.4);
    if (lid.current) {
      lid.current.rotation.z = peek * 0.6;
      lid.current.position.y = peek * 0.1;
    }
    if (knob.current) knob.current.emissiveIntensity = 1.6 + (wave(m.t, 1) * 0.5 + 0.5) * 0.8 + peek;
    if (inner.current) inner.current.emissiveIntensity = 0.6 + peek * 5;
  });

  return (
    <IconMotion seed={58} float={0.04}>
      <group position={[0, -0.6, 0]} rotation={[0.28, 0, 0]} scale={1.3}>
        {/* plate */}
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[1.15, 1.0, 0.08, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* warm glow from under the lid */}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.8, 48]} />
          <meshStandardMaterial ref={inner} color={light} emissive={light} emissiveIntensity={0.4} />
        </mesh>
        {/* lid hinged at its right rim */}
        <group position={[0.86, 0, 0]}>
          <group ref={lid}>
            <group position={[-0.86, 0, 0]}>
              <mesh>
                <sphereGeometry args={[0.86, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <Shell finish={p.finish} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.86, 0.035, 12, 64]} />
                <Shell finish={p.finish} />
              </mesh>
              {/* glowing knob */}
              <mesh position={[0, 0.9, 0]}>
                <cylinderGeometry args={[0.07, 0.12, 0.12, 24]} />
                <Shell finish={p.finish} />
              </mesh>
              <mesh position={[0, 1.04, 0]}>
                <sphereGeometry args={[0.16, 32, 32]} />
                <meshStandardMaterial ref={knob} color={light} emissive={light} emissiveIntensity={2} roughness={0.3} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
