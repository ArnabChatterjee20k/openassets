import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Gift Wrapping',
  description: 'Project card for the gift-wrap add-on: a glossy white present tied with a ribbon that glows in the card light. The lid lifts on hover.',
  tags: ['card', 'gift', 'present', 'holiday', 'wrapping', 'project'],
};

export const schema = beamSchema({ name: 'Gift Wrapping', light: '#FFD91A' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'secret-santa': { name: 'Secret Santa' },
  'gift-cards': { name: 'Gift Cards' },
  'lamp-yellow': { lightMode: 'custom', light: '#FFD91A' },
  matte: { name: 'Bundle Builder', finish: 'matte' },
  chrome: { name: 'Corporate Gifts', finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.62} roughness={0.26} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** A flat ribbon loop: a teardrop outline extruded to the ribbon's width. */
function loopGeo() {
  const outline = (k: number) => {
    const c = new THREE.CubicBezierCurve(new THREE.Vector2(0, 0), new THREE.Vector2(0.28 * k, 0.62 * k), new THREE.Vector2(0.98 * k, 0.5 * k), new THREE.Vector2(0.72 * k, 0.14 * k));
    const d = new THREE.CubicBezierCurve(new THREE.Vector2(0.72 * k, 0.14 * k), new THREE.Vector2(0.56 * k, -0.06 * k), new THREE.Vector2(0.2 * k, -0.02 * k), new THREE.Vector2(0, 0));
    return [...c.getPoints(24), ...d.getPoints(16).slice(1)];
  };
  const s = new THREE.Shape(outline(1));
  s.holes.push(new THREE.Path(outline(0.72).map((v) => new THREE.Vector2(v.x + 0.1, v.y + 0.035))));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4 });
  g.translate(0, 0, -0.1);
  return g;
}

export default function GiftWrapping(p: P) {
  const light = beamLight(p).color;
  const loop = useMemo(loopGeo, []);
  const lid = useRef<THREE.Group>(null);
  const bows = useRef<(THREE.Group | null)[]>([]);
  const glow = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.35 }), []);
  glow.color.set(light);
  glow.emissive.set(light);
  glow.emissiveIntensity = 0.9;

  // Idle: the ribbon's glow breathes and the bow flexes. Hover lifts the lid; a click pops it.
  useLoop((m) => {
    glow.emissiveIntensity = 0.4 + (wave(m.t, 1) * 0.5 + 0.5) * 0.35 + m.hover * 0.4;
    const pop = Math.max(0, pressBounce(m.pressAge));
    if (lid.current) {
      lid.current.position.y = 0.4 + Math.max(0, wave(m.t, 1, 0.1)) * 0.06 + m.hover * 0.16 + pop * 0.4;
      lid.current.rotation.z = m.hover * 0.06 + pop * 0.2;
    }
    bows.current.forEach((b, i) => {
      if (b) b.rotation.z = 0.12 + wave(m.t, 2, i * 0.5) * 0.05 + pop * 0.3;
    });
  });

  return (
    <IconMotion seed={12} float={0.05}>
      <group position={[0, -0.32, 0]} rotation={[0.3, -0.55, 0]} scale={1.02}>
        <RoundedBox args={[1.36, 1.02, 1.36]} radius={0.09} smoothness={6} position={[0, -0.2, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* Ribbon round the box: thin slabs standing just proud of it. */}
        <RoundedBox args={[0.24, 1.0, 1.4]} radius={0.02} position={[0, -0.2, 0]} material={glow} />
        <RoundedBox args={[1.4, 1.0, 0.24]} radius={0.02} position={[0, -0.2, 0]} material={glow} />
        <group ref={lid} position={[0, 0.4, 0]}>
          <RoundedBox args={[1.52, 0.32, 1.52]} radius={0.09} smoothness={6}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <RoundedBox args={[0.24, 0.35, 1.56]} radius={0.02} material={glow} />
          <RoundedBox args={[1.56, 0.35, 0.24]} radius={0.02} material={glow} />
          {[0, 1, 2, 3].map((i) => (
            <group key={i} position={[0, 0.18, 0]} rotation={[0, (i * Math.PI) / 2 + 0.1, 0]}>
              <group ref={(el) => void (bows.current[i] = el)} rotation={[0, 0, 0.12]}>
                <mesh geometry={loop} material={glow} scale={i % 2 ? 0.72 : 0.9} />
              </group>
            </group>
          ))}
          <mesh position={[0, 0.25, 0]} material={glow}>
            <sphereGeometry args={[0.13, 32, 24]} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
