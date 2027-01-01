import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Glow Pens',
  description: 'Feature card for drawing on your shots: a fat white stylus that has just drawn a glowing heart, with its tip lit in the beam colour. The line redraws on a loop.',
  tags: ['card', 'pen', 'stylus', 'draw', 'decorate', 'feature'],
};

export const schema = beamSchema({ name: 'Glow Pens' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'sign-here': { name: 'Sign Here' },
  'doodle-pad': { name: 'Doodle Pad' },
  violet: { lightMode: 'custom', light: '#8A7BFF' },
  chrome: { name: 'Autographs', finish: 'chrome' },
  matte: { name: 'Love Notes', finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** A hand-drawn heart as one stroke that starts and ends at its bottom point. */
const HEART = Array.from({ length: 41 }, (_, i) => {
  const t = Math.PI + (i / 40) * Math.PI * 2;
  const x = 16 * Math.sin(t) ** 3;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return new THREE.Vector3((x / 17) * 0.66, (y / 17) * 0.66, 0);
});
const SEGMENTS = 160;
const RADIAL = 16;

export default function GlowPens(p: P) {
  const light = beamLight(p).color;
  const pen = useRef<THREE.Group>(null);
  const line = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  const curve = useMemo(() => new THREE.CatmullRomCurve3(HEART, false), []);
  const stroke = useMemo(() => new THREE.TubeGeometry(curve, SEGMENTS, 0.055, RADIAL, false), [curve]);
  const path = useMemo(() => new THREE.TubeGeometry(curve, SEGMENTS, 0.03, 8, false), [curve]);
  const barrel = useMemo(() => {
    const pts = [[0.0, 0.2], [0.07, 0.22], [0.15, 0.42], [0.19, 0.5], [0.2, 0.62], [0.2, 1.42], [0.185, 1.5], [0.12, 1.55], [0, 1.56]];
    return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 56);
  }, []);

  // The heart is whole at rest. In the loop the pen goes round once, redrawing it.
  useLoop((m) => {
    const u = THREE.MathUtils.smoothstep((m.t / 4) % 1, 0.1, 0.8);
    const whole = (m.t / 4) % 1 < 0.1 || (m.t / 4) % 1 >= 0.8;
    if (line.current) (line.current.geometry as THREE.TubeGeometry).setDrawRange(0, whole ? Infinity : Math.max(1, Math.floor(u * SEGMENTS)) * RADIAL * 6);
    if (pen.current) {
      const q = curve.getPointAt(whole ? 0 : u);
      pen.current.position.set(q.x, q.y + Math.abs(pressBounce(m.pressAge)) * 0.3, 0.06);
      pen.current.rotation.z = -1.22 + wave(m.t, 2) * 0.05;
    }
    if (glow.current) glow.current.emissiveIntensity = 1.35 + wave(m.t, 2) * 0.25 + m.hover * 0.6 + Math.abs(pressBounce(m.pressAge)) * 1.5;
  });

  return (
    <IconMotion seed={12} sway={0.1}>
      <group position={[-0.55, 0.06, 0]} rotation={[-0.12, 0.18, 0]} scale={1.5}>
        {/* Where the line will go: the unlit tube */}
        <mesh geometry={path}>
          <meshStandardMaterial color={light} transparent opacity={0.2} roughness={0.5} />
        </mesh>
        <mesh ref={line} geometry={stroke}>
          <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.35} />
        </mesh>
        <group ref={pen} position={[HEART[0].x, HEART[0].y, 0.06]} rotation={[0.3, 0, -1.22]}>
          <mesh position={[0, 0.1, 0]}>
            <coneGeometry args={[0.075, 0.22, 36]} />
            <meshStandardMaterial color="#2B2B33" roughness={0.4} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.07, 28, 20]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.8} />
          </mesh>
          <mesh geometry={barrel}>
            <Shell finish={p.finish} />
          </mesh>
          {/* Grip rings and side button */}
          {[0.56, 0.63, 0.7].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.2, 0.014, 12, 56]} />
              <meshStandardMaterial color="#3A3A44" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 0.98, 0.19]} scale={[0.5, 1.6, 0.35]}>
            <sphereGeometry args={[0.09, 28, 20]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.9} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
