import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, text } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Neon Calculator',
  description:
    'Sumline\'s landing-page hero: a chunky retro desk calculator with a glowing seven-segment answer and a hot-pink equals key. Keys tap out a sum on a loop; hover brightens the display, click slams equals and flashes the answer.',
  tags: ['calculator', 'hero', '3d', 'math', 'sumline'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  answer: text('Display (digits, . and -, up to 7)').default('716.67'),
  bodyColor: color('Body').default('#3B0E66'),
  keyColor: color('Keys').default('#F4E6FF'),
  opColor: color('Operator keys').default('#B026FF'),
  equalsColor: color('Equals key').default('#FF2E88'),
  displayColor: color('Display glow').default('#FFD600'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', bodyColor: '#FF7EB6', keyColor: '#FFF4FA', opColor: '#8A7BFF', equalsColor: '#3A1F4A', displayColor: '#4FD1C5', answer: '305.42' },
  metal: { material: 'metal', bodyColor: '#C9CCD6', keyColor: '#1C1C20', opColor: '#6E6A62', equalsColor: '#C9A45C', displayColor: '#7CFFB2', answer: '1250' },
  glass: { material: 'glass', bodyColor: '#D9B8FF', keyColor: '#FBEFFF', displayColor: '#FF2E88' },
  lava: { bodyColor: '#2E120B', keyColor: '#FFEDE0', opColor: '#FF4D00', equalsColor: '#FFB000', displayColor: '#FF4D00', answer: '42' },
  calm: { mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.92} thickness={0.8} ior={1.4} iridescence={0.35} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />;
  }
}

// Seven-segment digits: which of a..g are lit.
const SEGS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g',
};
const DW = 0.12; // digit width
const DH = 0.22; // digit height
const ST = 0.03; // segment thickness
const SEG_POS: Record<string, [number, number, boolean]> = {
  a: [0, DH / 2, true],
  g: [0, 0, true],
  d: [0, -DH / 2, true],
  f: [-DW / 2, DH / 4, false],
  b: [DW / 2, DH / 4, false],
  e: [-DW / 2, -DH / 4, false],
  c: [DW / 2, -DH / 4, false],
};

/** Lay out a string as seven-segment cells, right-aligned like a calculator. */
function layout(s: string) {
  const cells: { ch: string; dot: boolean }[] = [];
  for (const ch of s.replace(/[^0-9.-]/g, '').slice(0, 9)) {
    if (ch === '.' && cells.length) cells[cells.length - 1].dot = true;
    else if (ch !== '.') cells.push({ ch, dot: false });
  }
  return cells.slice(-7);
}

const COLS = [-0.48, -0.16, 0.16, 0.48];
const ROWS = [-0.08, -0.36, -0.64, -0.92];

