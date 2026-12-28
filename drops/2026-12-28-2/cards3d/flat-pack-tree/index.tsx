import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, LOOP_SECONDS, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Flat-Pack Tree',
  description: 'Project card for the slot-together tree: two white ply profiles crossed at right angles, with a glowing star on top. Turns gently and flashes when clicked.',
  tags: ['card', 'tree', 'holiday', 'flat-pack', 'star', 'project'],
};

export const schema = beamSchema({ name: 'Flat-Pack Tree', light: '#7FE3A5' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('matte'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'gift-guide': { name: 'Gift Guide' },
  'winter-shop': { name: 'Winter Shop' },
  spruce: { lightMode: 'custom', light: '#4FD58A' },
  glossy: { name: 'Tree Delivery', finish: 'glossy' },
  chrome: { name: 'Window Display', finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.62} roughness={0.28} />;
  if (finish === 'glossy') return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
  return <meshPhysicalMaterial color="#F1F1F4" roughness={0.7} sheen={0.4} sheenColor="#ffffff" />;
}

/** Half of a tree profile (x ≥ 0), so four of them meet at the trunk without overlapping. */
function profile() {
  const s = new THREE.Shape();
  s.moveTo(0.02, 0.94);
  s.lineTo(0.42, 0.34);
  s.lineTo(0.24, 0.34);
  s.lineTo(0.62, -0.18);
  s.lineTo(0.36, -0.18);
  s.lineTo(0.82, -0.74);
  s.lineTo(0.14, -0.74);
  s.lineTo(0.14, -0.94);
  s.lineTo(0.4, -0.94);
  s.lineTo(0.4, -1.04);
  s.lineTo(0.02, -1.04);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 5 });
  g.translate(0, 0, -0.035);
  return g;
}

function star() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? 0.13 : 0.28;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 5 });
  g.center();
  return g;
}

export default function FlatPackTree(p: P) {
  const light = beamLight(p).color;
  const geo = useMemo(() => ({ profile: profile(), star: star() }), []);
  const tree = useRef<THREE.Group>(null);
  const topper = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const lamp = useRef<THREE.PointLight>(null);

  // Idle: the tree makes a quarter turn per loop (it has four-fold symmetry, so
  // the loop is seamless) and the star breathes. Hover brightens; a click flashes.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (tree.current) tree.current.rotation.y = 0.95 + ((m.t / LOOP_SECONDS) * Math.PI) / 2 + press * 0.5;
    if (topper.current) {
      topper.current.rotation.y = wave(m.t, 1) * 0.35;
      topper.current.scale.setScalar(1 + Math.abs(press) * 0.4 + m.hover * 0.1);
    }
    const g = 0.6 + (wave(m.t, 2) * 0.5 + 0.5) * 0.5 + m.hover * 0.6 + Math.abs(press) * 2;
    if (mat.current) mat.current.emissiveIntensity = g;
    if (lamp.current) lamp.current.intensity = g * 1.8;
  });

  return (
    <IconMotion seed={64} float={0.04} sway={0.04}>
      <group position={[0, -0.22, 0]} rotation={[0.16, 0, 0]} scale={0.98}>
        <group ref={tree} rotation={[0, 0.95, 0]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} geometry={geo.profile} rotation={[0, (i * Math.PI) / 2, 0]} castShadow>
              <Shell finish={p.finish} />
            </mesh>
          ))}
        </group>
        <group ref={topper} position={[0, 1.13, 0]}>
          <mesh geometry={geo.star}>
            <meshStandardMaterial ref={mat} color={light} emissive={light} emissiveIntensity={1.2} roughness={0.3} />
          </mesh>
          <pointLight ref={lamp} color={light} intensity={2} distance={2.2} position={[0, -0.05, 0.35]} />
        </group>
      </group>
    </IconMotion>
  );
}
