import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, mix, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'The Answered Note',
  description: 'App hero: a thick note with a question lying flat on it and the answer standing up in bricks. A yellow cube hops along the answer, laying it; click and the whole page jumps.',
  tags: ['notes app', 'ai agent', 'note', 'blocks', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('clay'),
  page: color('Page').default('#1450C8'),
  pad: color('Pages underneath').default('#EAF2FF'),
  lines: color('Question').default('#7FB2FF'),
  bricks: color('Answer').default('#FFFFFF'),
  cube: color('The dot').default('#FFDD00'),
  mood: select(['calm', 'busy'], 'Mood').default('calm'),
  face: toggle('Give the cube a face').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', page: '#0F3B8C', pad: '#7FB2FF' },
  metal: { material: 'metal', page: '#7C8DA8', pad: '#C5CCD8', lines: '#DCE3EE', bricks: '#F1F4F9', cube: '#E8B43A', face: false },
  glass: { material: 'glass', page: '#9CC4FF', pad: '#DCEAFF', bricks: '#FFFFFF', lines: '#FFFFFF' },
  bauhaus: { page: '#F2EBDD', pad: '#111111', lines: '#8E8672', bricks: '#D9381E', cube: '#F2B90F', mood: 'busy' },
  moss: { page: '#2F7A4C', pad: '#DDF0B4', lines: '#A9DCA6', bricks: '#F3FADF', cube: '#FF9F43' },
};

type P = z.infer<typeof schema>;

function Skin({ kind, c, solid }: { kind: P['material']; c: string; solid?: boolean }) {
  if (kind === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
  if (kind === 'metal') return <meshStandardMaterial color={c} roughness={0.32} metalness={0.95} envMapIntensity={1.15} />;
  if (kind === 'glass' && !solid) return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.92} thickness={0.6} ior={1.35} attenuationColor={c} attenuationDistance={1.6} />;
  return <meshStandardMaterial color={c} roughness={0.62} envMapIntensity={0.7} />;
}

/** Page thickness; the page lies in x/y and things stand up along z. */
const TOP = 0.13;
const W = 1.9;
const H = 2.25;
/** The answer: two rows of bricks as [x centre, width, height], like a line and a half of text. */
const ROWS: { y: number; bricks: [number, number, number][] }[] = [
  { y: -0.16, bricks: [[-0.52, 0.52, 0.34], [0.03, 0.44, 0.5], [0.52, 0.4, 0.66]] },
  { y: -0.68, bricks: [[-0.6, 0.36, 0.26], [-0.1, 0.5, 0.4]] },
];
const BRICKS = ROWS.flatMap((r) => r.bricks.map(([x, w, h]) => ({ x, y: r.y, w, h })));
/** Where the cube stands between hops. It rests on the tallest brick. */
const STOPS = [2, 3, 4, 2].map((i) => BRICKS[i]);
const CUBE = 0.36;

