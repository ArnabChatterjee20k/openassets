import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Cap Table',
  description: 'Project card for Stampwell Cap Table: a glossy white pie puck with one glowing founder slice that lifts out, lit by beams seeded from the project name.',
  tags: ['card', 'cap table', 'equity', 'pie chart', 'project'],
};

export const schema = beamSchema({ name: 'Cap Table' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  equity: { name: 'Equity Plans' },
  safe: { name: 'SAFE Notes' },
  acid: { lightMode: 'custom', light: '#C6FF00' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** A bevelled pie wedge from a0 to a1 (radians), extruded upward. */
function wedge(a0: number, a1: number, r: number, depth: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.absarc(0, 0, r, a0, a1, false);
  s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 48 });
  g.rotateX(-Math.PI / 2);
  return g;
}

// Founder slice is 28% of the pie; the rest is split into two white slices with a gap.
const F = Math.PI * 2 * 0.28;
const GAP = 0.05;

export default function CapTable(p: P) {
  const light = beamLight(p).color;
  // A darker base keeps the slice saturated under the bright rim lights; the emissive carries the hue.
  const deep = useMemo(() => '#' + new THREE.Color(light).multiplyScalar(0.45).getHexString(), [light]);
  const slices = useMemo(() => [wedge(F + GAP, F + Math.PI * 1.05, 0.95, 0.22), wedge(F + Math.PI * 1.05 + GAP, Math.PI * 2 - GAP, 0.95, 0.22)], []);
  const founder = useMemo(() => wedge(GAP / 2, F - GAP / 2, 0.95, 0.3), []);
  const slice = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the founder slice breathes out of the pie and glows; hover lifts it further; a click pops it.
  useLoop((m) => {
    const lift = (wave(m.t, 1, -0.25) * 0.5 + 0.5) * 0.08 + m.hover * 0.12 + Math.abs(pressBounce(m.pressAge)) * 0.35;
    if (slice.current) {
      const mid = F / 2;
      slice.current.position.set(Math.cos(mid) * lift, lift * 0.9, -Math.sin(mid) * lift);
    }
    if (glow.current) glow.current.emissiveIntensity = 0.45 + (wave(m.t, 2) * 0.5 + 0.5) * 0.35 + m.hover * 0.5;
  });

  return (
    <IconMotion seed={29}>
      <group rotation={[0.55, -0.4, 0]} position={[0, -0.15, 0]} scale={1.05}>
        {slices.map((g, i) => (
          <mesh key={i} geometry={g}>
            <Shell finish={p.finish} />
          </mesh>
        ))}
        <group ref={slice}>
          <mesh geometry={founder}>
            <meshStandardMaterial ref={glow} color={deep} emissive={light} emissiveIntensity={0.5} roughness={0.35} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
