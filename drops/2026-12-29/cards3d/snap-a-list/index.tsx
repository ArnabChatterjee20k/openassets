import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, clamp, cycle, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Snap a List',
  description: 'Project card for shared lists: a white twin ice pop cracking down the middle, with light pouring out of the break. The light is seeded by the project name.',
  tags: ['card', 'share', 'collaboration', 'twin pop', 'feature'],
};

export const schema = beamSchema({ name: 'Snap a List' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'shared-shopping': { name: 'Shared Shopping' },
  'household-chores': { name: 'Household Chores' },
  raspberry: { lightMode: 'custom', light: '#FF4F6D' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;
type V2 = [number, number];

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E9EF" metalness={0.72} roughness={0.26} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const extrude = (pts: V2[], depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), {
    depth, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 8,
  });
  g.translate(0, 0, -depth / 2);
  return g;
};

// The break: both halves share these teeth, so they would fit back together.
const CRACK: V2[] = [[0.02, 0.62], [-0.07, 0.36], [0.08, 0.14], [-0.06, -0.12], [0.07, -0.36], [-0.03, -0.62]];

/** Right half: a pop whose left edge is the break. The left half mirrors the outer edge. */
function half(side: 1 | -1): V2[] {
  const outer: V2[] = [];
  const w = 0.68;
  for (let i = 0; i <= 28; i++) {
    const a = Math.PI * (1 - i / 28);
    outer.push([0.35 + Math.cos(a) * 0.33, 0.5 + Math.sin(a) * 0.36]);
  }
  outer.push([w, -0.5]);
  for (let i = 1; i <= 8; i++) {
    const a = -(i / 8) * (Math.PI / 2);
    outer.push([w - 0.13 + Math.cos(a) * 0.13, -0.5 + Math.sin(a) * 0.13]);
  }
  const edge = [...CRACK].reverse().slice(0, -1);
  if (side === 1) return [...outer, ...edge];
  return [...outer.map(([x, y]): V2 => [-x, y]), ...edge];
}

export default function SnapAList(p: P) {
  const light = beamLight(p).color;
  const geo = useMemo(
    () => ({
      right: extrude(half(1), 0.24, 0.07),
      left: extrude(half(-1), 0.24, 0.07),
      seam: extrude([...CRACK.map(([x, y]): V2 => [x - 0.13, y > 0.6 ? 0.47 : y]), ...[...CRACK].reverse().map(([x, y]): V2 => [x + 0.13, y > 0.6 ? 0.47 : y])], 0.08, 0.01),
    }),
    [],
  );
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the pop strains apart and eases shut again. Hover opens it; a click snaps it wide.
  useLoop((m) => {
    const u = cycle(m.t);
    const open = ease.backOut(clamp((u - 0.15) / 0.14)) * (1 - ease.inOut(clamp((u - 0.68) / 0.24)));
    const snap = Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 3) : 0;
    const k = 0.07 + open * 0.09 + m.hover * 0.06 + snap * 0.22 + pressBounce(m.pressAge) * 0.04;
    if (left.current) {
      left.current.position.x = -k;
      left.current.rotation.z = k * 0.75;
    }
    if (right.current) {
      right.current.position.x = k;
      right.current.rotation.z = -k * 0.75;
    }
    if (glow.current) glow.current.emissiveIntensity = 0.95 + open * 0.45 + wave(m.t, 2) * 0.15 + m.hover * 0.4 + snap * 1.5;
  });

  const stick = (x: number) => (
    <mesh position={[x, -0.84, 0]} scale={[1, 1, 0.55]}>
      <capsuleGeometry args={[0.09, 0.42, 10, 24]} />
      <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
    </mesh>
  );
  const grooves = (x: number) =>
    [0.34, 0.06, -0.22].map((y) => (
      <mesh key={y} position={[x, y, 0.185]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.4]}>
        <capsuleGeometry args={[0.032, 0.2, 8, 16]} />
        <meshStandardMaterial color="#A9ADB8" roughness={0.5} />
      </mesh>
    ));

  return (
    <IconMotion seed={12}>
      <group position={[0, -0.08, 0]} rotation={[0.02, 0.12, -0.06]} scale={1.18}>
        <group ref={left} position={[-0.07, 0, 0]} rotation={[0, 0, 0.05]}>
          {stick(-0.36)}
          <mesh geometry={geo.left}>
            <Shell finish={p.finish} />
          </mesh>
          {grooves(-0.38)}
        </group>
        <group ref={right} position={[0.07, 0, 0]} rotation={[0, 0, -0.05]}>
          {stick(0.36)}
          <mesh geometry={geo.right}>
            <Shell finish={p.finish} />
          </mesh>
          {grooves(0.38)}
        </group>
        <mesh geometry={geo.seam} position={[0, 0.02, -0.02]}>
          <meshStandardMaterial ref={glow} color="#101014" emissive={light} emissiveIntensity={0.95} roughness={0.9} />
        </mesh>      </group>
    </IconMotion>
  );
}