export default function AnsweredNote(p: P) {
  const bricks = useRef<(THREE.Group | null)[]>([]);
  const cube = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);

  // A page with one corner cut, like a dog-ear.
  const page = useMemo(() => {
    const make = (w: number, h: number, depth: number) => {
      const r = 0.16, cut = 0.36, x = w / 2, y = h / 2;
      const s = new THREE.Shape();
      s.moveTo(-x + r, -y);
      s.lineTo(x - r, -y);
      s.quadraticCurveTo(x, -y, x, -y + r);
      s.lineTo(x, y - cut);
      s.lineTo(x - cut, y);
      s.lineTo(-x + r, y);
      s.quadraticCurveTo(-x, y, -x, y - r);
      s.lineTo(-x, -y + r);
      s.quadraticCurveTo(-x, -y, -x + r, -y);
      return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 5, curveSegments: 12 });
    };
    return { top: make(W, H, 0.15), under: make(W, H, 0.055) };
  }, []);
  const ear = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.36, 0);
    s.lineTo(0, 0.36);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4 });
  }, []);

  useLoop((m) => {
    const amp = (p.mood === 'busy' ? 1 : 0.7) + m.hover * 0.45;
    const jump = Math.max(0, pressBounce(m.pressAge));
    // Each brick dips under the cube's weight and presses down as its turn comes round.
    const phase = (m.t / 4) * 4; // four hops a loop
    const hop = Math.floor(phase) % 4;
    const u = phase - Math.floor(phase);
    const from = STOPS[hop], to = STOPS[(hop + 1) % 4];
    const tops = BRICKS.map((b, i) => {
      const k = Math.max(0.35, 1 + (wave(m.t, 1, i * 0.21) - wave(0, 1, i * 0.21)) * 0.16 * amp);
      const g = bricks.current[i];
      if (g) {
        g.scale.z = k;
        g.position.z = TOP + jump * (0.12 + i * 0.06);
      }
      return TOP + b.h * k;
    });
    const c = cube.current;
    if (c) {
      const wait = 0.3; // stand, then go
      const v = Math.max(0, (u - wait) / (1 - wait));
      const e = v * v * (3 - 2 * v);
      const zf = tops[BRICKS.indexOf(from)], zt = tops[BRICKS.indexOf(to)];
      const same = from === to;
      const arc = Math.sin(Math.PI * v) * (same ? 0.45 : 0.55) * (0.85 + m.hover * 0.35);
      c.position.set(mix(from.x, to.x, e), mix(from.y, to.y, e), mix(zf, zt, e) + arc + CUBE / 2 + jump * 0.5);
      c.rotation.z = same ? e * Math.PI * 0.5 : -e * Math.PI * 0.5;
      const land = u < wait ? Math.sin((u / wait) * Math.PI) * 0.16 * (m.t > 0.001 ? 1 : 0) : -Math.sin(Math.PI * v) * 0.1;
      c.scale.set(1 + land * 0.6, 1 + land * 0.6, 1 - land);
    }
    if (eyes.current) eyes.current.scale.y = m.t > 0.4 && m.t % 2 > 1.1 && m.t % 2 < 1.22 ? 0.15 : 1;
  });

  return (
    <IconMotion seed={41} float={0.05} sway={0.07}>
      {/* lean the page back so its face and its depth both show */}
      <group rotation={[-0.98, 0.1, 0.34]} position={[0, -0.2, 0]} scale={1.06}>
        {[2, 1].map((k) => (
          <mesh key={k} geometry={page.under} position={[k * 0.035, -k * 0.045, -0.06 - k * 0.145]} rotation={[0, 0, -k * 0.03]}>
            <Skin kind={p.material} c={p.pad} solid />
          </mesh>
        ))}
        <mesh geometry={page.top} position={[0, 0, -0.06]}>
          <Skin kind={p.material} c={p.page} />
        </mesh>
        <mesh geometry={ear} position={[W / 2 - 0.37, H / 2 - 0.37, TOP - 0.01]}>
          <Skin kind={p.material} c={p.pad} solid />
        </mesh>

        {/* the question: flat, low strips of different lengths */}
        {([[-0.14, 0.78, 1.02], [-0.3, 0.5, 0.7]] as const).map(([x, y, w]) => (
          <RoundedBox key={y} args={[w, 0.14, 0.05]} radius={0.024} smoothness={4} position={[x, y, TOP + 0.01]}>
            <Skin kind={p.material} c={p.lines} solid />
          </RoundedBox>
        ))}
        <RoundedBox args={[0.14, 0.14, 0.05]} radius={0.024} smoothness={4} position={[0.22, 0.5, TOP + 0.01]}>
          <Skin kind={p.material} c={p.lines} solid />
        </RoundedBox>

        {/* the answer: bricks standing on the page */}
        {BRICKS.map((b, i) => (
          <group key={i} ref={(el) => void (bricks.current[i] = el)} position={[b.x, b.y, TOP]}>
            <RoundedBox args={[b.w, 0.38, b.h]} radius={0.05} smoothness={3} position={[0, 0, b.h / 2]}>
              <Skin kind={p.material} c={p.bricks} />
            </RoundedBox>
          </group>
        ))}

        {/* the dot */}
        <group ref={cube} position={[STOPS[0].x, STOPS[0].y, TOP + STOPS[0].h + CUBE / 2]}>
          <RoundedBox args={[CUBE, CUBE, CUBE]} radius={0.055} smoothness={3}>
            <Skin kind={p.material === 'glass' ? 'glossy' : p.material} c={p.cube} solid />
          </RoundedBox>
          {p.face && (
            <group ref={eyes} position={[0, 0, CUBE / 2 + 0.004]}>
              {[-0.075, 0.075].map((x) => (
                <mesh key={x} position={[x, 0, 0]} scale={[1, 1.5, 0.35]}>
                  <sphereGeometry args={[0.032, 20, 20]} />
                  <meshStandardMaterial color="#13244A" roughness={0.3} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      </group>
    </IconMotion>
  );
}
