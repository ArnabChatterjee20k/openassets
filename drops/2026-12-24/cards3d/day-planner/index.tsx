import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Day Planner',
  description: 'Project card for Vacancy’s day-by-day planner: a folded white map with a dotted route leading to a pin whose eye glows in the card light.',
  tags: ['card', 'itinerary', 'map', 'planner', 'travel', 'project'],
};

export const schema = beamSchema({ name: 'Day Planner' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'road-trips': { name: 'Road Trips' },
  'shared-lists': { name: 'Shared Lists' },
  marquee: { lightMode: 'custom', light: '#FFC24D' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#F2F4F8" metalness={0.8} roughness={0.3} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
}

const PANELS = 4;
const PW = 0.62; // panel width before folding
const FOLD = 0.24; // rise of each fold
/** Height of the folded sheet at x (measured from the left edge). */
const lift = (x: number) => {
  const k = x / PW;
  const i = Math.floor(k);
  return (i % 2 ? 1 - (k - i) : k - i) * FOLD;
};
/** Route across the folds: x along the sheet, z depth. */
const ROUTE: [number, number][] = [[0.2, 0.42], [0.42, 0.3], [0.62, 0.12], [0.84, 0.04], [1.06, 0.1], [1.28, 0.2], [1.48, 0.16], [1.66, 0.02]];

export default function DayPlanner(p: P) {
  const light = beamLight(p).color;
  const geo = useMemo(() => {
    // One zig-zag sheet, extruded so the folds are seamless.
    const s = new THREE.Shape();
    const t = 0.055;
    for (let i = 0; i <= PANELS; i++) i ? s.lineTo(i * PW, i % 2 ? FOLD : 0) : s.moveTo(0, 0);
    for (let i = PANELS; i >= 0; i--) s.lineTo(i * PW, (i % 2 ? FOLD : 0) - t);
    s.closePath();
    const map = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 4 });
    map.translate(0, 0, -0.65);
    // Pin: a flat map marker with a hole, thick and softly bevelled.
    const m = new THREE.Shape();
    m.moveTo(0, -0.84);
    m.bezierCurveTo(0.12, -0.56, 0.42, -0.3, 0.42, 0.06);
    m.absarc(0, 0.06, 0.42, 0, Math.PI, false);
    m.bezierCurveTo(-0.42, -0.3, -0.12, -0.56, 0, -0.84);
    const hole = new THREE.Path();
    hole.absarc(0, 0.06, 0.2, 0, Math.PI * 2, true);
    m.holes.push(hole);
    const pin = new THREE.ExtrudeGeometry(m, { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 8, curveSegments: 40 });
    pin.translate(0, 0, -0.07);
    return { map, pin };
  }, []);

  const pin = useRef<THREE.Group>(null);
  const eye = useRef<THREE.MeshStandardMaterial>(null);
  const dots = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Idle: light runs along the route to the pin, which bobs. Hover lifts the
  // pin; a click drops it into the map.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (pin.current) {
      pin.current.position.y = 1.06 + Math.max(0, wave(m.t, 2)) * 0.1 + m.hover * 0.12 - press * 0.22;
      pin.current.rotation.y = wave(m.t, 1) * 0.3;
    }
    if (eye.current) eye.current.emissiveIntensity = 1.6 + wave(m.t, 2) * 0.5 + m.hover + Math.abs(press) * 2;
    dots.current.forEach((d, i) => d && (d.emissiveIntensity = 0.5 + 1.8 * Math.max(0, wave(m.t, 2, -i / 10)) ** 2));
  });

  const [px, pz] = ROUTE[ROUTE.length - 1];
  return (
    <IconMotion seed={38}>
      <group position={[0, -0.72, 0]} rotation={[0.32, 0.26, 0]} scale={1.08}>
        <group position={[(-PANELS * PW) / 2, 0, 0]}>
          <mesh geometry={geo.map}>
            <Shell finish={p.finish} />
          </mesh>
          {ROUTE.slice(0, -1).map(([x, z], i) => (
            <mesh key={i} position={[x, lift(x) + 0.028, z]}>
              <sphereGeometry args={[0.045, 20, 16]} />
              <meshStandardMaterial ref={(el) => void (dots.current[i] = el)} color={light} emissive={light} emissiveIntensity={0.9} />
            </mesh>
          ))}
          <group ref={pin} position={[px, 1.06, pz]}>
            <mesh geometry={geo.pin}>
              <Shell finish={p.finish} />
            </mesh>
            {/* Glowing lens filling the hole, visible from both sides */}
            <mesh position={[0, 0.06, 0]} scale={[1, 1, 0.55]}>
              <sphereGeometry args={[0.2, 32, 24]} />
              <meshStandardMaterial ref={eye} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
