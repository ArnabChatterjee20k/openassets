import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, text } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Lull Dock',
  description:
    'Landing-page hero for Lull: a phone lying sideways in its charging dock, showing a cherry seven-segment clock. The colon blinks every second and a charge pip runs along the dock; hover brightens it, a click rings the alarm.',
  tags: ['clock', 'phone', 'alarm', 'charging', 'bedside', 'hero', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  time: text('Time on the clock (H:MM)').default('6:45'),
  phoneColor: color('Phone').default('#FFE8E0'),
  dockColor: color('Dock').default('#3F1019'),
  ledColor: color('LED digits').default('#E3173E'),
  alarmColor: color('Alarm dot').default('#F7B32B'),
  screenColor: color('Screen').default('#16050A'),
  mood: select(['asleep', 'ringing'], 'Mood').default('asleep'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', phoneColor: '#F5C6AA', dockColor: '#E3173E', ledColor: '#FF3355' },
  metal: { material: 'metal', phoneColor: '#D9D4CC', dockColor: '#1C1C20', ledColor: '#E8D9B5', alarmColor: '#C9A45C' },
  glass: { material: 'glass', phoneColor: '#FFD9D0', dockColor: '#2A0A10' },
  'deep-sea': { phoneColor: '#E6FFFA', dockColor: '#06303F', ledColor: '#2EF2C4', alarmColor: '#FF7A59', screenColor: '#021B26' },
  ringing: { mood: 'ringing', time: '7:00' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c, rough = 0 }: { kind: string; c: string; rough?: number }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72 + rough} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3 + rough} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={0.6} ior={1.4} iridescence={0.3} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.2 + rough} clearcoat={1} clearcoatRoughness={0.08} />;
  }
}

// Seven-segment layout: which segments each digit lights (a top, b top-right, c bottom-right, d bottom, e bottom-left, f top-left, g middle).
const DIGITS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
};
const DW = 0.27; // digit width
const DH = 0.54; // digit height
const ST = 0.058; // segment thickness
const SLANT = 0.1; // retro LED italic
const SEGS: Record<string, { x: number; y: number; vertical: boolean }> = {
  a: { x: 0, y: DH / 2, vertical: false },
  g: { x: 0, y: 0, vertical: false },
  d: { x: 0, y: -DH / 2, vertical: false },
  f: { x: -DW / 2, y: DH / 4, vertical: true },
  b: { x: DW / 2, y: DH / 4, vertical: true },
  e: { x: -DW / 2, y: -DH / 4, vertical: true },
  c: { x: DW / 2, y: -DH / 4, vertical: true },
};

function Digit({ ch, x, led, ghost }: { ch: string; x: number; led: THREE.Material; ghost: THREE.Material }) {
  const on = DIGITS[ch] ?? '';
  return (
    <group position={[x, 0, 0]}>
      {Object.entries(SEGS).map(([k, s]) => (
        <RoundedBox
          key={k}
          args={s.vertical ? [ST, DH / 2 - ST * 0.9, 0.02] : [DW - ST * 0.9, ST, 0.02]}
          radius={0.009}
          smoothness={2}
          position={[s.x + s.y * SLANT, s.y, on.includes(k) ? 0.006 : 0]}
          rotation={[0, 0, s.vertical ? -SLANT : 0]}
          material={on.includes(k) ? led : ghost}
        />
      ))}
    </group>
  );
}

/** Parses "6:45" / "12:30" into characters; falls back to 6:45. */
function parseTime(t: string) {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})$/);
  return m ? { h: m[1], mm: m[2] } : { h: '6', mm: '45' };
}

