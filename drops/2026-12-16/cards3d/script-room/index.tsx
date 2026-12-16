import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Script Room',
  description: "Project card for Inkfish's Script Room, where the agent writes the screenplay: a glossy white pencil with a glowing band, lit by beams seeded from the project name.",
  tags: ['card', 'script', 'writing', 'pencil', 'project'],
};

export const schema = beamSchema({ name: 'Script Room', light: '#2EF2C4' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  storyboards: { name: 'Storyboards' },
  'character-lab': { name: 'Character Lab' },
  photophore: { lightMode: 'custom', light: '#2EF2C4', background: '#021B26' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ScriptRoom(p: P) {
  const light = beamLight(p).color;
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const body = useRef<THREE.Group>(null);
  const writer = useRef<THREE.Group>(null);

  // Idle: the pencil writes (small scribbling rock), the band breathes.
  // Hover: writes faster, band brightens. Click: a twirl around its own axis.
  useLoop((m) => {
    const k = pressBounce(m.pressAge);
    if (band.current) band.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.9 + m.hover * 1.0 + Math.abs(k) * 2;
    if (writer.current) {
      writer.current.rotation.z = wave(m.t, 4, 0) * (0.035 + m.hover * 0.04);
      writer.current.position.x = wave(m.t, 2, 0.25) * 0.05;
    }
    if (body.current) body.current.rotation.y = Number.isFinite(m.pressAge) && m.pressAge < 1 ? cycle(m.pressAge * 4, 1) * Math.PI * 2 : 0;
  });

  return (
    <IconMotion seed={11} float={0.05}>
      <group ref={writer} position={[0, -0.12, 0]} scale={1.4}>
        <group rotation={[0.25, 0.3, -1.05]}>
          <group ref={body}>
            {/* hexagonal barrel */}
            <mesh>
              <cylinderGeometry args={[0.2, 0.2, 1.5, 6]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* glowing band (the accent) */}
            <mesh position={[0, 0.62, 0]}>
              <cylinderGeometry args={[0.215, 0.215, 0.14, 32]} />
              <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
            </mesh>
            {/* eraser */}
            <mesh position={[0, 0.84, 0]}>
              <capsuleGeometry args={[0.19, 0.16, 8, 24]} />
              <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
            </mesh>
            {/* sharpened cone + graphite */}
            <mesh position={[0, -0.95, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.2, 0.42, 6]} />
              <meshPhysicalMaterial color="#E9E2D6" roughness={0.6} />
            </mesh>
            <mesh position={[0, -1.12, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.07, 0.12, 16]} />
              <meshStandardMaterial color="#2A2F36" roughness={0.4} metalness={0.3} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
