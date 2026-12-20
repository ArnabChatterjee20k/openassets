import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Tola Terminal',
  description:
    'Hero card terminal for Tola: a chunky candy-pink payment terminal with a glowing "paid" screen and a receipt that prints and retracts. Contactless arcs pulse on hover; a click pops out a coin.',
  tags: ['payments', 'pos', 'terminal', 'fintech', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('clay'),
  bodyColor: color('Body').default('#FF7EB6'),
  screenColor: color('Screen').default('#3A1F4A'),
  glowColor: color('Paid glow').default('#4FD1C5'),
  keyColor: color('Keys').default('#FDF3F8'),
  waveColor: color('Contactless').default('#8A7BFF'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', bodyColor: '#8A7BFF', waveColor: '#FF7EB6' },
  metal: { material: 'metal', bodyColor: '#F2C6DA', keyColor: '#FDF3F8', glowColor: '#FF7EB6', waveColor: '#8A7BFF' },
  glass: { material: 'glass', bodyColor: '#FFC4DE' },
  plum: { bodyColor: '#3A1F4A', screenColor: '#1B0E24', keyColor: '#FF7EB6', glowColor: '#FFE45C', waveColor: '#4FD1C5' },
  calm: { mood: 'calm', bodyColor: '#4FD1C5', glowColor: '#FF7EB6', waveColor: '#3A1F4A' },
};

type P = z.infer<typeof schema>;

function Shell({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.4} metalness={0.9} envMapIntensity={1.2} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={0.92} thickness={1.2} ior={1.4} iridescence={0.3} attenuationColor={c} attenuationDistance={1.6} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

const KEY_ROWS = [-0.12, -0.33, -0.54];
const KEY_COLS = [-0.33, 0, 0.33];

export default function TolaTerminal(p: P) {
  const lively = p.mood === 'lively';
  const receipt = useRef<THREE.Group>(null);
  const tick = useRef<THREE.MeshStandardMaterial>(null);
  const screenGlow = useRef<THREE.MeshStandardMaterial>(null);
  const arcs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const coin = useRef<THREE.Group>(null);
  const okKey = useRef<THREE.Group>(null);

  // Idle: the receipt prints out and pulls back, the "paid" tick blinks, contactless
  // arcs ripple outward. Hover brightens the arcs; a click flashes the screen and
  // pops a coin out of the top.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const pop = Number.isFinite(m.pressAge) ? Math.max(0, Math.sin(Math.min(1, m.pressAge / 0.9) * Math.PI)) : 0;
    if (receipt.current) receipt.current.position.y = 0.97 + 0.16 + wave(m.t, lively ? 2 : 1, -0.25) * 0.14;
    if (tick.current) tick.current.emissiveIntensity = 0.9 + blink(m.t, 0.5, 0.06) * 1.6 + Math.abs(press) * 2.5;
    if (screenGlow.current) screenGlow.current.emissiveIntensity = 0.03 + Math.abs(press) * 0.9 + m.hover * 0.08;
    arcs.current.forEach((a, i) => {
      if (!a) return;
      const u = cycle(m.t, lively ? 2 : 1, -i * 0.18);
      const ripple = Math.max(0, Math.sin(u * Math.PI));
      a.emissiveIntensity = 0.25 + ripple * (0.9 + m.hover * 1.6);
      a.opacity = 0.55 + ripple * 0.45;
    });
    if (coin.current) {
      coin.current.position.y = 1.2 + pop * 0.55;
      coin.current.rotation.y = pop * Math.PI * 2;
      coin.current.scale.setScalar(Math.max(0.001, pop));
    }
    if (okKey.current) okKey.current.position.z = 0.24 - Math.max(0, press) * 0.05;
  });

  return (
    <IconMotion seed={41}>
      <group rotation={[-0.12, -0.42, 0.06]} position={[0, -0.12, 0]} scale={0.86}>
        {/* Body: a chunky rounded slab with a lighter bezel lip */}
        <RoundedBox args={[1.3, 2.0, 0.44]} radius={0.2} smoothness={6} castShadow>
          <Shell kind={p.material} c={p.bodyColor} />
        </RoundedBox>

        {/* Screen: dark inset with an amount bar and a glowing "paid" tick */}
        <RoundedBox args={[1.02, 0.7, 0.06]} radius={0.05} smoothness={4} position={[0, 0.48, 0.21]}>
          <meshStandardMaterial ref={screenGlow} color={p.screenColor} emissive={p.glowColor} emissiveIntensity={0.03} roughness={0.2} metalness={0.1} />
        </RoundedBox>
        <group position={[-0.17, 0.48, 0.25]}>
          {/* tick: short arm down to the vertex, long arm up to the right */}
          <mesh position={[-0.06, -0.02, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.16, 0.06, 0.02]} />
            <meshStandardMaterial ref={tick} color={p.glowColor} emissive={p.glowColor} emissiveIntensity={1} />
          </mesh>
          <mesh position={[0.075, 0.035, 0]} rotation={[0, 0, 0.84]}>
            <boxGeometry args={[0.3, 0.06, 0.02]} />
            <meshStandardMaterial color={p.glowColor} emissive={p.glowColor} emissiveIntensity={1.2} />
          </mesh>
        </group>
        {[0.06, -0.06].map((y, i) => (
          <mesh key={y} position={[0.25 - i * 0.04, 0.48 + y, 0.245]}>
            <boxGeometry args={[0.3 - i * 0.08, 0.05, 0.01]} />
            <meshStandardMaterial color={p.keyColor} emissive={p.keyColor} emissiveIntensity={0.35} />
          </mesh>
        ))}

        {/* Keypad: soft pillow keys, a lilac cancel and a mint OK on the bottom row */}
        {KEY_ROWS.map((y) =>
          KEY_COLS.map((x) => (
            <RoundedBox key={`${x}${y}`} args={[0.26, 0.15, 0.08]} radius={0.04} smoothness={4} position={[x, y, 0.22]}>
              <meshPhysicalMaterial color={p.keyColor} roughness={0.45} clearcoat={0.4} />
            </RoundedBox>
          )),
        )}
        <RoundedBox args={[0.42, 0.17, 0.08]} radius={0.05} smoothness={4} position={[-0.25, -0.77, 0.22]}>
          <meshPhysicalMaterial color={p.waveColor} roughness={0.4} clearcoat={0.5} />
        </RoundedBox>
        <group ref={okKey} position={[0.25, -0.77, 0.24]}>
          <RoundedBox args={[0.42, 0.17, 0.08]} radius={0.05} smoothness={4}>
            <meshPhysicalMaterial color={p.glowColor} roughness={0.35} clearcoat={0.6} emissive={p.glowColor} emissiveIntensity={0.15} />
          </RoundedBox>
        </group>

        {/* Paper slot + receipt printing out of the top */}
        <RoundedBox args={[0.95, 0.06, 0.12]} radius={0.025} smoothness={3} position={[0, 1.0, 0]}>
          <meshStandardMaterial color={p.screenColor} roughness={0.6} />
        </RoundedBox>
        <group ref={receipt} position={[0, 1.13, 0]}>
          <mesh>
            <boxGeometry args={[0.8, 0.5, 0.014]} />
            <meshPhysicalMaterial color="#FFF8FB" roughness={0.85} sheen={0.3} />
          </mesh>
          {[0.14, 0.04, -0.06].map((y, i) => (
            <mesh key={y} position={[-0.08 + i * 0.03, y, 0.009]}>
              <planeGeometry args={[0.46 - i * 0.08, 0.035]} />
              <meshStandardMaterial color={p.waveColor} />
            </mesh>
          ))}
          <mesh position={[0.24, 0.14, 0.009]}>
            <planeGeometry args={[0.12, 0.035]} />
            <meshStandardMaterial color={p.bodyColor} />
          </mesh>
        </group>

        {/* Contactless arcs floating off the top-right shoulder */}
        <group position={[0.62, 0.78, 0.05]} rotation={[0, 0, -Math.PI / 4]}>
          {[0.2, 0.33, 0.46].map((r, i) => (
            <mesh key={r} position={[0, 0, 0]}>
              <torusGeometry args={[r, 0.035, 14, 40, Math.PI / 2]} />
              <meshStandardMaterial ref={(el) => void (arcs.current[i] = el)} color={p.waveColor} emissive={p.waveColor} emissiveIntensity={0.4} transparent roughness={0.3} />
            </mesh>
          ))}
        </group>

        {/* Coin that pops out on click (hidden at rest) */}
        <group ref={coin} position={[-0.5, 1.2, 0.1]} scale={0.001}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.06, 40]} />
            <meshPhysicalMaterial color={p.glowColor} roughness={0.25} clearcoat={1} emissive={p.glowColor} emissiveIntensity={0.25} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
