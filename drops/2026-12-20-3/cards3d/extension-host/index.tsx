import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Extension Host',
  description: 'Project card for Torque\'s extension host (runs your existing VS Code extensions): a glossy white puzzle piece with a glowing socket ring, lit by beams seeded from the project name.',
  tags: ['card', 'extensions', 'plugins', 'puzzle', 'project'],
};

export const schema = beamSchema({ name: 'Extension Host' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marketplace: { name: 'Marketplace' },
  themes: { name: 'Themes' },
  magenta: { lightMode: 'custom', light: '#FF00E5' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ExtensionHost(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const piece = useRef<THREE.Group>(null);

  // Puzzle piece: a square with knobs on the top and right, and a socket on the left.
  const geo = useMemo(() => {
    const h = 0.5; // half side
    const k = 0.17; // knob radius
    const s = new THREE.Shape();
    s.moveTo(-h, -h);
    s.lineTo(h, -h);
    s.lineTo(h, -k * 0.75);
    s.absarc(h + k * 0.7, 0, k, -Math.PI * 0.72, Math.PI * 0.72, false); // right knob
    s.lineTo(h, h);
    s.lineTo(k * 0.75, h);
    s.absarc(0, h + k * 0.7, k, -Math.PI * 0.22, Math.PI * 1.22, false); // top knob
    s.lineTo(-h, h);
    s.lineTo(-h, k * 0.75);
    s.absarc(-h + k * 0.7, 0, k, Math.PI * 0.72, -Math.PI * 0.72, true); // left socket
    s.lineTo(-h, -h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.05, bevelSegments: 6, curveSegments: 28 });
    g.center();
    return g;
  }, []);

  // Idle: the ring breathes and the piece rocks as if clicking into place; hover brightens; click snaps it in.
  useLoop((m) => {
    if (ring.current) ring.current.emissiveIntensity = 1.1 + (wave(m.t, 2) * 0.5 + 0.5) * 0.9 + m.hover * 1;
    if (piece.current) {
      const b = pressBounce(m.pressAge);
      piece.current.rotation.z = -0.18 + wave(m.t, 1, 0.1) * 0.07 + b * 0.4;
      piece.current.position.x = -b * 0.12;
    }
  });

  return (
    <IconMotion seed={57}>
      <group position={[0, -0.12, 0]} rotation={[0.3, -0.45, 0]} scale={1.9}>
        <group ref={piece}>
          <mesh geometry={geo}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[-0.02, -0.04, 0.17]}>
            <torusGeometry args={[0.2, 0.045, 24, 64]} />
            <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
