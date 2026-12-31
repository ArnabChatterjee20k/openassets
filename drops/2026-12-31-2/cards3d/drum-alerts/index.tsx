import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Drum Alerts',
  description: 'Project card for "your load is done" alerts: a white bell with a glowing clapper and rim. It swings on idle and rings hard when clicked.',
  tags: ['card', 'bell', 'alerts', 'notifications', 'laundry', 'project'],
};

export const schema = beamSchema({ name: 'Drum Alerts', light: '#7C69F0' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'dryer-pings': { name: 'Dryer Pings' },
  'quiet-hours': { name: 'Quiet Hours' },
  softener: { lightMode: 'custom', light: '#F77FAE' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.26} envMapIntensity={1.5} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

export default function DrumAlerts(p: P) {
  const light = beamLight(p).color;
  const bell = useRef<THREE.Group>(null);
  const clapper = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const rim = useRef<THREE.MeshStandardMaterial>(null);

  const profile = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      ([[0.02, 0.62], [0.2, 0.6], [0.38, 0.47], [0.46, 0.24], [0.5, -0.04], [0.57, -0.3], [0.74, -0.48], [0.78, -0.56]] as const).map(([x, y]) => new THREE.Vector3(x, y, 0)),
      false,
      'catmullrom',
      0.5,
    );
    const outer = curve.getPoints(60).map((v) => new THREE.Vector2(v.x, v.y));
    // Turn under at the lip, then back up inside, so the bell has real thickness.
    const inner = [...outer].reverse().map((v) => new THREE.Vector2(Math.max(0.01, v.x - 0.09), Math.min(v.y - 0.02, 0.5)));
    return new THREE.LatheGeometry([...outer, new THREE.Vector2(0.77, -0.62), new THREE.Vector2(0.7, -0.62), ...inner], 72);
  }, []);

  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const ring = (blink(m.t, 0.3, 0.12) + blink(m.t, 0.62, 0.12)) * wave(m.t, 14) * 0.13;
    const swing = wave(m.t, 2) * 0.13 * (1 + m.hover) + ring + press * 0.7;
    if (bell.current) bell.current.rotation.z = -0.14 + swing;
    if (clapper.current) clapper.current.rotation.z = -swing * 1.5 + wave(m.t, 2, 0.12) * 0.12;
    const e = blink(m.t, 0.3, 0.1) + blink(m.t, 0.62, 0.1) + Math.abs(press) * 1.6 + m.hover * 0.5;
    if (glow.current) glow.current.emissiveIntensity = 1.5 + e * 1.8;
    if (rim.current) rim.current.emissiveIntensity = 1.1 + e * 1.4;
  });

  return (
    <IconMotion seed={33} float={0.03} sway={0.05}>
      {/* Tipped back so the lit clapper shows under the lip */}
      <group position={[0, 0.62, 0]} scale={1.28} rotation={[-0.62, 0, 0]}>
        <group ref={bell} rotation={[0, 0, -0.14]}>
          <group position={[0, -0.66, 0]}>
            <mesh geometry={profile}>
              <Shell finish={p.finish} />
            </mesh>
            {/* Crown loop */}
            <mesh position={[0, 0.72, 0]}>
              <torusGeometry args={[0.13, 0.052, 20, 48]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* Lit band above the lip */}
            <mesh position={[0, -0.31, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.585, 0.028, 16, 90]} />
              <meshStandardMaterial ref={rim} color={light} emissive={light} emissiveIntensity={1.2} />
            </mesh>
            <group ref={clapper} position={[0, 0.2, 0]}>
              <mesh position={[0, -0.9, 0]}>
                <sphereGeometry args={[0.21, 40, 32]} />
                <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.25} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
