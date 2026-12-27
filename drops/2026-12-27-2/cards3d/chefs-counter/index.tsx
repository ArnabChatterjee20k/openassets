import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Chef\'s Counter',
  description: 'Project card for the eight-seat chef\'s counter: a pleated toque that puffs up like a soufflé, with a glowing band, lit by beams seeded from the project name.',
  tags: ['card', 'restaurant', 'chef', 'toque', 'tasting menu'],
};

export const schema = beamSchema({ name: 'Chef\'s Counter', light: '#8A7BFF' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'tasting-menu': { name: 'Tasting Menu' },
  'cooking-classes': { name: 'Cooking Classes' },
  'big-spoon-lilac': { lightMode: 'custom', light: '#8A7BFF' },
  chrome: { finish: 'chrome' },
  matte: { name: 'Kitchen Jobs', finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshPhysicalMaterial color="#DCE0E8" metalness={0.72} roughness={0.22} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.5} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F2EFF4" roughness={0.78} sheen={0.5} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F6F3F8" roughness={0.22} clearcoat={0.9} clearcoatRoughness={0.1} side={THREE.DoubleSide} />;
}

/** Toque profile from the band up: [radius, height, pleat depth]. */
const TOQUE: [number, number, number][] = [
  [0.6, 0.0, 0.02],
  [0.6, 0.16, 0.07],
  [0.64, 0.34, 0.12],
  [0.8, 0.52, 0.2],
  [0.96, 0.74, 0.24],
  [0.94, 0.98, 0.22],
  [0.74, 1.15, 0.16],
  [0.42, 1.22, 0.1],
  [0.16, 1.2, 0.04],
  [0.0, 1.17, 0],
];
const PLEATS = 9;
const AROUND = 180;

function toqueGeometry() {
  const line = new THREE.CatmullRomCurve3(TOQUE.map(([r, y, a]) => new THREE.Vector3(r, y, a)), false, 'centripetal').getPoints(64);
  const pos: number[] = [];
  const idx: number[] = [];
  line.forEach((q) => {
    for (let i = 0; i <= AROUND; i++) {
      const th = Math.PI / PLEATS + (i / AROUND) * Math.PI * 2;
      const lobe = Math.pow(Math.abs(Math.cos((PLEATS * th) / 2)), 0.55);
      const r = Math.max(0, q.x) * (1 - Math.max(0, q.z) * (1 - lobe));
      // Lobes also sag a little differently, so it looks like cloth and not a gear.
      const sag = Math.sin(th * 2 + 0.7) * 0.03 * Math.min(1, q.y);
      pos.push(Math.cos(th) * r, q.y + sag, Math.sin(th) * r);
    }
  });
  const row = AROUND + 1;
  for (let j = 0; j < line.length - 1; j++)
    for (let i = 0; i < AROUND; i++) {
      const a = j * row + i;
      idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export default function ChefsCounter(p: P) {
  const light = beamLight(p).color;
  const puff = useRef<THREE.Group>(null);
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const toque = useMemo(toqueGeometry, []);

  useLoop((m) => {
    // Rises and settles like a soufflé; a click knocks the air out of it.
    const rise = wave(m.t, 1) * 0.05 + wave(m.t, 2) * 0.02 + m.hover * 0.06 - pressBounce(m.pressAge) * 0.3;
    if (puff.current) {
      puff.current.scale.set(1 + rise * 0.6, 1 + rise, 1 + rise * 0.6);
      puff.current.rotation.z = wave(m.t, 1, 0.25) * 0.03 - 0.03;
    }
    if (band.current) band.current.emissiveIntensity = 0.95 + (wave(m.t, 2) * 0.5 + 0.5) * 0.45 + m.hover * 0.5;
  });

  return (
    <IconMotion seed={44} float={0.03} sway={0.14}>
      <group position={[0, -1.0, 0]} rotation={[0, 0, -0.08]} scale={1.24}>
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.635, 0.6, 0.34, 96, 1, true]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.0, 0]}>
          <torusGeometry args={[0.6, 0.035, 16, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* Glowing band */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.652, 0.638, 0.13, 96, 1, true]} />
          <meshStandardMaterial ref={band} color="#120814" emissive={light} emissiveIntensity={1.1} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <group ref={puff} position={[0, 0.32, 0]} rotation={[0, 0, -0.03]}>
          <mesh geometry={toque}>
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
