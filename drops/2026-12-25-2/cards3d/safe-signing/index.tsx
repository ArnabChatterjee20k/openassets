import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Safe Signing',
  description: 'Project card for the signing check that explains a transaction before you approve it: a layered white shield with a glowing tick.',
  tags: ['card', 'security', 'shield', 'signing', 'approval', 'project'],
};

export const schema = beamSchema({ name: 'Safe Signing' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'spend-limits': { name: 'Spend Limits' },
  'scam-filter': { name: 'Scam Filter' },
  yellow: { lightMode: 'custom', light: '#FFC21A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshPhysicalMaterial color="#C9CED8" metalness={0.72} roughness={0.3} clearcoat={1} clearcoatRoughness={0.12} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Heater shield with flat shoulders, scaled by k. */
const shield = (k: number, depth: number, bevel: number) => {
  const s = new THREE.Shape();
  s.moveTo(-0.8 * k, 0.72 * k);
  s.quadraticCurveTo(-0.36 * k, 0.72 * k, 0, 0.92 * k);
  s.quadraticCurveTo(0.36 * k, 0.72 * k, 0.8 * k, 0.72 * k);
  s.lineTo(0.8 * k, 0.02 * k);
  s.bezierCurveTo(0.8 * k, -0.5 * k, 0.4 * k, -0.84 * k, 0, -1.02 * k);
  s.bezierCurveTo(-0.4 * k, -0.84 * k, -0.8 * k, -0.5 * k, -0.8 * k, 0.02 * k);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 8, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return g;
};

export default function SafeSigning(p: P) {
  const light = beamLight(p).color;
  const outer = useMemo(() => shield(1, 0.2, 0.07), []);
  const inner = useMemo(() => shield(0.74, 0.1, 0.035), []);
  const tick = useMemo(() => {
    const s = new THREE.Shape();
    [[-0.4, 0.02], [-0.27, 0.15], [-0.1, -0.02], [0.27, 0.35], [0.4, 0.22], [-0.1, -0.28]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 5 });
  }, []);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const mark = useRef<THREE.Mesh>(null);
  const plate = useRef<THREE.Mesh>(null);

  // Two "checked" pulses per loop: the plate presses in, the tick jumps out and flares.
  useLoop((m) => {
    const hit = Math.max(blink(m.t, 0.25, 0.09), blink(m.t, 0.75, 0.09));
    const press = pressBounce(m.pressAge);
    if (glow.current) glow.current.emissiveIntensity = 1.1 + wave(m.t, 1) * 0.2 + hit * 1.6 + m.hover * 0.6 + Math.abs(press) * 2;
    if (mark.current) {
      mark.current.position.z = 0.24 + hit * 0.16 + m.hover * 0.06 + Math.abs(press) * 0.25;
      mark.current.scale.setScalar(1 + hit * 0.12);
    }
    if (plate.current) plate.current.position.z = 0.17 - hit * 0.05;
  });

  return (
    <IconMotion seed={33} sway={0.14}>
      <group position={[0, -0.18, 0]} rotation={[0.02, -0.3, 0]} scale={1.14}>
        <mesh geometry={outer}><Shell finish={p.finish} /></mesh>
        <mesh ref={plate} geometry={inner} position={[0, -0.01, 0.17]}><Shell finish={p.finish} color="#D5D7DD" /></mesh>
        <mesh ref={mark} geometry={tick} position={[0, -0.05, 0.24]}>
          <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
        </mesh>
        {[[-0.68, 0.6], [0.68, 0.6], [0, -0.9]].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x, y, 0.165]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.05, 32]} /><meshStandardMaterial color="#A4A8B2" metalness={0.2} roughness={0.35} /></mesh>
        ))}
      </group>
    </IconMotion>
  );
}
