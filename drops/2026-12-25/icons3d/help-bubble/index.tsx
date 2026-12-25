import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, cycle, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Help Bubble',
  description: 'A laminate chat bubble on a totem base. Its typing dots are a ball, a block and a cone that hop in turn; hover to hurry them, click to squash it.',
  tags: ['support', 'chat', 'bubble', 'typing', 'memphis', '3d', 'help desk'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('clay'),
  bubble: color('Bubble').default('#FF6F91'),
  rim: color('Rim & stripes').default('#1A1A2E'),
  ball: color('Ball').default('#FFF6E9'),
  block: color('Block & foot').default('#00B3A4'),
  cone: color('Cone & slab').default('#FFC93C'),
  squiggles: toggle('Squiggle laminate').default(true),
  base: toggle('Totem base').default(true),
  mood: select(['calm', 'chatty'], 'Mood').default('chatty'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', bubble: '#00B3A4', ball: '#FFF6E9', block: '#FF6F91', cone: '#FFC93C' },
  metal: { material: 'metal', bubble: '#E3B7BE', rim: '#3A3A4E', ball: '#F2EDE4', block: '#8FC7C2', cone: '#D9B45A', squiggles: false },
  glass: { material: 'glass', bubble: '#FF8FAA', rim: '#FFE3D3', ball: '#1A1A2E', squiggles: false },
  'mid-century': { bubble: '#D96C3D', rim: '#2E2A24', ball: '#F4E9D8', block: '#2C7873', cone: '#E9B44C' },
  'bubble-only': { base: false, mood: 'calm', bubble: '#FFC93C', cone: '#FF6F91' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
  if (kind === 'metal') return <meshStandardMaterial color={c} roughness={0.32} metalness={1} envMapIntensity={1.1} />;
  if (kind === 'glass') return <meshPhysicalMaterial color={c} roughness={0.12} transmission={0.6} thickness={0.5} ior={1.3} attenuationColor={c} attenuationDistance={3} clearcoat={1} />;
  // Clay: a touch of self-colour keeps the laminate saturated under the bright key light.
  return <meshPhysicalMaterial color={c} roughness={0.58} sheen={0.08} sheenColor={c} emissive={c} emissiveIntensity={0.05} envMapIntensity={0.55} />;
}

const W = 1.12, H = 0.72, R = 0.4;
/** Rounded bubble with a sharp tail at the lower left, grown by `g`. */
function bubbleShape(g = 0) {
  const w = W + g, h = H + g, r = R + g;
  const s = new THREE.Shape();
  s.moveTo(-w + r, h);
  s.lineTo(w - r, h);
  s.absarc(w - r, h - r, r, Math.PI / 2, 0, true);
  s.lineTo(w, -h + r);
  s.absarc(w - r, -h + r, r, 0, -Math.PI / 2, true);
  s.lineTo(-0.28 + g * 0.6, -h);
  s.lineTo(-0.82 - g * 0.6, -h - 0.42 - g * 0.7);
  s.lineTo(-0.72 - g, -h);
  s.absarc(-w + r, -h + r, r, -Math.PI / 2, -Math.PI, true);
  s.lineTo(-w, h - r);
  s.absarc(-w + r, h - r, r, Math.PI, Math.PI / 2, true);
  return s;
}
const slab = (s: THREE.Shape, depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 24 });
  g.translate(0, 0, -depth / 2);
  return g;
};

/** Laminate squiggles: [x, y, rotation], placed clear of the three dots. */
const MARKS: [number, number, number][] = [
  [-0.78, 0.46, 0.3], [-0.3, 0.52, -0.5], [0.2, 0.47, 0.6], [0.7, 0.5, -0.25],
  [-0.66, -0.5, -0.4], [0.05, -0.53, 0.35], [0.5, -0.48, -0.6], [0.88, -0.36, 0.9],
];

