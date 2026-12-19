import { useRef, type ReactElement } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Deploy Terminal',
  description:
    "Punt's landing-page hero: a chunky retro CRT and keyboard. The prompt cursor blinks and a deploy bar fills on a loop; hover speeds the deploy up, and a click slams the deploy key, flashes the screen and pops an OK light.",
  tags: ['terminal', 'crt', 'deploy', 'developer', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  body: color('Body').default('#FF4FB0'),
  keys: color('Keyboard').default('#EAE2D3'),
  screen: color('Screen').default('#1F2A6B'),
  glow: color('Cursor + prompt').default('#FFE800'),
  bar: color('Deploy bar').default('#4FC3FF'),
  mood: select(['calm', 'busy'], 'Mood').default('busy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#0078BF', keys: '#F4EFE6', glow: '#FF48B0', bar: '#FFE800' },
  beige: { body: '#E6DCC6', keys: '#D6CBB2', screen: '#14261C', glow: '#7CFF8A', bar: '#7CFF8A', mood: 'calm' },
  metal: { material: 'metal', body: '#E4E7EE', keys: '#C3C8D2', glow: '#FF48B0' },
  glass: { material: 'glass', body: '#BFE6FF', keys: '#F4EFE6', glow: '#FF48B0' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.38} metalness={1} envMapIntensity={1.4} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={1.2} ior={1.4} iridescence={0.3} attenuationColor={c} attenuationDistance={2.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

/** One emissive "pixel" bar on the screen. */
function Glow({ pos, size, c, rot = 0, intensity = 1.6 }: { pos: [number, number, number]; size: [number, number, number]; c: string; rot?: number; intensity?: number }) {
  return (
    <mesh position={pos} rotation={[0, 0, rot]}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={c} emissive={c} emissiveIntensity={intensity} toneMapped={false} />
    </mesh>
  );
}

// Faux log lines above the prompt: widths of "words".
const LOGS = [
  [0.22, 0.34, 0.16],
  [0.3, 0.18, 0.26, 0.1],
];
const KEY_COLS = 10;
const KEY_ROWS = 3;

export default function DeployTerminal(p: P) {
  const cursor = useRef<THREE.Mesh>(null);
  const fill = useRef<THREE.Mesh>(null);
  const screenMat = useRef<THREE.MeshStandardMaterial>(null);
  const enterKey = useRef<THREE.Group>(null);
  const ok = useRef<THREE.Mesh>(null);
  const busy = p.mood === 'busy';
  const BAR_W = 1.0;

  useLoop((m) => {
    const press = Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 2.5) : 0;
    // Deploy bar fills, holds full a beat, restarts. Hover = a faster deploy (2× per loop instead of 1×).
    const cycles = (busy ? 2 : 1) * (m.hover > 0.5 ? 2 : 1);
    const u = cycle(m.t, cycles, 0.62);
    const filled = Math.min(1, u * 1.25);
    if (fill.current) {
      const w = Math.max(0.001, filled) * BAR_W;
      fill.current.scale.x = Math.max(0.001, filled);
      fill.current.position.x = -BAR_W / 2 + w / 2;
    }
    if (cursor.current) cursor.current.visible = wave(m.t, busy ? 4 : 2) > -0.2 || press > 0.2;
    if (screenMat.current) screenMat.current.emissiveIntensity = 0.25 + blink(m.t, 0.02, 0.03) * 0.5 * (busy ? 1 : 0.4) + press * 1.6 + m.hover * 0.15;
    if (enterKey.current) enterKey.current.position.y = -0.585 - Math.max(0, pressBounce(m.pressAge)) * 0.05 - (filled >= 1 ? 0.012 : 0);
    if (ok.current) {
      const s = 0.6 + (filled >= 1 ? 0.4 : 0) + press * 0.6;
      ok.current.scale.setScalar(s);
    }
  });

  return (
    <IconMotion seed={31}>
      <group rotation={[0.12, -0.42, 0]} position={[0.05, 0.05, 0]} scale={0.98}>
        {/* CRT: tapered back housing, then the chunky front body */}
        <RoundedBox args={[1.36, 1.12, 0.8]} radius={0.16} smoothness={5} position={[0, 0.12, -0.72]}>
          <Surface kind={p.material} c={p.body} />
        </RoundedBox>
        <RoundedBox args={[1.86, 1.52, 0.9]} radius={0.2} smoothness={6} position={[0, 0.12, 0]}>
          <Surface kind={p.material} c={p.body} />
        </RoundedBox>
        {/* feet */}
        {[-0.6, 0.6].map((x) => (
          <RoundedBox key={x} args={[0.36, 0.12, 0.7]} radius={0.04} smoothness={3} position={[x, -0.66, -0.1]}>
            <Surface kind={p.material === 'glass' ? 'clay' : p.material} c={p.keys} />
          </RoundedBox>
        ))}
        {/* screen glass (slightly recessed in the bezel) */}
        <RoundedBox args={[1.42, 1.06, 0.08]} radius={0.07} smoothness={4} position={[0, 0.2, 0.42]}>
          <meshStandardMaterial ref={screenMat} color={p.screen} emissive={p.screen} emissiveIntensity={0.25} roughness={0.15} metalness={0.1} />
        </RoundedBox>
        {/* log lines */}
        {LOGS.map((row, r) =>
          row.reduce<{ x: number; els: ReactElement[] }>(
            (acc, w, i) => {
              acc.els.push(<Glow key={`${r}-${i}`} pos={[acc.x + w / 2, 0.56 - r * 0.12, 0.47]} size={[w, 0.05, 0.01]} c={p.bar} intensity={0.7} />);
              acc.x += w + 0.05;
              return acc;
            },
            { x: -0.58, els: [] },
          ).els,
        )}
        {/* prompt chevron + block cursor */}
        <Glow pos={[-0.5, 0.33, 0.47]} size={[0.16, 0.05, 0.01]} c={p.glow} rot={-0.6} />
        <Glow pos={[-0.5, 0.23, 0.47]} size={[0.16, 0.05, 0.01]} c={p.glow} rot={0.6} />
        <mesh ref={cursor} position={[-0.3, 0.24, 0.475]}>
          <boxGeometry args={[0.13, 0.16, 0.015]} />
          <meshStandardMaterial color={p.glow} emissive={p.glow} emissiveIntensity={2} toneMapped={false} />
        </mesh>
        {/* deploy progress: dim track + bright fill */}
        <mesh position={[0, -0.08, 0.462]}>
          <boxGeometry args={[BAR_W + 0.04, 0.14, 0.006]} />
          <meshStandardMaterial color="#0A0F2C" roughness={0.6} />
        </mesh>
        <mesh ref={fill} position={[0, -0.08, 0.472]}>
          <boxGeometry args={[BAR_W, 0.1, 0.012]} />
          <meshStandardMaterial color={p.bar} emissive={p.bar} emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
        {/* percent ticks under the bar */}
        {[0, 0.25, 0.5, 0.75, 1].map((k) => (
          <Glow key={k} pos={[-BAR_W / 2 + k * BAR_W, -0.2, 0.47]} size={[0.02, 0.04, 0.008]} c={p.bar} intensity={0.5} />
        ))}
        {/* status LED on the bezel: grows when a deploy lands */}
        <mesh ref={ok} position={[0.72, -0.5, 0.46]}>
          <sphereGeometry args={[0.075, 24, 24]} />
          <meshStandardMaterial color={p.glow} emissive={p.glow} emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
        {/* badge plate */}
        <RoundedBox args={[0.34, 0.07, 0.03]} radius={0.02} smoothness={3} position={[-0.6, -0.5, 0.45]}>
          <Surface kind={p.material === 'glass' ? 'clay' : p.material} c={p.keys} />
        </RoundedBox>

        {/* keyboard in front */}
        <group position={[0, 0, 1.0]} rotation={[0.08, 0, 0]}>
          <RoundedBox args={[1.9, 0.14, 0.62]} radius={0.06} smoothness={4} position={[0, -0.66, 0]}>
            <Surface kind={p.material === 'glass' ? 'clay' : p.material} c={p.keys} />
          </RoundedBox>
          {Array.from({ length: KEY_ROWS * KEY_COLS }, (_, i) => {
            const c = i % KEY_COLS;
            const r = Math.floor(i / KEY_COLS);
            if (r === KEY_ROWS - 1 && c >= KEY_COLS - 2) return null; // room for the deploy key
            return (
              <RoundedBox key={i} args={[0.13, 0.07, 0.13]} radius={0.025} smoothness={2} position={[-0.79 + c * 0.155, -0.57, -0.17 + r * 0.17]}>
                <Surface kind={p.material === 'glass' ? 'clay' : p.material} c={p.body} />
              </RoundedBox>
            );
          })}
          {/* the deploy key */}
          <group ref={enterKey} position={[0.705, -0.585, 0.17]}>
            <RoundedBox args={[0.28, 0.09, 0.13]} radius={0.03} smoothness={3} position={[0, 0.02, 0]}>
              <meshPhysicalMaterial color={p.glow} emissive={p.glow} emissiveIntensity={0.35} roughness={0.3} clearcoat={1} />
            </RoundedBox>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
