import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Seed Bank',
  description: 'Project card for the Harrow Ridge seed bank: a glossy acorn whose cap lifts to show a glowing band, lit by beams seeded from the project name.',
  tags: ['card', 'acorn', 'seed', 'nonprofit', 'nature', 'project'],
};

export const schema = beamSchema({ name: 'Seed Bank', light: '#B5E550' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  nursery: { name: 'Tree Nursery' },
  'school-grants': { name: 'School Grants' },
  moss: { lightMode: 'custom', light: '#B5E550', background: '#06100A' },
  chrome: { finish: 'chrome', name: 'Legacy Fund' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F5F1' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.36} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const lathe = (pts: [number, number][]) => {
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.LatheGeometry(curve.getPoints(80), 96);
};

export default function SeedBank(p: P) {
  const light = beamLight(p).color;
  const nut = useMemo(() => lathe([[0.001, -0.98], [0.06, -0.9], [0.24, -0.74], [0.48, -0.42], [0.6, -0.05], [0.6, 0.2], [0.52, 0.3]]), []);
  const cap = useMemo(() => lathe([[0.5, -0.02], [0.68, -0.04], [0.74, 0.04], [0.7, 0.2], [0.54, 0.38], [0.28, 0.48], [0.001, 0.5]]), []);
  // Rows of scales on the cap, laid out like a sunflower so they never line up.
  const scales = useMemo(
    () =>
      Array.from({ length: 4 }, (_, row) => {
        const a = 0.14 + row * 0.33;
        const n = [15, 13, 10, 6][row];
        return Array.from({ length: n }, (_, i) => {
          const th = ((i + (row % 2) / 2) / n) * Math.PI * 2;
          // Sunk well into the cap, so only a shallow overlapping scale shows.
          const r = Math.cos(a) * [0.65, 0.68, 0.7, 0.72][row];
          return { pos: [Math.cos(th) * r, Math.sin(a) * 0.44 + 0.03, Math.sin(th) * r] as [number, number, number], s: 0.165 - row * 0.006 };
        });
      }).flat(),
    [],
  );
  const lid = useRef<THREE.Group>(null);
  const band = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the cap lifts a little and the seam brightens with it. Hover opens it wider; a click pops it.
  useLoop((m) => {
    const open = (0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 4)) * 0.1 + 0.06 + m.hover * 0.14 + Math.abs(pressBounce(m.pressAge)) * 0.4;
    if (lid.current) {
      lid.current.position.y = 0.36 + open;
      lid.current.rotation.set(0, wave(m.t, 1) * 0.3, open * 0.5);
    }
    if (band.current) band.current.emissiveIntensity = 0.6 + open * 5;
  });

  return (
    <IconMotion seed={0} float={0.04}>
      <group position={[0, -0.12, 0]} rotation={[0.12, 0, -0.3]} scale={1.16}>
        <mesh geometry={nut} castShadow>
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.55, 0.6, 0.14, 96]} />
          <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.1} roughness={0.3} />
        </mesh>
        <group ref={lid} position={[0, 0.36, 0]}>
          <mesh geometry={cap} castShadow>
            <Shell finish={p.finish} c="#B9C2B6" />
          </mesh>
          {scales.map((s, i) => (
            <mesh key={i} position={s.pos} scale={[1, 0.72, 1]}>
              <sphereGeometry args={[s.s, 20, 14]} />
              <Shell finish={p.finish} c="#B9C2B6" />
            </mesh>
          ))}
          <mesh position={[0.03, 0.62, 0]} rotation={[0, 0, -0.22]}>
            <capsuleGeometry args={[0.055, 0.22, 8, 20]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