export default function HelpBubble(p: P) {
  const body = useMemo(() => slab(bubbleShape(), 0.4, 0.06), []);
  const rim = useMemo(() => slab(bubbleShape(0.07), 0.16, 0.03), []);
  const mark = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.12, -0.03], [-0.06, 0.05], [0, -0.03], [0.06, 0.05], [0.12, -0.02]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 32, 0.029, 10),
    [],
  );
  const dots = useRef<(THREE.Group | null)[]>([]);
  const bubble = useRef<THREE.Group>(null);
  const foot = useRef<THREE.Mesh>(null);

  // The dots hop one after another, twice per loop, landing with a squash.
  // At t = 0 all three are at rest. The bubble nods; the ball foot rolls.
  useLoop((m) => {
    const lift = (p.mood === 'chatty' ? 0.26 : 0.12) * (1 + m.hover * 0.5);
    dots.current.forEach((d, i) => {
      if (!d) return;
      const u = (cycle(m.t, 2) - 0.08 - i * 0.2) / 0.32;
      const air = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
      const land = u >= 1 && u < 1.5 ? Math.sin((u - 1) * 2 * Math.PI) * 0.16 : 0;
      d.position.y = air * lift + Math.abs(pressBounce(m.pressAge)) * 0.3 - land * 0.16;
      d.scale.set(1 + land - air * 0.05, 1 - land + air * 0.08, 1 + land);
      if (i === 1) d.rotation.z = (u > 0 && u < 1 ? -u * u * (3 - 2 * u) : 0) * (Math.PI / 2);
    });
    if (bubble.current) bubble.current.rotation.z = Math.sin(m.t * Math.PI) * 0.025 * (1 + m.hover) + pressBounce(m.pressAge) * 0.1;
    if (foot.current) foot.current.rotation.z = -Math.sin(m.t * Math.PI) * 0.35;
  });

  const front = 0.27;
  const solid = p.material === 'glass' ? 'glossy' : p.material;
  return (
    <IconMotion seed={25} float={0.04} sway={0.1}>
      <group position={[0, p.base ? 0.44 : 0.16, 0]} scale={p.base ? 1 : 1.15}>
        <group ref={bubble}>
          <mesh geometry={body} castShadow>
            <Surface kind={p.material} c={p.bubble} />
          </mesh>
          <mesh geometry={rim}>
            <Surface kind={solid} c={p.rim} />
          </mesh>
          {p.squiggles &&
            MARKS.map(([x, y, a], i) => (
              <mesh key={i} geometry={mark} position={[x, y, front - 0.008]} rotation={[0, 0, a]}>
                <Surface kind={solid} c={p.rim} />
              </mesh>
            ))}
          {/* Typing dots */}
          <group position={[0, -0.14, front + 0.14]}>
            <group position={[-0.56, 0, 0]}>
              <group ref={(el) => void (dots.current[0] = el)}>
                <mesh position={[0, 0.13, 0]} castShadow>
                  <sphereGeometry args={[0.2, 48, 48]} />
                  <Surface kind={solid} c={p.ball} />
                </mesh>
              </group>
            </group>
            <group position={[0, 0.13, 0]}>
              <group ref={(el) => void (dots.current[1] = el)}>
                <RoundedBox args={[0.35, 0.35, 0.35]} radius={0.045} smoothness={5} castShadow>
                  <Surface kind={solid} c={p.block} />
                </RoundedBox>
              </group>
            </group>
            <group position={[0.56, 0, 0]}>
              <group ref={(el) => void (dots.current[2] = el)}>
                <mesh position={[0, 0.15, 0]} castShadow>
                  <coneGeometry args={[0.22, 0.42, 48]} />
                  <Surface kind={solid} c={p.cone} />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* Totem: striped drum, slab, ball foot and wedge foot */}
        {p.base && (
          <group position={[0.24, -0.79, 0]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[0, -0.07 - i * 0.1, 0]}>
                <cylinderGeometry args={[0.3, 0.3, 0.1, 48]} />
                <Surface kind={solid} c={i % 2 ? p.ball : p.rim} />
              </mesh>
            ))}
            <RoundedBox args={[1.9, 0.14, 0.86]} radius={0.05} smoothness={5} position={[-0.2, -0.5, 0]} castShadow>
              <Surface kind={solid} c={p.cone} />
            </RoundedBox>
            <mesh ref={foot} position={[-0.8, -0.79, 0]} castShadow>
              <sphereGeometry args={[0.22, 48, 48]} />
              <Surface kind={solid} c={p.bubble} />
            </mesh>
            <mesh position={[0.4, -0.79, 0]} castShadow>
              <cylinderGeometry args={[0.34, 0.2, 0.44, 48]} />
              <Surface kind={solid} c={p.block} />
            </mesh>
          </group>
        )}
      </group>
    </IconMotion>
  );
}
