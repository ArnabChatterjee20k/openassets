import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Streak Rewards',
  description: 'Project card for Fjell Streak Rewards: a glossy white medal on a folded ribbon with a glowing gem that glints, lit by beams seeded from the project name.',
  tags: ['card', 'rewards', 'streak', 'medal', 'project'],
};

export const schema = beamSchema({ name: 'Streak Rewards' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  challenges: { name: 'Frost Challenge' },
  badges: { name: 'Milestone Badges' },
  gold: { lightMode: 'custom', light: '#E2B23C', finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F2F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F7" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function StreakRewards(p: P) {
  const light = beamLight(p).color;
  const medal = useRef<THREE.Group>(null);
  const gem = useRef<THREE.MeshStandardMaterial>(null);

  // A bevelled medal: a star-scalloped rim extruded with soft edges.
  const disc = useMemo(() => {
    const s = new THREE.Shape();
    const n = 16;
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2;
      const r = i % 2 ? 0.5 : 0.55;
      const x = Math.sin(a) * r, y = Math.cos(a) * r;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 5 });
    g.center();
    return g;
  }, []);

  const ribbon = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.16, 0);
    s.lineTo(0.16, 0);
    s.lineTo(0.16, -0.6);
    s.lineTo(0, -0.48);
    s.lineTo(-0.16, -0.6);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 });
    return g;
  }, []);

  // Idle: the medal swings on its ribbons, the gem breathes with a glint; hover brightens; click spins it.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (medal.current) {
      medal.current.rotation.z = wave(m.t, 1) * 0.08;
      medal.current.rotation.y = wave(m.t, 1, 0.25) * 0.25 + press * 1.4;
    }
    if (gem.current) gem.current.emissiveIntensity = 1.2 + (wave(m.t, 2) * 0.5 + 0.5) * 0.5 + blink(m.t, 0.7, 0.05) * 2 + m.hover * 0.9 + Math.abs(press) * 2;
  });

  return (
    <IconMotion seed={59} float={0.05}>
      <group position={[0, 0.42, 0]} rotation={[0.1, -0.2, 0]} scale={1.1}>
        {/* ribbon straps: a V from above, tails tucked behind the medal */}
        <mesh geometry={ribbon} position={[-0.24, 0.62, -0.08]} rotation={[0, 0, 0.36]}>
          <meshPhysicalMaterial color="#D9DEE3" roughness={0.4} clearcoat={0.4} />
        </mesh>
        <mesh geometry={ribbon} position={[0.24, 0.62, -0.1]} rotation={[0, 0, -0.36]}>
          <meshPhysicalMaterial color="#C8CFD6" roughness={0.4} clearcoat={0.4} />
        </mesh>
        <group ref={medal} position={[0, -0.05, 0]}>
          <group position={[0, -0.6, 0]}>
            <mesh geometry={disc}>
              <Shell finish={p.finish} />
            </mesh>
            <mesh position={[0, 0, 0.1]}>
              <torusGeometry args={[0.36, 0.03, 16, 64]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* glowing gem */}
            <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.5, 1]}>
              <octahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial ref={gem} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.15} flatShading toneMapped={false} />
            </mesh>
          </group>
          {/* hanging loop */}
          <mesh position={[0, -0.02, 0]}>
            <torusGeometry args={[0.08, 0.025, 12, 32]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
