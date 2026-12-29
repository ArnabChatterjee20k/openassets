import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Lens Refills',
  description: 'Project card for a contact lens subscription: a two-well lens case, one lid off, glowing solution inside and a fresh lens floating above it. The light is seeded by the project name.',
  tags: ['card', 'contact lenses', 'subscription', 'lens case', 'refill'],
};

export const schema = beamSchema({ name: 'Lens Refills' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
  ridges: num(16, 40, 2, 'Lid ridges').default(26),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'daily-lenses': { name: 'Daily Lenses' },
  'overnight-care': { name: 'Overnight Care' },
  saline: { lightMode: 'custom', light: '#38C6FF' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome', ridges: 34 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E9EF" metalness={0.85} roughness={0.22} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

const X = 0.6;

/** A screw lid: scalloped grip, bevelled, lying flat with its top at +y. */
function lidGeometry(ridges: number) {
  const s = new THREE.Shape();
  const n = ridges * 12;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 0.5 + 0.018 * Math.cos(a * ridges);
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(r, 0);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelOffset: -0.05, bevelThickness: 0.05, bevelSegments: 6 });
  g.rotateX(-Math.PI / 2);
  return g;
}

const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96);

export default function LensRefills(p: P) {
  const light = beamLight(p).color;
  const lid = useMemo(() => lidGeometry(p.ridges), [p.ridges]);
  const geo = useMemo(
    () => ({
      // Well: outer wall, rounded rim, inner wall down to the bowl.
      well: lathe([[0, -0.36], [0.4, -0.36], [0.46, -0.32], [0.47, -0.24], [0.47, 0.04], [0.455, 0.07], [0.42, 0.08], [0.39, 0.065], [0.38, 0.03], [0.36, -0.1]]),
      // A contact lens: a shallow bowl with a flared edge.
      lens: lathe([[0, 0], [0.08, 0.006], [0.16, 0.03], [0.23, 0.075], [0.28, 0.135], [0.305, 0.18], [0.325, 0.2]]),
    }),
    [],
  );
  const floating = useRef<THREE.Group>(null);
  const cap = useRef<THREE.Group>(null);
  const fluid = useRef<THREE.MeshStandardMaterial>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the lens bobs and tips over its well, the closed lid turns a quarter and back.
  // Hover brightens the solution; a click pops the lid.
  useLoop((m) => {
    const jolt = pressBounce(m.pressAge);
    if (floating.current) {
      floating.current.position.y = 0.5 + wave(m.t, 1, -0.25) * 0.09 + m.hover * 0.1 + Math.abs(jolt) * 0.25;
      floating.current.rotation.set(0.35 + wave(m.t, 1) * 0.22, 0, -0.2 + wave(m.t, 1, 0.25) * 0.16);
    }
    if (cap.current) {
      cap.current.rotation.y = wave(m.t, 1) * 0.5 + jolt * 1.2;
      cap.current.position.y = 0.0 + Math.max(0, wave(m.t, 1)) * 0.05 + Math.abs(jolt) * 0.28;
    }
    const e = 0.95 + wave(m.t, 2) * 0.2 + m.hover * 0.5 + Math.abs(jolt);
    if (fluid.current) fluid.current.emissiveIntensity = e;
    if (ring.current) ring.current.emissiveIntensity = e * 1.2;
  });

  return (
    <IconMotion seed={34} sway={0.05}>
      <group position={[0, -0.4, 0]} rotation={[0.42, -0.2, 0]} scale={1.4}>
        {[-X, X].map((x) => (
          <mesh key={x} geometry={geo.well} position={[x, 0, 0]}>
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* The bar that joins the wells */}
        <mesh position={[0, -0.22, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.55, 1, 1.5]}>
          <capsuleGeometry args={[0.15, 0.5, 12, 32]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* Left: closed */}
        <group ref={cap} position={[-X, 0, 0]}>
          <mesh geometry={lid}>
            <Shell finish={p.finish} />
          </mesh>
          {/* A raised thumb bar, so the turn is visible */}
          <mesh position={[0, 0.225, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.6, 1, 1]}>
            <capsuleGeometry args={[0.06, 0.42, 10, 24]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        {/* Right: open, full of light */}
        <mesh position={[X, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.38, 64]} />
          <meshStandardMaterial ref={fluid} color="#0C0C10" emissive={light} emissiveIntensity={0.95} roughness={0.2} />
        </mesh>
        <group ref={floating} position={[X, 0.5, 0]}>
          <mesh geometry={geo.lens} renderOrder={2}>
            <meshPhysicalMaterial color="#EAF3FF" transparent opacity={0.42} roughness={0.03} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} envMapIntensity={2} />
          </mesh>
          <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.325, 0.012, 12, 96]} />
            <meshStandardMaterial ref={ring} color="#0C0C10" emissive={light} emissiveIntensity={1.1} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