export default function NeonCalculator(p: P) {
  const lively = p.mood === 'lively';
  const keyRefs = useRef<(THREE.Group | null)[]>([]);
  const keyMats = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const eqRef = useRef<THREE.Group>(null);
  // One shared material for every lit segment so the whole display flickers together.
  const digitMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: p.displayColor, emissive: p.displayColor, emissiveIntensity: 2.2, toneMapped: false }),
    [p.displayColor],
  );
  const digits = useRef(digitMat);
  digits.current = digitMat;
  const glowPlane = useRef<THREE.MeshBasicMaterial>(null);
  const cells = layout(p.answer);

  // A typing rhythm: the order keys get tapped during one loop.
  const TAPS = [5, 9, 0, 14, 6, 2, 10];

  useLoop((m) => {
    const rate = lively ? 2 : 1;
    const u = cycle(m.t, rate);
    const active = Math.floor(u * (TAPS.length + 1)); // last slot is the equals tap
    const local = (u * (TAPS.length + 1)) % 1;
    const tap = Math.max(0, Math.sin(Math.min(1, local / 0.45) * Math.PI));
    keyRefs.current.forEach((k, i) => {
      if (!k) return;
      const pressed = TAPS[active] === i ? tap : 0;
      k.position.z = 0.2 - pressed * 0.075;
      const mat = keyMats.current[i];
      if (mat) mat.emissiveIntensity = pressed * (2.4 + m.hover * 0.8);
    });
    if (led.current) led.current.emissiveIntensity = 0.6 + blink(m.t, 0.15, 0.05) * 3 + cycle(m.t, 4) * 0.4;
    const eqTap = active === TAPS.length ? tap : 0;
    const click = Math.abs(pressBounce(m.pressAge));
    if (eqRef.current) eqRef.current.position.z = 0.2 - Math.max(eqTap, click * 1.4) * 0.06;
    // Display: steady glow with a VFD flicker, flashes when equals lands.
    const hit = Math.max(eqTap, click * 1.6);
    const f = 1 - flicker(m.t, 0.33) * 0.5 - blink(m.t, 0.8, 0.02) * 0.3;
    const base = (lively ? 2.2 : 1.6) + m.hover * 1.4;
    if (digits.current) digits.current.emissiveIntensity = base * f + hit * 3;
    if (glowPlane.current) glowPlane.current.opacity = 0.12 + m.hover * 0.12 + hit * 0.35 + wave(m.t, 2) * 0.03;
  });

  const keyAt = (i: number) => ({ col: i % 4, row: Math.floor(i / 4) });
  const isOp = (i: number) => keyAt(i).col === 3;

  return (
    <IconMotion seed={41} sway={0.06}>
      <group rotation={[-0.32, 0.28, 0.04]} position={[0, 0.12, 0]} scale={1.08}>
        {/* body */}
        <RoundedBox args={[1.5, 2.1, 0.34]} radius={0.16} smoothness={6}>
          <Surface kind={p.material} c={p.bodyColor} />
        </RoundedBox>
        {/* display bezel + dark glass */}
        <RoundedBox args={[1.26, 0.46, 0.08]} radius={0.05} smoothness={4} position={[0, 0.66, 0.16]}>
          <meshPhysicalMaterial color="#0A0212" roughness={0.15} clearcoat={1} />
        </RoundedBox>
        <mesh position={[0, 0.66, 0.202]}>
          <planeGeometry args={[1.16, 0.36]} />
          <meshBasicMaterial ref={glowPlane} color={p.displayColor} transparent opacity={0.14} toneMapped={false} />
        </mesh>
        {/* seven-segment answer, right aligned */}
        <group position={[0.5, 0.66, 0.205]}>
          {cells.map((c, idx) => {
            const x = -(cells.length - 1 - idx) * 0.16;
            const on = SEGS[c.ch] ?? '';
            return (
              <group key={idx} position={[x, 0, 0]}>
                {[...on].map((s) => {
                  const [sx, sy, horiz] = SEG_POS[s];
                  return (
                    <mesh key={s} position={[sx, sy, 0]} material={digitMat}>
                      <boxGeometry args={horiz ? [DW - 0.01, ST, 0.012] : [ST, DH / 2 - 0.01, 0.012]} />
                    </mesh>
                  );
                })}
                {c.dot && (
                  <mesh position={[DW / 2 + 0.03, -DH / 2, 0]} material={digitMat}>
                    <boxGeometry args={[0.03, 0.03, 0.012]} />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>
        {/* keypad: 4×4 minus the bottom-right slot, which the tall equals key fills */}
        {Array.from({ length: 15 }, (_, i) => {
          const { col, row } = keyAt(i);
          if (col === 3 && row >= 2) return null;
          return (
            <group key={i} ref={(el) => void (keyRefs.current[i] = el)} position={[COLS[col], ROWS[row], 0.2]}>
              <RoundedBox args={[0.26, 0.22, 0.1]} radius={0.045} smoothness={4}>
                <meshPhysicalMaterial
                  ref={(el) => void (keyMats.current[i] = el)}
                  color={isOp(i) ? p.opColor : p.keyColor}
                  roughness={0.35}
                  clearcoat={0.6}
                  emissive={p.displayColor}
                  emissiveIntensity={0}
                />
              </RoundedBox>
            </group>
          );
        })}
        {/* solar strip + status LED between the display and the keypad */}
        <RoundedBox args={[0.58, 0.12, 0.04]} radius={0.02} smoothness={3} position={[0.27, 0.27, 0.17]}>
          <meshPhysicalMaterial color="#1A0A26" roughness={0.2} clearcoat={1} />
        </RoundedBox>
        {[0.07, 0.21, 0.35, 0.49].map((x) => (
          <mesh key={x} position={[x, 0.27, 0.192]}>
            <planeGeometry args={[0.005, 0.1]} />
            <meshBasicMaterial color="#3A2A4A" />
          </mesh>
        ))}
        <mesh position={[-0.56, 0.27, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.03, 24]} />
          <meshStandardMaterial ref={led} color={p.equalsColor} emissive={p.equalsColor} emissiveIntensity={1} toneMapped={false} />
        </mesh>
        {/* tall equals key with the = embossed in white */}
        <group ref={eqRef} position={[COLS[3], (ROWS[2] + ROWS[3]) / 2, 0.2]}>
          <RoundedBox args={[0.26, 0.5, 0.1]} radius={0.05} smoothness={4}>
            <meshPhysicalMaterial color={p.equalsColor} roughness={0.25} clearcoat={1} emissive={p.equalsColor} emissiveIntensity={0.25} />
          </RoundedBox>
          {[0.035, -0.035].map((y) => (
            <mesh key={y} position={[0, y, 0.052]}>
              <boxGeometry args={[0.12, 0.028, 0.01]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.6} />
            </mesh>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
