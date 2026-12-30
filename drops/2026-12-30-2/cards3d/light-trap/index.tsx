import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Light Trap',
  description: 'Project card for lamp hire: a white field lantern with a lit glass chimney and a swinging handle.',
  tags: ['card', 'lantern', 'lamp', 'light', 'hire', 'equipment', 'project'],
};

export const schema = beamSchema({ name: 'Light Trap', light: '#FF9F43' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'lamp-hire': { name: 'Lamp Hire' },
  'garden-watch': { name: 'Garden Watch' },
  filament: { lightMode: 'custom', light: '#FF9F43' },
  chrome: { finish: 'chrome', name: 'School Kits' },
  matte: { finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EE" metalness={0.75} roughness={0.3} envMapIntensity={1.7} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(70), 64);

export default function LightTrap(p: P) {
  const light = beamLight(p).color;
  const g = useMemo(
    () => ({
      base: lathe([[0.001, -0.98], [0.5, -0.98], [0.6, -0.93], [0.61, -0.8], [0.56, -0.7], [0.36, -0.64], [0.3, -0.56], [0.33, -0.48], [0.001, -0.46]]),
      glass: lathe([[0.3, -0.48], [0.42, -0.32], [0.47, -0.1], [0.42, 0.14], [0.29, 0.32]]),
      cap: lathe([[0.3, 0.3], [0.54, 0.32], [0.52, 0.39], [0.24, 0.5], [0.2, 0.62], [0.27, 0.68], [0.24, 0.76], [0.001, 0.8]]),
      flame: lathe([[0.001, -0.34], [0.12, -0.28], [0.17, -0.14], [0.11, 0.04], [0.001, 0.22]]),
    }),
    [],
  );
  const handle = useRef<THREE.Group>(null);
  const flame = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const lamp = useRef<THREE.PointLight>(null);

  // The flame breathes and gutters once a loop, the handle swings; a click makes it flare.
  useLoop((m) => {
    const flare = Math.abs(pressBounce(m.pressAge));
    const e = 1 + 0.16 * wave(m.t, 2) + 0.08 * wave(m.t, 7) - flicker(m.t, 0.6) * 0.5 + m.hover * 0.5 + flare;
    if (mat.current) mat.current.emissiveIntensity = 1.15 * e;
    if (lamp.current) lamp.current.intensity = 2.6 * e;
    if (flame.current) flame.current.scale.set(1 - 0.05 * wave(m.t, 4), 0.86 + e * 0.16, 1 - 0.05 * wave(m.t, 4));
    if (handle.current) handle.current.rotation.x = 0.26 + 0.24 * wave(m.t, 1) + pressBounce(m.pressAge) * 0.5;
  });

  return (
    <IconMotion seed={31}>
      <group position={[0, -0.02, 0]} scale={0.98}>
        <mesh geometry={g.base} castShadow><Shell finish={p.finish} /></mesh>
        <mesh geometry={g.cap} castShadow><Shell finish={p.finish} /></mesh>
        <mesh geometry={g.glass}>
          <meshPhysicalMaterial color="#ffffff" transparent opacity={0.2} roughness={0.04} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh ref={flame} geometry={g.flame}>
          <meshStandardMaterial ref={mat} color="#120C06" emissive={light} emissiveIntensity={1.15} roughness={0.6} />
        </mesh>
        <pointLight ref={lamp} color={light} intensity={2.6} distance={3} position={[0, -0.05, 0.1]} />
        {/* Wire guard: two hoops and four uprights */}
        {[-0.3, 0.12].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.485, 0.018, 12, 64]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {[45, 135, 225, 315].map((d) => (
          <mesh key={d} position={[Math.cos((d * Math.PI) / 180) * 0.5, -0.09, Math.sin((d * Math.PI) / 180) * 0.5]}>
            <capsuleGeometry args={[0.02, 0.92, 6, 14]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* Wick wheel, picked out in the light */}
        <mesh position={[0.42, -0.55, 0.2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.08, 0.05, 24]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        {/* Handle, hinged on two studs in the cap's rim */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.57, 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.09, 24]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
        ))}
        <group ref={handle} position={[0, 0.35, 0]} rotation={[0.26, 0, 0]}>
          <mesh>
            <torusGeometry args={[0.59, 0.03, 14, 64, Math.PI]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.59, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.055, 0.22, 8, 20]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
