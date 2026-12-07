import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Retrieval Lens',
  description:
    "Magpie's landing-page hero: a chunky magnifier with an image (red sphere), text (blue cube) and query (yellow cone) orbiting inside the lens, all in one space. They orbit and the glass glints; hover makes them glow, a click pops them.",
  tags: ['search', 'magnifier', 'multimodal', 'retrieval', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('glossy'),
  frame: color('Lens frame').default('#F2EBDD'),
  handle: color('Handle').default('#D9381E'),
  image: color('Image (sphere)').default('#D9381E'),
  text: color('Text (cube)').default('#1D4E9E'),
  query: color('Query (cone)').default('#F2B90F'),
  glass: color('Glass tint').default('#D6E4F0'),
  mood: select(['calm', 'busy'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', frame: '#1D4E9E', handle: '#F2B90F', query: '#F2EBDD' },
  chrome: { material: 'metal', frame: '#D9DCE1', handle: '#C9A45C' },
  glass: { material: 'glass', frame: '#CFE3F5', handle: '#1D4E9E' },
  riso: { frame: '#1F2A6B', handle: '#FF48B0', image: '#FF48B0', text: '#0078BF', query: '#FFE800', glass: '#F4EFE6' },
  busy: { mood: 'busy', frame: '#1A1A1A', handle: '#D9381E' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={0.8} ior={1.4} iridescence={0.3} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
  }
}

/** A saturated shape material: glossy so it pops, emissive only for the hover glow. */
const Token = ({ c }: { c: string }) => <meshPhysicalMaterial color={c} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} emissive={c} emissiveIntensity={0} />;

const RING_R = 0.68;
const LENS = [-0.18, 0.22, 0] as const;

export default function RetrievalLens(p: P) {
  const shapes = useRef<(THREE.Group | null)[]>([]);
  const orbit = useRef<THREE.Group>(null);
  const glint = useRef<THREE.Mesh>(null);
  const busy = p.mood === 'busy';

  // Rest pose (t = 0): a balanced triangle of shapes inside the lens.
  // Idle: the trio orbits once (calm) or twice (busy) per loop and each shape spins;
  // a glint sweeps the glass. Hover: shapes swell and glow. Click: pop + extra spin.
  useLoop((m) => {
    const pop = pressBounce(m.pressAge);
    if (orbit.current) orbit.current.rotation.z = -cycle(m.t, busy ? 2 : 1) * Math.PI * 2;
    shapes.current.forEach((g, i) => {
      if (!g) return;
      // All spins start at 0 so the rest pose shows each silhouette upright (cone tip up).
      g.rotation.x = wave(m.t, 1, 0) * 0.35;
      g.rotation.y = cycle(m.t, i === 1 ? 1 : 2) * Math.PI * 2 + pop * 2;
      g.position.z = 0.06 + wave(m.t, 2, i / 3) * 0.06;
      const s = 1 + m.hover * 0.14 + Math.abs(pop) * 0.4;
      g.scale.setScalar(s);
      const mesh = g.children[0] as THREE.Mesh | undefined;
      const mat = mesh?.material as THREE.MeshPhysicalMaterial | undefined;
      if (mat) mat.emissiveIntensity = m.hover * 0.35 + Math.abs(pop) * 0.6;
    });
    if (glint.current) {
      // One sweep across the glass per loop (u 0.2 → 0.45), resting at the left.
      const k = Math.min(1, Math.max(0, (cycle(m.t) - 0.2) / 0.25));
      glint.current.position.x = -0.32 + Math.sin(k * Math.PI * 0.5) * 0.64 * (k < 1 ? 1 : 0);
      (glint.current.material as THREE.MeshBasicMaterial).opacity = 0.22 + Math.sin(k * Math.PI) * 0.5 + blink(m.t, 0.8, 0.03) * 0.3 + m.hover * 0.1;
    }
  });

  const shapePos = (i: number): [number, number, number] => {
    const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
    return [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.06];
  };

  return (
    <IconMotion seed={41} sway={0.1}>
      <group rotation={[0.08, -0.32, 0.12]} position={[0.1, 0.0, 0]} scale={1.12}>
        {/* handle: a rounded bar with a yellow collar, angled down-right */}
        <group position={LENS} rotation={[0, 0, -Math.PI / 4]}>
          <mesh position={[0, -RING_R - 0.2, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.26, 40]} />
            <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.query} />
          </mesh>
          <RoundedBox args={[0.34, 0.92, 0.34]} radius={0.16} smoothness={6} position={[0, -RING_R - 0.78, 0]}>
            <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.handle} />
          </RoundedBox>
        </group>

        <group position={LENS}>
          {/* frame */}
          <mesh>
            <torusGeometry args={[RING_R, 0.13, 40, 96]} />
            <Surface kind={p.material} c={p.frame} />
          </mesh>
          {/* glass disc */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[RING_R - 0.02, RING_R - 0.02, 0.05, 64]} />
            {/* bright, slightly frosted glass so the trio pops instead of sinking into a dark disc */}
            <meshPhysicalMaterial color={p.glass} roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} transparent opacity={p.material === 'glass' ? 0.45 : 0.7} emissive={p.glass} emissiveIntensity={0.32} />
          </mesh>
          {/* glint: a soft diagonal streak on the front of the glass */}
          <mesh ref={glint} position={[-0.35, 0.2, 0.06]} rotation={[0, 0, -0.75]}>
            <planeGeometry args={[0.09, 0.7]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.25} depthWrite={false} />
          </mesh>

          {/* the trio: image, text and query in one space */}
          <group ref={orbit}>
            <group ref={(el) => void (shapes.current[0] = el)} position={shapePos(0)}>
              <mesh>
                <sphereGeometry args={[0.17, 48, 48]} />
                <Token c={p.image} />
              </mesh>
            </group>
            <group ref={(el) => void (shapes.current[1] = el)} position={shapePos(1)}>
              <RoundedBox args={[0.27, 0.27, 0.27]} radius={0.05} smoothness={4}>
                <Token c={p.text} />
              </RoundedBox>
            </group>
            <group ref={(el) => void (shapes.current[2] = el)} position={shapePos(2)}>
              <mesh>
                <coneGeometry args={[0.18, 0.32, 48]} />
                <Token c={p.query} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
