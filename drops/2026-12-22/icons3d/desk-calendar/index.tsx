import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Desk Calendar',
  description:
    'Overlap\'s hero object: a chunky easel desk calendar with binder rings, a week grid, two overprinted time-off bars and a glowing "today" tile. The page flutters, today pulses; hover lifts the page, click flips it.',
  tags: ['calendar', 'team', 'schedule', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  body: color('Easel').default('#0078BF'),
  page: color('Page').default('#F4EFE6'),
  header: color('Header').default('#FF48B0'),
  barA: color('Time off A').default('#FF48B0'),
  barB: color('Time off B').default('#0078BF'),
  today: color('Today').default('#FFE800'),
  mood: select(['calm', 'busy'], 'Mood').default('busy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#1F2A6B', header: '#FF48B0' },
  metal: { material: 'metal', body: '#C9CED8', header: '#D9381E', barA: '#D9381E', barB: '#1D4E9E', today: '#F2B90F' },
  glass: { material: 'glass', body: '#9FD6F5' },
  memphis: { body: '#FF6F91', header: '#00B3A4', barA: '#FF6F91', barB: '#00B3A4', today: '#FFC93C', page: '#FFF6E9' },
  calm: { mood: 'calm', body: '#FF48B0', header: '#0078BF' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={0.8} ior={1.4} attenuationColor={c} attenuationDistance={1.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

const Paper = ({ c }: { c: string }) => <meshPhysicalMaterial color={c} roughness={0.85} sheen={0.2} sheenColor="#ffffff" />;

// Week grid: 5 days × 3 rows of tiles on the page face.
const COLS = 5;
const ROWS = 3;
const TW = 0.3;
const TH = 0.29;
const GX = 0.36;
const GY = 0.37;
const X0 = -((COLS - 1) * GX) / 2;
const Y0 = 0.22;
const TODAY = { c: 3, r: 2 };

export default function DeskCalendar(p: P) {
  const flap = useRef<THREE.Group>(null);
  const today = useRef<THREE.Mesh>(null);
  const barA = useRef<THREE.Group>(null);
  const barB = useRef<THREE.Group>(null);
  const busy = p.mood === 'busy';

  // Idle: the top page flutters, today pulses, the two bars drift into overlap.
  // Hover lifts the page; a click swings it up and over and lets it fall back.
  useLoop((m) => {
    const age = m.pressAge;
    const flip = Number.isFinite(age) && age < 1.4 ? Math.sin(Math.min(1, age / 1.4) * Math.PI) * 2.3 : 0;
    if (flap.current) {
      const flutter = (busy ? 0.12 : 0.06) * Math.max(0, wave(m.t, 2)) + blink(m.t, 0.7, 0.05) * 0.3;
      flap.current.rotation.x = -(flutter + m.hover * 0.35 + flip);
    }
    if (today.current) {
      const mat = today.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.05 + (0.5 + 0.5 * wave(m.t, busy ? 2 : 1)) * 0.3 + m.hover * 0.4 + Math.abs(pressBounce(age)) * 1.2;
      today.current.position.z = 0.07 + (0.5 + 0.5 * wave(m.t, busy ? 2 : 1)) * 0.03;
    }
    const slide = wave(m.t, 1, 0.25) * (busy ? 0.09 : 0.045);
    if (barA.current) barA.current.position.x = slide;
    if (barB.current) barB.current.position.x = -slide;
  });

  const tiles = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (r === TODAY.r && c === TODAY.c) continue;
      tiles.push(
        <RoundedBox key={`${r}-${c}`} args={[TW, TH, 0.05]} radius={0.04} smoothness={3} position={[X0 + c * GX, Y0 - r * GY, 0.05]}>
          <meshPhysicalMaterial color={new THREE.Color(p.page).multiplyScalar(0.8)} roughness={0.8} />
        </RoundedBox>,
      );
    }

  // Bars span whole tile columns on row 1: A = Mon–Wed, B = Tue–Thu, overlap = Tue–Wed.
  const span = (c0: number, c1: number) => ({ x: X0 + ((c0 + c1) / 2) * GX, w: (c1 - c0) * GX + TW });
  const a = span(0, 2);
  const b = span(1, 3);
  const o = span(1, 2);
  const rowY = Y0 - GY;
  // Riso overprint of the two inks: a deep violet between them.
  const violet = new THREE.Color(p.barA).lerp(new THREE.Color(p.barB), 0.5).multiplyScalar(0.72);

  return (
    <IconMotion seed={31}>
      <group rotation={[0.12, -0.38, 0]} position={[0, -0.05, 0]} scale={1.05}>
        {/* Easel base and back leg */}
        <RoundedBox args={[2.5, 0.2, 1.1]} radius={0.08} smoothness={4} position={[0, -1.12, -0.2]}>
          <Surface kind={p.material} c={p.body} />
        </RoundedBox>
        <RoundedBox args={[2.1, 1.9, 0.1]} radius={0.05} smoothness={4} position={[0, -0.2, -0.62]} rotation={[0.42, 0, 0]}>
          <Surface kind={p.material} c={p.body} />
        </RoundedBox>

        {/* Front board, leaning back */}
        <group rotation={[-0.16, 0, 0]} position={[0, -0.08, 0]}>
          <RoundedBox args={[2.3, 2.05, 0.16]} radius={0.08} smoothness={4}>
            <Surface kind={p.material} c={p.body} />
          </RoundedBox>

          {/* Page underneath (the week grid) */}
          <group position={[0, -0.08, 0.09]}>
            <RoundedBox args={[2.04, 1.62, 0.04]} radius={0.05} smoothness={3}>
              <Paper c={p.page} />
            </RoundedBox>
            {tiles}
            <mesh ref={today} position={[X0 + TODAY.c * GX, Y0 - TODAY.r * GY, 0.07]}>
              <boxGeometry args={[TW, TH, 0.07]} />
              <meshStandardMaterial color={p.today} emissive={p.today} emissiveIntensity={0.1} roughness={0.35} />
            </mesh>
            {/* Two time-off bars, slightly misregistered like two riso passes */}
            <group ref={barA}>
              <RoundedBox args={[a.w, 0.17, 0.06]} radius={0.05} smoothness={3} position={[a.x, rowY + 0.035, 0.1]}>
                <meshPhysicalMaterial color={p.barA} roughness={0.35} clearcoat={0.6} />
              </RoundedBox>
            </group>
            <group ref={barB}>
              <RoundedBox args={[b.w, 0.17, 0.06]} radius={0.05} smoothness={3} position={[b.x, rowY - 0.035, 0.12]}>
                <meshPhysicalMaterial color={p.barB} roughness={0.35} clearcoat={0.6} />
              </RoundedBox>
            </group>
            {/* Overprint: where both are out, the inks multiply */}
            <RoundedBox args={[o.w - 0.06, 0.1, 0.06]} radius={0.03} smoothness={3} position={[o.x, rowY, 0.135]}>
              <meshPhysicalMaterial color={violet} roughness={0.35} clearcoat={0.6} />
            </RoundedBox>
            {/* A single birthday dot on Friday */}
            <mesh position={[X0 + 4 * GX, Y0, 0.1]}>
              <sphereGeometry args={[0.07, 24, 24]} />
              <meshPhysicalMaterial color={p.barA} roughness={0.3} clearcoat={1} />
            </mesh>
          </group>

          {/* Month header: a thick ink band hinged at the rings (it flutters and flips) */}
          <group ref={flap} position={[0, 0.86, 0.14]}>
            <RoundedBox args={[2.04, 0.44, 0.07]} radius={0.05} smoothness={4} position={[0, -0.22, 0.02]}>
              <meshPhysicalMaterial color={p.header} roughness={0.45} clearcoat={0.5} />
            </RoundedBox>
            {/* Two paper "chips" on the header: month + team avatars */}
            <RoundedBox args={[0.62, 0.12, 0.02]} radius={0.05} smoothness={3} position={[-0.6, -0.22, 0.065]}>
              <Paper c={p.page} />
            </RoundedBox>
            {[0.42, 0.58, 0.74].map((x, i) => (
              <mesh key={x} position={[x, -0.22, 0.07]}>
                <sphereGeometry args={[0.075, 24, 24]} />
                <meshPhysicalMaterial color={[p.page, p.today, p.barB][i]} roughness={0.4} clearcoat={0.6} />
              </mesh>
            ))}
          </group>

          {/* Binder rings */}
          {[-0.6, 0.6].map((x) => (
            <mesh key={x} position={[x, 0.9, 0.06]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.13, 0.035, 16, 40]} />
              <meshStandardMaterial color="#D5D8DF" metalness={1} roughness={0.25} />
            </mesh>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
