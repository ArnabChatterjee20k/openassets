import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Supper Club',
  description: 'Project card for the members\' supper club: a coupe filled to the brim with a glowing drink, bubbles rising, lit by beams seeded from the project name.',
  tags: ['card', 'restaurant', 'supper club', 'cocktail', 'membership'],
};

export const schema = beamSchema({ name: 'Supper Club', light: '#4FD1C5' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'wine-list': { name: 'Wine List' },
  'gift-vouchers': { name: 'Gift Vouchers' },
  'big-spoon-mint': { lightMode: 'custom', light: '#4FD1C5' },
  chrome: { finish: 'chrome' },
  matte: { name: 'Happy Hour', finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshPhysicalMaterial color="#DCE0E8" metalness={0.72} roughness={0.2} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.5} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F2EFF4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color="#F6F3F8" roughness={0.16} clearcoat={1} clearcoatRoughness={0.07} side={THREE.DoubleSide} />;
}

const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96);
const BUBBLES = 7;

export default function SupperClub(p: P) {
  const light = beamLight(p).color;
  const drink = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const bubbles = useRef<(THREE.Mesh | null)[]>([]);
  const garnish = useRef<THREE.Group>(null);

  // One profile, walked up the outside and back down the inside of the bowl.
  const glass = useMemo(
    () =>
      lathe([
        [0, 0], [0.5, 0], [0.54, 0.02], [0.52, 0.05], [0.3, 0.08], [0.1, 0.12], [0.06, 0.2], [0.052, 0.5], [0.06, 0.66], [0.12, 0.74],
        [0.36, 0.8], [0.66, 0.92], [0.85, 1.1], [0.91, 1.26], [0.92, 1.33], [0.9, 1.345], [0.88, 1.33], [0.86, 1.26], [0.8, 1.12], [0.62, 0.97], [0.34, 0.85], [0, 0.81],
      ]),
    [],
  );
  const liquid = useMemo(() => lathe([[0, 0.83], [0.34, 0.87], [0.62, 0.99], [0.8, 1.14], [0.845, 1.24], [0.0, 1.24]]), []);

  useLoop((m) => {
    const slosh = wave(m.t, 2) * 0.03 + pressBounce(m.pressAge) * 0.16 + m.px * m.hover * 0.06;
    if (drink.current) drink.current.rotation.z = slosh;
    if (garnish.current) garnish.current.rotation.z = -0.62 + slosh * 0.9 + wave(m.t, 1) * 0.03;
    if (glow.current) glow.current.emissiveIntensity = 0.8 + (wave(m.t, 1) * 0.5 + 0.5) * 0.35 + m.hover * 0.4;
    bubbles.current.forEach((b, i) => {
      if (!b) return;
      const u = cycle(m.t, 1 + (i % 2), i * 0.37 + 0.15);
      b.position.y = 1.28 + u * 0.62;
      b.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * u)));
    });
  });

  return (
    <IconMotion seed={67} float={0.03} sway={0.1}>
      <group position={[0, -1.02, 0]} rotation={[0.16, 0, 0.05]} scale={1.22}>
        <mesh geometry={glass}>
          <Shell finish={p.finish} />
        </mesh>
        <group ref={drink}>
          <mesh geometry={liquid} position={[0, 0.045, 0]}>
            <meshStandardMaterial ref={glow} color="#1A0C1E" emissive={light} emissiveIntensity={0.9} roughness={0.08} side={THREE.DoubleSide} />
          </mesh>
        </group>
        {/* Cherry on a pick, resting on the rim */}
        <group ref={garnish} position={[0.1, 1.33, 0.12]} rotation={[0, 0, -0.62]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 1.15, 12]} />
            <Shell finish="chrome" />
          </mesh>
          {[0.02, 0.27].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <sphereGeometry args={[0.13, 40, 40]} />
              <Shell finish={p.finish} />
            </mesh>
          ))}
          <mesh position={[0, 0.79, 0]}>
            <sphereGeometry args={[0.045, 24, 24]} />
            <Shell finish="chrome" />
          </mesh>
        </group>
        {Array.from({ length: BUBBLES }, (_, i) => (
          <mesh key={i} ref={(el) => void (bubbles.current[i] = el)} position={[-0.55 + ((i * 0.37) % 1) * 0.9, 1.28 + ((i * 0.31) % 1) * 0.5, -0.15 + ((i * 0.53) % 1) * 0.4]}>
            <sphereGeometry args={[0.035 + (i % 3) * 0.014, 20, 20]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
