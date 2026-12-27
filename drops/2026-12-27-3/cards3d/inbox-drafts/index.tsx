import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Inbox Drafts',
  description: 'Project card for replies the assistant drafts overnight: an open envelope with a glowing letter rising out of it, lit by beams seeded from the project name.',
  tags: ['card', 'email', 'envelope', 'drafts', 'ai assistant'],
};

export const schema = beamSchema({ name: 'Inbox Drafts', light: '#FF4F6D' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'follow-ups': { name: 'Follow-Ups' },
  newsletters: { name: 'Newsletters' },
  'gloam-coral': { lightMode: 'custom', light: '#FF4F6D' },
  chrome: { finish: 'chrome' },
  matte: { name: 'Send Later', finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F6F3F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshPhysicalMaterial color="#DCE0E8" metalness={0.42} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} envMapIntensity={1.4} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const plate = (pts: [number, number][], depth: number, bevel = 0.03) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5 });
  return g;
};

export default function InboxDrafts(p: P) {
  const light = beamLight(p).color;
  const letter = useRef<THREE.Group>(null);
  const flap = useRef<THREE.Group>(null);
  const paper = useRef<THREE.MeshStandardMaterial>(null);

  // Front pocket with a V cut; the flap is a triangle hinged on the top edge.
  const pocket = useMemo(() => plate([[-0.95, -0.6], [0.95, -0.6], [0.95, 0.52], [0.0, -0.1], [-0.95, 0.52]], 0.05), []);
  const lid = useMemo(() => plate([[-0.93, 0], [0.93, 0], [0.1, 0.62], [-0.1, 0.62]], 0.03), []);

  useLoop((m) => {
    if (letter.current) letter.current.position.y = 0.2 + wave(m.t, 1) * 0.07 + m.hover * 0.14 + pressBounce(m.pressAge) * 0.3;
    if (flap.current) flap.current.rotation.x = -0.5 + wave(m.t, 1, 0.12) * 0.06 - m.hover * 0.1;
    if (paper.current) paper.current.emissiveIntensity = 0.75 + (wave(m.t, 2) * 0.5 + 0.5) * 0.35 + m.hover * 0.4;
  });

  return (
    <IconMotion seed={12} float={0.04} sway={0.1}>
      <group rotation={[0.02, -0.14, 0.06]} position={[0, -0.26, 0]} scale={1.18}>
        <RoundedBox args={[1.96, 1.26, 0.07]} radius={0.034} smoothness={5} position={[0, 0, -0.14]}>
          <Shell finish={p.finish} c="#E4E0E6" />
        </RoundedBox>
        <group ref={flap} position={[0, 0.6, -0.14]} rotation={[-0.5, 0, 0]}>
          <mesh geometry={lid}>
            <Shell finish={p.finish} />
          </mesh>
        </group>
        <group ref={letter} position={[0, 0.2, -0.03]}>
          <RoundedBox args={[1.56, 1.2, 0.05]} radius={0.024} smoothness={4}>
            <meshStandardMaterial ref={paper} color={light} emissive={light} emissiveIntensity={0.9} roughness={0.4} />
          </RoundedBox>
          {/* The draft: a disc and its lines */}
          <mesh position={[-0.52, 0.36, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.02, 40]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
          </mesh>
          {[[0.13, 0.36, 0.9], [0, 0.14, 1.16]].map(([x, y, w]) => (
            <RoundedBox key={y} args={[w, 0.075, 0.03]} radius={0.014} smoothness={3} position={[x, y, 0.028]}>
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
            </RoundedBox>
          ))}
        </group>
        <mesh geometry={pocket} position={[0, 0, 0.06]}>
          <Shell finish={p.finish} />
        </mesh>
      </group>
    </IconMotion>
  );
}
