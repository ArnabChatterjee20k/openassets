import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Open Weights',
  description: 'Project card for the Magpie-1.2B open-weights release: a glossy white kettlebell with a glowing handle, because the weights are yours to lift. Lit by beams seeded from the project name.',
  tags: ['card', 'open weights', 'model', 'release', 'project'],
};

export const schema = beamSchema({ name: 'Open Weights' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'magpie-1-2b': { name: 'Magpie-1.2B' },
  'fine-tuning': { name: 'Fine-tuning' },
  sunshine: { lightMode: 'custom', light: '#F2B90F' },
  matte: { finish: 'matte', glow: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F2EE" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function OpenWeights(p: P) {
  const light = beamLight(p).color;
  const handle = useRef<THREE.MeshStandardMaterial>(null);
  const bell = useRef<THREE.Group>(null);

  // Kettlebell body: a lathed ball with a flat base.
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI / 2 + 0.38 + (i / 24) * (Math.PI - 0.5);
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * 0.72), Math.sin(a) * 0.68));
    }
    pts.unshift(new THREE.Vector2(0.001, pts[0].y));
    return new THREE.LatheGeometry(pts, 72);
  }, []);

  // Idle: the handle glow breathes and the bell rocks a little, like it was just set down.
  // Hover brightens; a click "lifts" it with a hop.
  useLoop((m) => {
    const pop = pressBounce(m.pressAge);
    if (handle.current) handle.current.emissiveIntensity = 1.2 + (wave(m.t, 1) * 0.5 + 0.5) * 0.9 + m.hover * 1;
    if (bell.current) {
      bell.current.rotation.z = wave(m.t, 2) * 0.03 * (1 + m.hover);
      bell.current.position.y = -0.2 + Math.max(0, -pop) * 0.3;
    }
  });

  return (
    <IconMotion seed={91} float={0.03}>
      <group ref={bell} rotation={[0.2, -0.3, 0]} position={[0, -0.2, 0]} scale={1.08}>
        <mesh geometry={body} scale={[1.08, 0.94, 1.08]}>
          <Shell finish={p.finish} />
        </mesh>
        {/* white horns rising from the shoulders */}
        {[-0.44, 0.44].map((x) => (
          <mesh key={x} position={[x, 0.5, 0]} rotation={[0, 0, x > 0 ? -0.12 : 0.12]}>
            <cylinderGeometry args={[0.1, 0.15, 0.3, 32]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* handle: a wide, flattened glowing arch (wider than tall, so it reads as a kettlebell, not a padlock) */}
        <mesh position={[0, 0.62, 0]} scale={[1, 0.55, 1]}>
          <torusGeometry args={[0.47, 0.1, 32, 64, Math.PI]} />
          <meshStandardMaterial ref={handle} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
        </mesh>
        {/* engraved weight plate on the front */}
        <mesh position={[0, -0.05, 0.69]} rotation={[0, 0, 0]}>
          <circleGeometry args={[0.2, 40]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.35} roughness={0.4} />
        </mesh>
      </group>
    </IconMotion>
  );
}