export default function LullDock(p: P) {
  const { h, mm } = parseTime(p.time);
  const ringing = p.mood === 'ringing';

  const led = useMemo(() => new THREE.MeshStandardMaterial({ color: p.ledColor, emissive: p.ledColor, emissiveIntensity: 1.6, roughness: 0.35, toneMapped: false }), [p.ledColor]);
  const ghost = useMemo(() => new THREE.MeshStandardMaterial({ color: p.ledColor, emissive: p.ledColor, emissiveIntensity: 0.05, transparent: true, opacity: 0.055, roughness: 0.5 }), [p.ledColor]);
  const colonMat = useMemo(() => new THREE.MeshStandardMaterial({ color: p.ledColor, emissive: p.ledColor, emissiveIntensity: 1.6, transparent: true, toneMapped: false }), [p.ledColor]);

  const phone = useRef<THREE.Group>(null);
  const alarm = useRef<THREE.MeshStandardMaterial>(null);
  const alarmHalo = useRef<THREE.Mesh>(null);
  const pips = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const glowPlane = useRef<THREE.MeshBasicMaterial>(null);
  const arcs = useRef<(THREE.Group | null)[]>([]);

  // Layout of the clock face, centred: H [:] M M
  const chars = [...h.split(''), ':', ...mm.split('')];
  const gap = 0.36;
  const colonW = 0.18;
  const widths = chars.map((c) => (c === ':' ? colonW : gap));
  const total = widths.reduce((a, b) => a + b, 0);
  let cursor = -total / 2;
  const placed = chars.map((c, i) => {
    const x = cursor + widths[i] / 2;
    cursor += widths[i];
    return { c, x };
  });

  // Idle: the colon blinks once a second, the charge pip runs along the dock, the screen glow breathes.
  // Hover brightens the LEDs; a click (or ringing mood) buzzes the phone and flashes the alarm dot.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const ringBuzz = ringing ? Math.max(blink(m.t, 0.3, 0.08), blink(m.t, 0.7, 0.08)) : 0;
    const buzz = Math.max(Math.abs(press), ringBuzz);
    if (phone.current) {
      phone.current.rotation.z = Math.sin(m.t * 90) * 0.035 * buzz;
      phone.current.position.y = 0.02 * buzz * Math.abs(Math.sin(m.t * 60));
    }
    const bright = 1 + m.hover * 0.6 + buzz * 0.5;
    led.emissiveIntensity = (1.5 + wave(m.t, 1) * 0.08) * bright;
    {
      const on = cycle(m.t, 4) < 0.5 ? 1 : 0.12; // 1 s period: on half, off half
      colonMat.emissiveIntensity = 1.6 * on * bright;
      colonMat.opacity = 0.2 + 0.8 * on;
    }
    if (alarm.current) {
      const f = Math.max(buzz, ringing ? 0.5 + 0.5 * wave(m.t, 4) : 0.25);
      alarm.current.emissiveIntensity = 0.5 + f * 2.2;
    }
    if (alarmHalo.current) alarmHalo.current.scale.setScalar(1 + buzz * 1.4);
    // Sound arcs ripple out from both ends while ringing (or after a click).
    const loud = Math.max(ringing ? 1 : 0, Math.min(1, Math.abs(press) * 3), m.hover * 0.35);
    arcs.current.forEach((g, i) => {
      if (!g) return;
      const u = cycle(m.t, 4, (i % 2) * 0.5);
      g.scale.setScalar(0.8 + u * 0.5);
      const mat = (g.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = loud * Math.sin(Math.PI * u) * 0.9;
    });
    if (glowPlane.current) glowPlane.current.opacity = (0.06 + wave(m.t, 1) * 0.015) * bright;
    const run = cycle(m.t, 2);
    pips.current.forEach((mat, i) => {
      if (!mat) return;
      const d = Math.abs(run * 7 - 1 - i);
      mat.emissiveIntensity = 0.25 + Math.max(0, 1 - d) * 2.2 * (1 + m.hover);
    });
  });

  return (
    <IconMotion seed={41} float={0.05} sway={0.07}>
      <group position={[0, -0.05, 0]} rotation={[0.18, -0.38, 0]}>
        {/* dock: lacquered base with a front lip and a back rest */}
        <RoundedBox args={[2.5, 0.3, 1.0]} radius={0.13} smoothness={5} position={[0, -0.88, 0]}>
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.dockColor} rough={0.08} />
        </RoundedBox>
        <RoundedBox args={[2.5, 0.16, 0.16]} radius={0.07} smoothness={4} position={[0, -0.66, 0.41]}>
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.dockColor} rough={0.08} />
        </RoundedBox>
        {/* charge pips along the lip */}
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} position={[-0.32 + i * 0.16, -0.66, 0.495]}>
            <circleGeometry args={[0.028, 20]} />
            <meshStandardMaterial ref={(el) => void (pips.current[i] = el)} color={p.ledColor} emissive={p.ledColor} emissiveIntensity={0.3} toneMapped={false} />
          </mesh>
        ))}

        {/* the phone, lying sideways, leaning back into the dock */}
        <group ref={phone} position={[0, -0.1, 0.12]} rotation={[-0.2, 0, 0]}>
          <RoundedBox args={[2.36, 1.16, 0.13]} radius={0.06} smoothness={6}>
            <Surface kind={p.material} c={p.phoneColor} />
          </RoundedBox>
          {/* screen glass */}
          <RoundedBox args={[2.2, 1.0, 0.02]} radius={0.05} smoothness={4} position={[0, 0, 0.062]}>
            <meshPhysicalMaterial color={p.screenColor} roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} />
          </RoundedBox>
          {/* soft LED bloom on the glass */}
          <mesh position={[0, 0.06, 0.074]}>
            <planeGeometry args={[1.9, 0.8]} />
            <meshBasicMaterial ref={glowPlane} color={p.ledColor} transparent opacity={0.06} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <group position={[-0.08, 0.06, 0.08]}>
            {placed.map(({ c, x }, i) =>
              c === ':' ? (
                <group key={i} position={[x, 0, 0]}>
                  {[0.12, -0.12].map((y) => (
                    <mesh key={y} position={[y * SLANT, y, 0.004]} material={colonMat}>
                      <circleGeometry args={[0.04, 24]} />
                    </mesh>
                  ))}
                </group>
              ) : (
                <Digit key={i} ch={c} x={x} led={led} ghost={ghost} />
              ),
            )}
          </group>
          {/* alarm indicator: an amber dot beside the time, with a halo that blooms when it rings */}
          <group position={[0.86, 0.2, 0.08]}>
            <mesh ref={alarmHalo}>
              <circleGeometry args={[0.07, 24]} />
              <meshBasicMaterial color={p.alarmColor} transparent opacity={0.25} toneMapped={false} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0, 0.003]}>
              <circleGeometry args={[0.04, 24]} />
              <meshStandardMaterial ref={alarm} color={p.alarmColor} emissive={p.alarmColor} emissiveIntensity={0.8} toneMapped={false} />
            </mesh>
          </group>
          {/* status line under the clock: weather + next event, as quiet bars */}
          <mesh position={[-0.44, -0.38, 0.075]}>
            <planeGeometry args={[0.5, 0.03]} />
            <meshStandardMaterial color={p.ledColor} emissive={p.ledColor} emissiveIntensity={0.35} transparent opacity={0.7} />
          </mesh>
          <mesh position={[0.2, -0.38, 0.075]}>
            <planeGeometry args={[0.32, 0.03]} />
            <meshStandardMaterial color={p.ledColor} emissive={p.ledColor} emissiveIntensity={0.35} transparent opacity={0.45} />
          </mesh>
          {/* ring arcs at both ends (two per side, offset in phase) */}
          {[-1, 1].flatMap((side) =>
            [0, 1].map((k) => (
              <group key={`${side}${k}`} ref={(el) => void (arcs.current[(side + 1) + k] = el)} position={[side * 1.0, 0, 0]}>
                <mesh rotation={[0, 0, side > 0 ? -0.6 : Math.PI - 0.6]}>
                  <torusGeometry args={[0.42 + k * 0.16, 0.022, 10, 40, 1.2]} />
                  <meshBasicMaterial color={p.alarmColor} transparent opacity={0} toneMapped={false} depthWrite={false} />
                </mesh>
              </group>
            )),
          )}
          {/* camera dot */}
          <mesh position={[-1.13, 0, 0.067]}>
            <circleGeometry args={[0.022, 16]} />
            <meshStandardMaterial color="#050203" roughness={0.2} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
