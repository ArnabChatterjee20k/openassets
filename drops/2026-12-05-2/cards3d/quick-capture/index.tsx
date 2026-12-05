import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Quick Capture',
  description: 'Project card for Recto Quick Capture (⌘N from anywhere): a glossy white pencil whose graphite tip glows and writes a line of light, lit by beams seeded from the name.',
  tags: ['card', 'pencil', 'capture', 'notes', 'project'],
};

export const schema = beamSchema({ name: 'Quick Capture' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  scratchpad: { name: 'Scratchpad' },
  'jot mode': { name: 'Jot Mode' },
  'riso pink': { lightMode: 'custom', light: '#FF48B0' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E8EBF0" metalness={1} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function QuickCapture(p: P) {
  const light = beamLight(p).color;
  const tip = useRef<THREE.MeshStandardMaterial>(null);
  const stroke = useRef<THREE.Mesh>(null);
  const pencil = useRef<THREE.Group>(null);

  // Idle: the pencil writes a glowing dash (twice per loop), tip pulsing as it
  // goes. Hover writes brighter; a click makes the pencil hop and scribble.
  useLoop((m) => {
    const u = cycle(m.t, 2, 0.45);
    const write = Math.min(1, u / 0.6);
    const fade = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
    if (stroke.current) {
      stroke.current.scale.x = Math.max(0.001, write);
      stroke.current.position.x = -0.85 + write * 0.45;
      (stroke.current.material as THREE.MeshStandardMaterial).opacity = fade;
    }
    const bounce = pressBounce(m.pressAge);
    if (pencil.current) {
      // the tip rides the end of the stroke, lifts off between strokes and glides back
      const back = u < 0.6 ? write : 1 - (u - 0.6) / 0.4;
      pencil.current.position.x = -0.85 + back * 0.9;
      pencil.current.position.y = -0.6 + (u < 0.6 ? Math.abs(Math.sin(u * 40)) * 0.03 : Math.sin(((u - 0.6) / 0.4) * Math.PI) * 0.18) + Math.abs(bounce) * 0.25;
      pencil.current.rotation.z = wave(m.t, 2) * 0.04 + bounce * 0.3;
    }
    if (tip.current) tip.current.emissiveIntensity = 1.6 + (u < 0.6 ? 1.2 : 0.2) + m.hover * 1.2 + Math.abs(bounce) * 2;
  });

  return (
    <IconMotion seed={21} float={0.04}>
      <group position={[0.2, -0.12, 0]} rotation={[0.3, -0.3, 0]} scale={1.5}>
        {/* the line of light being written on the "page" floor */}
        <mesh ref={stroke} position={[-0.4, -0.64, 0]}>
          <boxGeometry args={[0.9, 0.055, 0.055]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2.2} toneMapped={false} transparent />
        </mesh>
        <group ref={pencil} position={[-0.3, -0.6, 0]}>
          {/* pivot sits at the graphite tip */}
          <group rotation={[0, 0, -0.62]}>
            <group>
              <group position={[0, 0.98, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.14, 0.14, 1.3, 6]} />
                  <Shell finish={p.finish} />
                </mesh>
                <mesh position={[0, -0.8, 0]}>
                  <cylinderGeometry args={[0.14, 0.035, 0.3, 6]} />
                  <meshPhysicalMaterial color="#E9DCC8" roughness={0.6} />
                </mesh>
                <mesh position={[0, -0.97, 0]}>
                  <coneGeometry args={[0.038, 0.08, 16]} />
                  <meshStandardMaterial ref={tip} color={light} emissive={light} emissiveIntensity={2} toneMapped={false} />
                </mesh>
                <mesh position={[0, 0.72, 0]}>
                  <cylinderGeometry args={[0.147, 0.147, 0.16, 32]} />
                  <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
                </mesh>
                <mesh position={[0, 0.86, 0]}>
                  <capsuleGeometry args={[0.135, 0.08, 8, 24]} />
                  <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
