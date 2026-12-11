import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Chat Edits',
  description: 'Project card for Reelway Chat Edits ("cut the intro", "make it vertical"): open white scissors with a glowing pivot gem that snip on a loop.',
  tags: ['card', 'scissors', 'edit', 'trim', 'project'],
};

export const schema = beamSchema({ name: 'Chat Edits' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'smart-trim': { name: 'Smart Trim' },
  'auto-captions': { name: 'Auto Captions' },
  grapefruit: { lightMode: 'custom', light: '#FF3D7F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** One half of the scissors: a blade pointing +x and a finger loop toward -x. */
function Half({ blade, finish, side }: { blade: THREE.ExtrudeGeometry; finish: P['finish']; side: 1 | -1 }) {
  return (
    <group scale={[1, side, 1]}>
      <mesh geometry={blade} position={[0, 0, side * 0.04]}>
        <Shell finish={finish} />
      </mesh>
      <mesh position={[-0.72, -0.2, side * 0.04]}>
        <torusGeometry args={[0.22, 0.07, 20, 48]} />
        <Shell finish={finish} />
      </mesh>
      <mesh position={[-0.3, -0.08, side * 0.04]} rotation={[0, 0, 0.32]}>
        <boxGeometry args={[0.4, 0.1, 0.1]} />
        <Shell finish={finish} />
      </mesh>
    </group>
  );
}

export default function ChatEdits(p: P) {
  const light = beamLight(p).color;
  const top = useRef<THREE.Group>(null);
  const bottom = useRef<THREE.Group>(null);
  const gem = useRef<THREE.MeshStandardMaterial>(null);

  const blade = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.1, -0.09);
    s.lineTo(0.6, -0.07);
    s.quadraticCurveTo(1.0, -0.03, 1.12, 0.05);
    s.quadraticCurveTo(0.85, 0.15, 0.45, 0.16);
    s.lineTo(-0.1, 0.11);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 16 });
  }, []);

  // Idle: two snips per loop. Hover opens wider; click gives a quick extra snip.
  useLoop((m) => {
    const snip = (wave(m.t, 2) * 0.5 + 0.5) ** 2;
    const press = Math.abs(pressBounce(m.pressAge));
    const open = 0.1 + snip * 0.26 + m.hover * 0.12 - press * 0.12;
    if (top.current) top.current.rotation.z = open;
    if (bottom.current) bottom.current.rotation.z = -open;
    if (gem.current) gem.current.emissiveIntensity = 1.2 + (1 - snip) * 1.2 + press * 2;
  });

  return (
    <IconMotion seed={88}>
      <group rotation={[0.25, -0.2, 0.28]} position={[0.15, -0.2, 0]} scale={1.3}>
        <group ref={top}>
          <Half blade={blade} finish={p.finish} side={1} />
        </group>
        <group ref={bottom}>
          <Half blade={blade} finish={p.finish} side={-1} />
        </group>
        {/* pivot gem */}
        <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.11, 0.08, 6]} />
          <meshStandardMaterial ref={gem} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.2} />
        </mesh>
      </group>
    </IconMotion>
  );
}
