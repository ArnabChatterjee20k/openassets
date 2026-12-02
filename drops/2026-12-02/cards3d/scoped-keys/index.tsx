import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Scoped Keys',
  description: 'Project card for Doorlist Scoped Keys, short-lived API keys limited to exactly what an agent may do: a glossy white key with a glowing gem set in its bow, lit by beams seeded from the project name.',
  tags: ['card', 'api key', 'scopes', 'permissions', 'project'],
};

export const schema = beamSchema({ name: 'Scoped Keys' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'key-rotation': { name: 'Key Rotation' },
  'oauth-for-agents': { name: 'OAuth for Agents' },
  'hot-pink': { lightMode: 'custom', light: '#FF2E88' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E7EE" metalness={0.85} roughness={0.32} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ScopedKeys(p: P) {
  const light = beamLight(p).color;
  const gem = useRef<THREE.Mesh>(null);
  const gemMat = useRef<THREE.MeshStandardMaterial>(null);

  const geo = useMemo(() => {
    // Bow: a rounded square plate with a round hole (the gem sits in it).
    const bow = new THREE.Shape();
    const r = 0.5;
    const c = 0.2;
    bow.moveTo(-r + c, -r);
    bow.lineTo(r - c, -r);
    bow.quadraticCurveTo(r, -r, r, -r + c);
    bow.lineTo(r, r - c);
    bow.quadraticCurveTo(r, r, r - c, r);
    bow.lineTo(-r + c, r);
    bow.quadraticCurveTo(-r, r, -r, r - c);
    bow.lineTo(-r, -r + c);
    bow.quadraticCurveTo(-r, -r, -r + c, -r);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.24, 0, Math.PI * 2, true);
    bow.holes.push(hole);
    const bowG = new THREE.ExtrudeGeometry(bow, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 5, curveSegments: 32 });
    bowG.translate(0, 0, -0.07);

    // Blade: shaft with three teeth of different depths (the "scopes").
    const blade = new THREE.Shape();
    blade.moveTo(0, 0.08);
    blade.lineTo(1.2, 0.08);
    blade.lineTo(1.2, -0.08);
    blade.lineTo(1.08, -0.08);
    blade.lineTo(1.08, -0.3);
    blade.lineTo(0.96, -0.3);
    blade.lineTo(0.96, -0.08);
    blade.lineTo(0.84, -0.08);
    blade.lineTo(0.84, -0.2);
    blade.lineTo(0.72, -0.2);
    blade.lineTo(0.72, -0.08);
    blade.lineTo(0.6, -0.08);
    blade.lineTo(0.6, -0.25);
    blade.lineTo(0.5, -0.25);
    blade.lineTo(0.5, -0.08);
    blade.lineTo(0, -0.08);
    blade.closePath();
    const bladeG = new THREE.ExtrudeGeometry(blade, { depth: 0.1, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.03, bevelSegments: 4 });
    bladeG.translate(0, 0, -0.05);
    return { bowG, bladeG };
  }, []);

  // Idle: the gem turns slowly and pulses, with an electric flicker once per loop (a key being checked).
  // Hover spins it faster and brighter; a click makes it pop.
  useLoop((m) => {
    if (gem.current) {
      gem.current.rotation.y = (m.t / 4) * Math.PI * 2 * (1 + Math.round(m.hover));
      const s = 1 + Math.max(0, pressBounce(m.pressAge)) * 0.5;
      gem.current.scale.setScalar(s);
    }
    if (gemMat.current) gemMat.current.emissiveIntensity = 1.2 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + flicker(m.t, 0.4) * 1.5 + m.hover * 0.8;
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[0.2, -0.35, 0.5]} position={[-0.42, -0.3, 0]} scale={1.3}>
        <mesh geometry={geo.bowG}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh geometry={geo.bladeG} position={[0.48, 0, 0]}>
          <Shell finish={p.finish} />
        </mesh>
        {/* the gem: an octahedron set in the bow */}
        <mesh ref={gem}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial ref={gemMat} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.15} flatShading toneMapped={false} />
        </mesh>
      </group>
    </IconMotion>
  );
}
