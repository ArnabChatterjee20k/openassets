import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Evergreen Monthly',
  description: 'Project card for the monthly giving circle: a smooth white pine in three tiers with glowing rings that light one after another, like gifts arriving.',
  tags: ['card', 'pine', 'tree', 'monthly giving', 'membership', 'project'],
};

export const schema = beamSchema({ name: 'Evergreen Monthly', light: '#2EF2C4' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'adopt-an-acre': { name: 'Adopt an Acre' },
  'winter-appeal': { name: 'Winter Appeal' },
  spruce: { lightMode: 'custom', light: '#2EF2C4', background: '#03100D' },
  chrome: { finish: 'chrome', name: 'Founders Circle' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.36} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F4F5F1" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F1" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** One skirt of the pine: a flared cone with a fat rounded hem. */
function tier(r: number, h: number) {
  const curve = new THREE.SplineCurve([
    new THREE.Vector2(r * 0.3, 0.02),
    new THREE.Vector2(r * 0.82, -0.03),
    new THREE.Vector2(r, 0.04),
    new THREE.Vector2(r * 0.95, 0.11),
    new THREE.Vector2(r * 0.7, h * 0.36),
    new THREE.Vector2(r * 0.4, h * 0.66),
    new THREE.Vector2(r * 0.12, h * 0.94),
    new THREE.Vector2(0.001, h),
  ]);
  return new THREE.LatheGeometry(curve.getPoints(70), 96);
}

const TIERS = [
  { y: -0.66, r: 0.74, h: 0.95 },
  { y: -0.18, r: 0.57, h: 0.88 },
  { y: 0.28, r: 0.4, h: 0.84 },
];

export default function EvergreenMonthly(p: P) {
  const light = beamLight(p).color;
  const geos = useMemo(() => TIERS.map((t) => tier(t.r, t.h)), []);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const rings = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Idle: light climbs the rings one tier at a time while the skirts sway against each other.
  useLoop((m) => {
    const hit = pressBounce(m.pressAge);
    groups.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.z = wave(m.t, 1) * 0.025 * (i + 1);
      g.position.y = TIERS[i].y + (m.hover * 0.06 + Math.abs(hit) * 0.16) * i;
    });
    rings.current.forEach((r, i) => {
      if (!r) return;
      const d = cycle(m.t, 2, -i * 0.2);
      r.emissiveIntensity = 0.4 + Math.exp(-d * 5) * 0.9 + m.hover * 0.4 + Math.abs(hit) * 2;
    });
  });

  return (
    <IconMotion seed={0} float={0.04}>
      <group position={[0, -0.02, 0]} rotation={[-0.06, 0, 0.05]} scale={1.08}>
        <mesh position={[0, -0.84, 0]}>
          <cylinderGeometry args={[0.14, 0.2, 0.44, 40]} />
          <Shell finish={p.finish} />
        </mesh>
        {TIERS.map((t, i) => (
          <group key={i} ref={(el) => void (groups.current[i] = el)} position={[0, t.y, 0]}>
            <mesh geometry={geos[i]} castShadow>
              <Shell finish={p.finish} />
            </mesh>
            {/* the glowing hem */}
            <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[t.r * 0.97, 0.062, 24, 96]} />
              <meshStandardMaterial ref={(el) => void (rings.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
