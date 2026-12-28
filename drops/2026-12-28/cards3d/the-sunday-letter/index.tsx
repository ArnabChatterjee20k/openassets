import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, clamp, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'The Sunday Letter',
  description: 'Project card for the newsletter itself: an open envelope with a page rising out of it and a glowing seal, lit by beams seeded from the project name.',
  tags: ['card', 'envelope', 'letter', 'newsletter', 'email', 'issue'],
};

export const schema = beamSchema({ name: 'The Sunday Letter' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'member-edition': { name: 'Member Edition' },
  'the-archive': { name: 'The Archive' },
  cane: { lightMode: 'custom', light: '#F2B632' },
  chrome: { finish: 'chrome', name: 'Welcome Series' },
  matte: { finish: 'matte', name: 'Field Notes', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, tone = '#F4F4F6' }: { finish: P['finish']; tone?: string }) {
  // Flat faces mirror the dark room, so keep some diffuse: brushed silver, not a black mirror.
  if (finish === 'chrome') return <meshPhysicalMaterial color="#C9CED8" metalness={0.55} roughness={0.32} clearcoat={0.6} clearcoatRoughness={0.2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={tone} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={tone} roughness={0.34} clearcoat={0.6} clearcoatRoughness={0.3} />;
}

const W = 0.86; // half width
const H = 0.52; // half height

const slab = (pts: [number, number][], depth: number) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.022, bevelSegments: 2 });
};

export default function TheSundayLetter(p: P) {
  const light = beamLight(p).color;
  const page = useRef<THREE.Group>(null);
  const flap = useRef<THREE.Group>(null);
  const seal = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  const geo = useMemo(
    () => ({
      // Pocket front: two side folds, then the bottom fold laid over them.
      left: slab([[-W, -H], [-W, H], [-0.06, -0.1]], 0.03),
      right: slab([[W, -H], [0.06, -0.1], [W, H]], 0.03),
      bottom: slab([[-W, -H], [W, -H], [0.1, 0.02], [-0.1, 0.02]], 0.03),
      flap: slab([[-W, 0], [W, 0], [0.1, 0.56], [-0.1, 0.56]], 0.03),
    }),
    [],
  );

  // Idle: the page rises and settles, the seal glows. Hover lifts it further; a click pops it up.
  useLoop((m) => {
    const pop = Number.isFinite(m.pressAge) ? Math.sin(Math.PI * clamp(m.pressAge / 0.8)) : 0;
    if (page.current) page.current.position.y = 0.3 + wave(m.t, 1) * 0.09 + m.hover * 0.12 + pop * 0.35;
    if (flap.current) flap.current.rotation.x = -0.35 - wave(m.t, 1) * 0.1 - pressBounce(m.pressAge) * 0.4;
    if (glow.current) glow.current.emissiveIntensity = 0.75 + wave(m.t, 2) * 0.3 + m.hover * 0.6;
    if (seal.current) seal.current.scale.setScalar(1 + wave(m.t, 2) * 0.03 + pressBounce(m.pressAge) * 0.3);
  });

  return (
    <IconMotion seed={33} float={0.05}>
      <group rotation={[-0.04, 0.12, 0.07]} position={[0, -0.3, 0]} scale={1.16}>
        <RoundedBox args={[W * 2 + 0.06, H * 2 + 0.06, 0.07]} radius={0.034} smoothness={4} position={[0, 0, -0.15]}>
          <Shell finish={p.finish} tone="#DADBE2" />
        </RoundedBox>
        <group ref={flap} position={[0, H, -0.17]} rotation={[-0.35, 0, 0]}>
          <mesh geometry={geo.flap}>
            <Shell finish={p.finish} />
          </mesh>
        </group>
        <group ref={page} position={[0, 0.3, -0.084]}>
          <RoundedBox args={[1.42, 0.98, 0.035]} radius={0.017} smoothness={4}>
            <meshPhysicalMaterial color="#FBFBFD" roughness={0.6} />
          </RoundedBox>
          {/* Masthead bar in the light colour, then lines of copy. */}
          <mesh position={[-0.2, 0.33, 0.02]}>
            <boxGeometry args={[0.76, 0.1, 0.012]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.85} />
          </mesh>
          {[0.18, 0.08, -0.02].map((y, i) => (
            <mesh key={y} position={[i === 2 ? -0.16 : 0, y, 0.02]}>
              <boxGeometry args={[i === 2 ? 0.84 : 1.16, 0.035, 0.008]} />
              <meshStandardMaterial color="#A6AAB4" roughness={0.8} />
            </mesh>
          ))}
        </group>
        <group>
          <mesh geometry={geo.left}>
            <Shell finish={p.finish} tone="#E9EAF0" />
          </mesh>
          <mesh geometry={geo.right}>
            <Shell finish={p.finish} tone="#E9EAF0" />
          </mesh>
          <mesh geometry={geo.bottom} position={[0, 0, 0.062]}>
            <Shell finish={p.finish} />
          </mesh>
        </group>
        <group ref={seal} position={[0, -0.04, 0.14]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.17, 0.19, 0.08, 48]} />
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={0.75} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <torusGeometry args={[0.105, 0.014, 12, 48]} />
            <meshStandardMaterial color="#ffffff" emissive={light} emissiveIntensity={0.4} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
