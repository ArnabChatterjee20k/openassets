import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Competitor Watch',
  description: 'Project card for Rankfront Competitor Watch: glossy white binoculars with lenses glowing in the card light, panning across the map. Light is seeded from the project name.',
  tags: ['card', 'competitors', 'binoculars', 'monitoring', 'project'],
};

export const schema = beamSchema({ name: 'Competitor Watch' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'share-of-local': { name: 'Share of Local' },
  'review-radar': { name: 'Review Radar' },
  coral: { lightMode: 'custom', light: '#FF5A36' },
  matte: { finish: 'matte', glow: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

function Barrel({ x, finish, light, lensRef }: { x: number; finish: P['finish']; light: string; lensRef: (m: THREE.MeshStandardMaterial | null) => void }) {
  return (
    <group position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
      {/* main tube, wider objective end toward the viewer */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.34, 0.28, 0.9, 48]} />
        <Shell finish={finish} />
      </mesh>
      {/* rubber grip band */}
      <mesh position={[0, 0.0, 0]}>
        <cylinderGeometry args={[0.325, 0.315, 0.3, 48]} />
        <meshPhysicalMaterial color="#2A2F36" roughness={0.6} />
      </mesh>
      {/* eyepiece */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.2, 40]} />
        <meshPhysicalMaterial color="#2A2F36" roughness={0.5} />
      </mesh>
      {/* objective rim + glowing lens */}
      <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.31, 0.045, 16, 48]} />
        <Shell finish={finish} color="#E6E7EB" />
      </mesh>
      <mesh position={[0, 0.49, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.02, 48]} />
        <meshStandardMaterial ref={lensRef} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.15} />
      </mesh>
    </group>
  );
}

export default function CompetitorWatch(p: P) {
  const light = beamLight(p).color;
  const body = useRef<THREE.Group>(null);
  const lenses = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Idle: binoculars pan left/right like they're scanning the map; lenses glint once per pan.
  // Hover brightens the lenses; click makes them snap round with a flash.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (body.current) {
      body.current.rotation.y = -0.45 + wave(m.t, 1) * 0.28 + press * 0.25;
      body.current.rotation.x = 0.22 + wave(m.t, 2) * 0.04;
    }
    const glint = Math.max(blink(m.t, 0.25, 0.05), blink(m.t, 0.75, 0.05));
    lenses.current.forEach((l) => {
      if (l) l.emissiveIntensity = 1.2 + glint * 2 + m.hover * 0.9 + Math.abs(press) * 2.5;
    });
  });

  return (
    <IconMotion seed={57}>
      <group position={[0, -0.2, 0]} scale={1.55}>
        <group ref={body} rotation={[0.22, -0.45, 0]}>
          <Barrel x={-0.4} finish={p.finish} light={light} lensRef={(m) => void (lenses.current[0] = m)} />
          <Barrel x={0.4} finish={p.finish} light={light} lensRef={(m) => void (lenses.current[1] = m)} />
          {/* hinge bridge + focus wheel */}
          <mesh position={[0, 0.02, -0.12]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 0.5, 32]} />
            <Shell finish={p.finish} color="#E3E5EA" />
          </mesh>
          <mesh position={[0, 0.12, -0.25]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 0.16, 32]} />
            <meshPhysicalMaterial color="#2A2F36" roughness={0.5} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
