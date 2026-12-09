import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Notch Prompter',
  description:
    'Hero object for Eyeline: an open laptop whose notch has dropped into a small black teleprompter, script lines rolling up under a red tally light. Hover speeds the script; a click pops the panel open.',
  tags: ['teleprompter', 'laptop', 'notch', '3d', 'hero', 'eyeline'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  body: color('Laptop body').default('#E6E6E1'),
  screen: color('Screen').default('#F5F5F0'),
  notch: color('Notch panel').default('#0A0A0A'),
  tally: color('Tally light / eyeline').default('#E3000F'),
  script: color('Current line').default('#F5F5F0'),
  mood: select(['calm', 'live'], 'Mood').default('live'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#F5F5F0', screen: '#E6E6E1' },
  'space-black': { material: 'metal', body: '#3A3A3C', screen: '#1C1C1E', notch: '#050505', tally: '#FF3B30' },
  glass: { material: 'glass', body: '#DDE6EA', screen: '#E9EEF1', tally: '#2F6F8F' },
  brutal: { body: '#FFE45C', screen: '#FFFDF2', notch: '#000000', tally: '#FF5C8A', script: '#FFFDF2' },
  calm: { mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Shell({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.32} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={0.6} ior={1.4} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

// Notch panel geometry (lid-local units). The panel hangs from the top edge.
const LID_W = 2.7;
const LID_H = 1.78;
const PANEL_W = 1.24;
const PANEL_H = 0.62;
const LINES = 5;
const LINE_GAP = 0.13;

export default function NotchPrompter(p: P) {
  const live = p.mood === 'live';
  const panel = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.Mesh>(null);
  const lines = useRef<(THREE.Mesh | null)[]>([]);
  const lid = useRef<THREE.Group>(null);

  // Idle: script lines roll upward through the panel, the tally light breathes
  // and blinks; hover doubles the scroll speed; a click pops the panel wider.
  useLoop((m) => {
    const speed = (live ? 2 : 1) * (1 + Math.round(m.hover));
    const roll = cycle(m.t, speed) * LINE_GAP; // one line height per cycle
    lines.current.forEach((l, i) => {
      if (!l) return;
      const y = 0.17 - i * LINE_GAP + roll;
      l.position.y = y;
      const mat = l.material as THREE.MeshStandardMaterial;
      // Fade lines near the panel's top and bottom edges.
      const edge = Math.min(1, Math.max(0, (0.27 - Math.abs(y + 0.03)) / 0.08));
      mat.opacity = edge * (Math.abs(y + 0.03) < LINE_GAP / 2 ? 1 : 0.55);
      mat.color.set(Math.abs(y + 0.03) < LINE_GAP / 2 ? p.script : '#77777A');
    });
    const b = blink(m.t, 0.5, 0.06);
    const pulse = 0.5 + 0.5 * wave(m.t, live ? 2 : 1);
    if (led.current) led.current.emissiveIntensity = 1.4 + pulse * 1.2 - b * 1.2 + m.hover * 0.8;
    if (halo.current) halo.current.scale.setScalar(1 + pulse * 0.35 + m.hover * 0.4);
    const pop = pressBounce(m.pressAge);
    if (panel.current) panel.current.scale.set(1 + Math.abs(pop) * 0.25 + m.hover * 0.06, 1 + pop * 0.18 + m.hover * 0.06, 1);
    if (lid.current) lid.current.rotation.x = -0.12 + wave(m.t, 1, 0.1) * 0.02 - Math.abs(pop) * 0.06;
  });

  const top = LID_H / 2;
  return (
    <IconMotion seed={41} float={0.05} sway={0.1}>
      <group rotation={[0.18, -0.38, 0]} position={[0, 0.08, -0.2]} scale={0.8}>
        {/* Keyboard deck */}
        <group position={[0, -0.98, 0.84]}>
          <RoundedBox args={[LID_W, 0.1, 1.7]} radius={0.045} smoothness={4}>
            <Shell kind={p.material} c={p.body} />
          </RoundedBox>
          {/* Key rows in a recessed well, a shade darker than the body */}
          {Array.from({ length: 5 }, (_, r) => (
            <RoundedBox key={r} args={[LID_W * 0.84, 0.02, 0.12]} radius={0.008} smoothness={2} position={[0, 0.05, -0.62 + r * 0.155]}>
              <meshStandardMaterial color={p.notch} roughness={0.7} transparent opacity={0.78} />
            </RoundedBox>
          ))}
          <RoundedBox args={[0.9, 0.012, 0.5]} radius={0.02} smoothness={2} position={[0, 0.053, 0.48]}>
            <meshStandardMaterial color={p.screen} roughness={0.4} />
          </RoundedBox>
        </group>

        {/* Lid, hinged at the back of the deck */}
        <group ref={lid} position={[0, -0.95, 0]}>
          <group position={[0, LID_H / 2, 0]}>
            <RoundedBox args={[LID_W, LID_H, 0.08]} radius={0.04} smoothness={4}>
              <Shell kind={p.material} c={p.body} />
            </RoundedBox>
            {/* Black bezel and the screen */}
            <RoundedBox args={[LID_W - 0.1, LID_H - 0.1, 0.02]} radius={0.04} smoothness={3} position={[0, 0, 0.041]}>
              <meshStandardMaterial color={p.notch} roughness={0.4} />
            </RoundedBox>
            <mesh position={[0, -0.02, 0.053]}>
              <planeGeometry args={[LID_W - 0.2, LID_H - 0.22]} />
              <meshStandardMaterial color={p.screen} roughness={0.5} emissive={p.screen} emissiveIntensity={0.15} />
            </mesh>
            {/* Eyeline: a thin red rule across the screen at camera height */}
            <mesh position={[0, top - 0.11 - PANEL_H - 0.08, 0.056]}>
              <planeGeometry args={[LID_W - 0.5, 0.018]} />
              <meshStandardMaterial color={p.tally} emissive={p.tally} emissiveIntensity={0.6} />
            </mesh>
            {/* You, on camera: a video tile with an avatar under the eyeline */}
            <RoundedBox args={[1.3, 0.62, 0.01]} radius={0.04} smoothness={2} position={[0, -0.48, 0.058]}>
              <meshStandardMaterial color="#D3D3CE" roughness={0.6} />
            </RoundedBox>
            <mesh position={[0, -0.42, 0.066]}>
              <circleGeometry args={[0.12, 32]} />
              <meshStandardMaterial color="#8C8C88" />
            </mesh>
            <mesh position={[0, -0.74, 0.066]}>
              <circleGeometry args={[0.24, 40, 0, Math.PI]} />
              <meshStandardMaterial color="#8C8C88" />
            </mesh>

            {/* The notch prompter, hanging from the top edge */}
            <group ref={panel} position={[0, top - 0.05, 0.07]}>
              <group position={[0, -PANEL_H / 2, 0]}>
                <RoundedBox args={[PANEL_W, PANEL_H, 0.06]} radius={0.028} smoothness={4}>
                  <meshPhysicalMaterial color={p.notch} roughness={0.55} clearcoat={0.3} clearcoatRoughness={0.4} />
                </RoundedBox>
                {/* camera lens + tally light */}
                <mesh position={[-0.06, PANEL_H / 2 - 0.07, 0.032]}>
                  <circleGeometry args={[0.036, 24]} />
                  <meshStandardMaterial color="#1E2A3A" roughness={0.1} metalness={0.6} />
                </mesh>
                <mesh position={[0.07, PANEL_H / 2 - 0.07, 0.036]}>
                  <sphereGeometry args={[0.032, 16, 16]} />
                  <meshStandardMaterial ref={led} color={p.tally} emissive={p.tally} emissiveIntensity={2} />
                </mesh>
                <mesh ref={halo} position={[0.07, PANEL_H / 2 - 0.07, 0.031]}>
                  <circleGeometry args={[0.06, 24]} />
                  <meshBasicMaterial color={p.tally} transparent opacity={0.35} />
                </mesh>
                {/* Script lines */}
                {Array.from({ length: LINES }, (_, i) => (
                  <mesh key={i} ref={(el) => void (lines.current[i] = el)} position={[-0.04 + (i % 2) * 0.05, 0.17 - i * LINE_GAP, 0.033]}>
                    <planeGeometry args={[[0.86, 0.72, 0.9, 0.64, 0.8][i], 0.05]} />
                    <meshStandardMaterial color="#77777A" emissive="#ffffff" emissiveIntensity={0.25} transparent opacity={0.6} />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
