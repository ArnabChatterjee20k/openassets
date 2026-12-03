import { useRef } from 'react';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Markdown Serving',
  description: 'Project card for Hashmark Markdown Serving: a glossy serving cloche whose lid lifts to let out a glow in the name-seeded light.',
  tags: ['card', 'markdown', 'serving', 'cloche', 'project'],
};

export const schema = beamSchema({ name: 'Markdown Serving' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'llms.txt': { name: 'llms.txt' },
  'clean pages': { name: 'Clean Pages' },
  champagne: { lightMode: 'custom', light: '#E8D9B5', background: '#0D0D0F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F2EE" roughness={0.16} clearcoat={1} clearcoatRoughness={0.06} />;
}

export default function MarkdownServing(p: P) {
  const light = beamLight(p).color;
  const lid = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the lid peeks open and settles (rest pose = slightly ajar, light escaping).
  // Hover lifts it higher; a click pops it up with a flash.
  useLoop((m) => {
    const peek = (wave(m.t, 1, -0.25) * 0.5 + 0.5) * 0.22;
    const pop = Math.abs(pressBounce(m.pressAge)) * 0.5;
    const open = 0.2 + peek + m.hover * 0.22 + pop;
    if (lid.current) {
      lid.current.position.y = 0.1 + open * 0.15;
      lid.current.rotation.x = -open * 0.85;
    }
    if (glow.current) glow.current.emissiveIntensity = 1.6 + open * 3;
  });

  return (
    <IconMotion seed={57}>
      <group rotation={[0.3, -0.3, 0]} position={[0, -0.6, 0]} scale={1.1}>
        {/* tray with a rim */}
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[1.05, 0.95, 0.07, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.0, 0.035, 16, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* the light being served */}
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.6, 0.66, 0.05, 48]} />
          <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.4} />
        </mesh>
        {/* the dome, hinged at its back edge so it lifts toward the viewer */}
        <group position={[0, 0, -0.78]}>
          <group ref={lid} position={[0, 0.1, 0]}>
            <group position={[0, 0, 0.78]}>
              <mesh>
                <sphereGeometry args={[0.78, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <Shell finish={p.finish} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.78, 0.03, 12, 96]} />
                <Shell finish={p.finish} />
              </mesh>
              {/* knob */}
              <mesh position={[0, 0.8, 0]}>
                <cylinderGeometry args={[0.05, 0.08, 0.1, 24]} />
                <Shell finish={p.finish} />
              </mesh>
              <mesh position={[0, 0.9, 0]}>
                <sphereGeometry args={[0.1, 32, 32]} />
                <Shell finish={p.finish} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
