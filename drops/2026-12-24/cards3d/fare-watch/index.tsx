import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Fare Watch',
  description: 'Project card for Vacancy’s fare tracker: a glossy white jet banking through the beams, its cabin windows and engines glowing in the card light.',
  tags: ['card', 'flights', 'fare alerts', 'airplane', 'travel', 'project'],
};

export const schema = beamSchema({ name: 'Fare Watch' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'group-flights': { name: 'Group Flights' },
  'points-tracker': { name: 'Points Tracker' },
  'neon-sign': { lightMode: 'custom', light: '#FF7A45' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#F2F4F8" metalness={0.82} roughness={0.3} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Swept wing pair, flat, nose toward +x. */
function wing(root: number, tip: number, span: number, sweep: number, depth: number) {
  const s = new THREE.Shape();
  s.moveTo(root / 2, 0);
  s.lineTo(root / 2 - sweep, span);
  s.quadraticCurveTo(root / 2 - sweep - tip * 0.4, span + 0.06, root / 2 - sweep - tip, span);
  s.lineTo(-root / 2, 0);
  s.lineTo(root / 2 - sweep - tip, -span);
  s.quadraticCurveTo(root / 2 - sweep - tip * 0.4, -span - 0.06, root / 2 - sweep, -span);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 5 });
  g.rotateX(-Math.PI / 2);
  return g;
}

export default function FareWatch(p: P) {
  const light = beamLight(p).color;
  const geo = useMemo(() => {
    // Fuselage profile, turned on a lathe: rounded nose, long barrel, tapering tail.
    const pts = [[0, 1.16], [0.09, 1.13], [0.17, 1.05], [0.23, 0.92], [0.255, 0.75], [0.26, 0.4], [0.26, -0.45], [0.22, -0.8], [0.14, -1.08], [0.06, -1.24], [0, -1.27]];
    const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const body = new THREE.LatheGeometry(curve.getPoints(60).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)).reverse(), 48);
    body.rotateZ(-Math.PI / 2);
    const fin = new THREE.Shape();
    fin.moveTo(-0.72, 0.12);
    fin.lineTo(-1.08, 0.66);
    fin.lineTo(-1.3, 0.66);
    fin.lineTo(-1.18, 0.05);
    fin.closePath();
    const finGeo = new THREE.ExtrudeGeometry(fin, { depth: 0.02, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 4 });
    finGeo.translate(0, 0, -0.01);
    return { body, fin: finGeo, wings: wing(0.62, 0.24, 1.22, 0.72, 0.02), tail: wing(0.32, 0.14, 0.46, 0.28, 0.015) };
  }, []);

  const jet = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: banks gently from wing to wing while the windows breathe. Hover banks
  // it further and brightens the cabin; a click rolls it.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (jet.current) {
      jet.current.rotation.x = 0.62 + wave(m.t, 1) * 0.24 + m.hover * 0.12 + press * 0.7;
      jet.current.rotation.z = 0.2 + wave(m.t, 1, 0.25) * 0.05;
    }
    if (glow.current) glow.current.emissiveIntensity = 1.5 + wave(m.t, 2) * 0.5 + m.hover * 0.9 + Math.abs(press) * 2;
  });

  const glowMat = <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.35} />;
  return (
    <IconMotion seed={12}>
      <group position={[0, -0.02, 0]} rotation={[0, 0.42, 0]} scale={1.16}>
        <group ref={jet} rotation={[0.62, 0, 0.2]}>
          <mesh geometry={geo.body}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh geometry={geo.wings} position={[0.08, -0.09, 0]}>
            <Shell finish={p.finish} color="#E9EAEE" />
          </mesh>
          <mesh geometry={geo.tail} position={[-1.02, 0.04, 0]}>
            <Shell finish={p.finish} color="#E9EAEE" />
          </mesh>
          <mesh geometry={geo.fin}>
            <Shell finish={p.finish} />
          </mesh>
          {/* One glowing line of cabin windows each side, sharing a material */}
          {[1, -1].map((side) => (
            <mesh key={side} position={[0.06, 0.09, side * 0.232]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.03, 1.16, 8, 16]} />
              {side === 1 ? glowMat : <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.5} />}
            </mesh>
          ))}
          {/* Engines with lit intakes */}
          {[0.52, -0.52].map((z) => (
            <group key={z} position={[0.16, -0.2, z]} rotation={[0, 0, Math.PI / 2]}>
              <mesh>
                <capsuleGeometry args={[0.105, 0.2, 12, 32]} />
                <Shell finish={p.finish} />
              </mesh>
              <mesh position={[0, -0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.075, 0.022, 12, 32]} />
                <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
