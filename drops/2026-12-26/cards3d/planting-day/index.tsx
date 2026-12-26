import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Planting Day',
  description: 'Project card for volunteer planting days: a glossy white spade with a glowing grip and collar that digs in when you click it.',
  tags: ['card', 'spade', 'shovel', 'volunteer', 'event', 'project'],
};

export const schema = beamSchema({ name: 'Planting Day', light: '#FF9F43' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'trail-crew': { name: 'Trail Crew' },
  'community-garden': { name: 'Community Garden' },
  lantern: { lightMode: 'custom', light: '#FF9F43', background: '#0D0703' },
  chrome: { finish: 'chrome', name: 'River Cleanup' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.36} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F4F5F1" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F1" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function PlantingDay(p: P) {
  const light = beamLight(p).color;
  const blade = useMemo(() => {
    // Lofted from the shoulder to the tip: every row is a flat rounded section, dished
    // like a real spade, so the light rolls across one smooth surface.
    const ROWS = 72;
    const COLS = 72;
    const pw = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
    const pos: number[] = [];
    const index: number[] = [];
    for (let r = 0; r <= ROWS; r++) {
      const v = r / ROWS;
      const w = 0.46 * Math.min(1, v / 0.05 + 0.0001) ** 0.4 * (v < 0.52 ? 1 - v * 0.06 : 0.969 * Math.sqrt(Math.max(0, 1 - ((v - 0.52) / 0.48) ** 1.9)));
      const thick = 0.05 * Math.min(1, v / 0.05) ** 0.5 * Math.min(1, (1 - v) / 0.06) ** 0.5;
      for (let c = 0; c <= COLS; c++) {
        const a = (c / COLS) * Math.PI * 2;
        const x = pw(Math.cos(a), 0.75) * w;
        pos.push(x, 0.42 - v * 1.2, x * x * 0.7 - v * v * 0.1 + pw(Math.sin(a), 0.6) * thick);
        if (r < ROWS && c < COLS) {
          const i = r * (COLS + 1) + c;
          index.push(i, i + 1, i + COLS + 1, i + 1, i + COLS + 2, i + COLS + 1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }, []);
  const spade = useRef<THREE.Group>(null);
  const glow = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Idle: a slow rock as if testing the ground. Hover lifts it, a click stabs it down.
  useLoop((m) => {
    const hit = pressBounce(m.pressAge);
    if (spade.current) {
      spade.current.position.y = m.hover * 0.12 - Math.abs(hit) * 0.35;
      spade.current.rotation.y = wave(m.t, 1) * 0.42;
      spade.current.rotation.z = wave(m.t, 2) * 0.035 + hit * 0.12;
    }
    glow.current.forEach((g, i) => {
      if (g) g.emissiveIntensity = 0.45 + (0.5 + 0.5 * wave(m.t, 2, i * 0.3)) * 0.45 + m.hover * 0.5 + Math.abs(hit) * 2;
    });
  });

  const Lit = ({ i }: { i: number }) => <meshStandardMaterial ref={(el) => void (glow.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />;

  return (
    <IconMotion seed={0} float={0.04}>
      <group position={[0.02, -0.06, 0]} rotation={[0.1, -0.2, -0.75]} scale={1.2}>
        <group ref={spade}>
          <mesh geometry={blade} position={[0, -0.52, 0]} castShadow>
            <Shell finish={p.finish} />
          </mesh>
          {/* socket running down into the blade */}
          <mesh position={[0, -0.16, 0.05]}>
            <capsuleGeometry args={[0.095, 0.42, 12, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.12, 0.05]}>
            <cylinderGeometry args={[0.115, 0.115, 0.09, 40]} />
            <Lit i={0} />
          </mesh>
          <mesh position={[0, 0.5, 0.05]} castShadow>
            <cylinderGeometry args={[0.068, 0.078, 0.76, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* D-handle: a yoke with a glowing grip across the top */}
          <mesh position={[0, 0.98, 0.05]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.21, 0.058, 20, 48, Math.PI]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 1.03, 0.05]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.078, 0.44, 12, 32]} />
            <Lit i={1} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
