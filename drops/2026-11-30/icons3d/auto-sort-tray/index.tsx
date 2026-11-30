import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Auto-Sort Tray',
  description:
    "Kempt's hero object: a Memphis three-tier letter tray on ink posts with a ball and cone on top. A letter floats down and files itself into a tier while the unread LED blinks; hover fans the tiers apart, click bounces and flashes the counter.",
  tags: ['mail', 'inbox', 'tray', 'sort', 'memphis', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'plastic', 'metal', 'glass']).default('clay'),
  tierTop: color('Top tier').default('#FF6F91'),
  tierMid: color('Middle tier').default('#00B3A4'),
  tierLow: color('Bottom tier').default('#FFC93C'),
  frame: color('Posts').default('#1A1A2E'),
  letter: color('Letters').default('#FFF6E9'),
  led: color('Counter light').default('#FF6F91'),
  mood: select(['calm', 'busy'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy' },
  plastic: { material: 'plastic', tierTop: '#FF48B0', tierMid: '#0078BF', tierLow: '#FFE800', frame: '#1F2A6B', led: '#FFE800' },
  metal: { material: 'metal', tierTop: '#F4C9C9', tierMid: '#D8E4E2', tierLow: '#F0D78C', frame: '#3A3A44', led: '#00B3A4' },
  glass: { material: 'glass', tierTop: '#FFB3C6', tierMid: '#9BE7DF', tierLow: '#FFE19A' },
  busy: { mood: 'busy', tierTop: '#D9381E', tierMid: '#1D4E9E', tierLow: '#F2B90F', frame: '#111111', led: '#F2B90F' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'plastic':
      return <meshPhysicalMaterial color={c} roughness={0.42} clearcoat={0.4} clearcoatRoughness={0.3} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={0.6} ior={1.4} attenuationColor={c} attenuationDistance={1.2} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

// Tier layout: Memphis stagger — each shelf slides a little off the one below.
const TIERS = [
  { y: -0.78, x: -0.06, key: 'tierLow' as const },
  { y: -0.16, x: 0.1, key: 'tierMid' as const },
  { y: 0.46, x: -0.08, key: 'tierTop' as const },
];
const W = 1.72;
const D = 1.08;
const POSTS: [number, number][] = [
  [-0.78, -0.42],
  [0.78, -0.42],
  [-0.78, 0.42],
  [0.78, 0.42],
];

/** One tray: a slab with a low back wall and a letter resting in it. */
function Tray({ c, p, letterOut }: { c: string; p: P; letterOut: number }) {
  return (
    <group>
      <RoundedBox args={[W, 0.1, D]} radius={0.045} smoothness={4}>
        <Surface kind={p.material} c={c} />
      </RoundedBox>
      <RoundedBox args={[W, 0.26, 0.1]} radius={0.045} smoothness={4} position={[0, 0.13, -D / 2 + 0.05]}>
        <Surface kind={p.material} c={c} />
      </RoundedBox>
      <RoundedBox args={[0.1, 0.18, D]} radius={0.04} smoothness={4} position={[-W / 2 + 0.05, 0.09, 0]}>
        <Surface kind={p.material} c={c} />
      </RoundedBox>
      {/* a filed letter, poking out the front */}
      {[0, 1].map((k) => (
        <RoundedBox key={k} args={[0.86, 0.03, 0.56]} radius={0.014} smoothness={3} position={[0.1 - k * 0.22, 0.07 + k * 0.035, letterOut - k * 0.06]} rotation={[0, 0.1 - k * 0.22, 0]}>
          <meshPhysicalMaterial color={k ? p.letter : '#FFFDF8'} roughness={0.55} sheen={0.3} sheenColor="#ffffff" />
        </RoundedBox>
      ))}
    </group>
  );
}

export default function AutoSortTray(p: P) {
  const tiers = useRef<(THREE.Group | null)[]>([]);
  const letter = useRef<THREE.Group>(null);
  const ledMat = useRef<THREE.MeshStandardMaterial>(null);
  const ball = useRef<THREE.Mesh>(null);
  const busy = p.mood === 'busy';

  // Idle life: a letter floats down and files into the top tier, the LED blinks,
  // the ball finial bobs. Hover fans the tiers; a click bounces and flashes.
  useLoop((m) => {
    const fan = m.hover * 0.14;
    tiers.current.forEach((g, i) => {
      if (!g) return;
      g.position.y = TIERS[i].y + (i - 1) * fan;
      g.rotation.z = i === 2 ? wave(m.t, 2, 0.1) * 0.025 : 0;
    });
    if (letter.current) {
      const u = cycle(m.t, busy ? 2 : 1);
      // 0–0.45 glide down + in, 0.45–0.6 slip into the tray, 0.6–1 reappear above.
      const down = Math.min(1, u / 0.45);
      const e = down * down * (3 - 2 * down);
      const inTray = u > 0.45 && u < 0.6;
      const grow = u >= 0.6 ? (u - 0.6) / 0.4 : 0;
      const s = u < 0.45 ? 1 : inTray ? 1 - (u - 0.45) / 0.15 : grow * grow * (3 - 2 * grow);
      const y = u < 0.6 ? 1.24 - e * 0.54 : 1.24 + (1 - grow) * 0.2;
      letter.current.position.set(0.32 * (1 - e), y, 0.62 - e * 0.5);
      letter.current.rotation.set(0.62 * (1 - e) + 0.08, 0, -0.22 * (1 - e));
      letter.current.scale.setScalar(Math.max(0.001, s));
    }
    if (ledMat.current) {
      const ping = Math.max(blink(m.t, 0.52, 0.05), busy ? blink(m.t, 0.02, 0.05) : 0);
      ledMat.current.emissiveIntensity = 0.9 + ping * 2.2 + m.hover * 0.6 + Math.abs(pressBounce(m.pressAge)) * 4;
    }
    if (ball.current) ball.current.position.y = 1.07 + Math.max(0, wave(m.t, busy ? 2 : 1, 0.25)) * 0.05;
  });

  return (
    <IconMotion seed={41}>
      <group position={[0, -0.12, 0]} rotation={[0.1, -0.5, 0]} scale={0.95}>
        {TIERS.map((t, i) => (
          <group key={t.key} ref={(el) => void (tiers.current[i] = el)} position={[t.x, t.y, 0]}>
            <Tray c={p[t.key]} p={p} letterOut={0.32 + i * 0.03} />
          </group>
        ))}

        {/* ink posts through the stack, Carlton-style, with flat caps */}
        {POSTS.map(([x, z], i) => (
          <mesh key={i} position={[x, 0.1, z]}>
            <cylinderGeometry args={[0.05, 0.05, 2.0, 24]} />
            <meshPhysicalMaterial color={p.frame} roughness={0.4} clearcoat={0.6} metalness={p.material === 'metal' ? 0.6 : 0} />
          </mesh>
        ))}
        {/* feet */}
        {POSTS.map(([x, z], i) => (
          <mesh key={`f${i}`} position={[x, -0.92, z]}>
            <sphereGeometry args={[0.085, 24, 24]} />
            <meshPhysicalMaterial color={p.frame} roughness={0.4} clearcoat={0.6} />
          </mesh>
        ))}

        {/* Memphis finials: a ball and a cone on the back posts */}
        <mesh ref={ball} position={[-0.78, 1.07, -0.42]}>
          <sphereGeometry args={[0.16, 40, 40]} />
          <Surface kind={p.material} c={p.tierLow} />
        </mesh>
        <mesh position={[0.78, 1.2, -0.42]}>
          <coneGeometry args={[0.15, 0.36, 40]} />
          <Surface kind={p.material} c={p.tierMid} />
        </mesh>

        {/* unread counter on the bottom tier's front */}
        <group position={[0.42, -0.78, D / 2 + 0.02]}>
          <RoundedBox args={[0.5, 0.2, 0.06]} radius={0.03} smoothness={3}>
            <meshPhysicalMaterial color={p.frame} roughness={0.35} clearcoat={0.8} />
          </RoundedBox>
          <mesh position={[-0.13, 0, 0.035]}>
            <circleGeometry args={[0.045, 24]} />
            <meshStandardMaterial ref={ledMat} color={p.led} emissive={p.led} emissiveIntensity={1} />
          </mesh>
          {[0, 1].map((k) => (
            <mesh key={k} position={[0.06 + k * 0.1, 0, 0.035]}>
              <planeGeometry args={[0.06, 0.1]} />
              <meshStandardMaterial color={p.letter} emissive={p.letter} emissiveIntensity={0.35} />
            </mesh>
          ))}
        </group>

        {/* the incoming letter: an envelope with a coloured flap */}
        <group ref={letter} position={[0.32, 1.24, 0.62]}>
          <RoundedBox args={[1.0, 0.04, 0.66]} radius={0.016} smoothness={3}>
            <meshPhysicalMaterial color={p.letter} roughness={0.5} sheen={0.3} sheenColor="#ffffff" />
          </RoundedBox>
          <mesh position={[0, 0.024, -0.1]} rotation={[-Math.PI / 2, 0, Math.PI]}>
            <circleGeometry args={[0.36, 3, Math.PI / 2]} />
            <meshPhysicalMaterial color={p.tierTop} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.026, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.06, 24]} />
            <meshStandardMaterial color={p.tierLow} emissive={p.tierLow} emissiveIntensity={0.3} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
