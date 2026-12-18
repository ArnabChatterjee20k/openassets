import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, ease, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Waymark Signpost',
  description:
    'Hero object for Waymark: a trail signpost on a mossy mound with three arrow boards, each lit by its own neon lane and a lantern on top. Boards swivel and neon flickers; hover fans the boards out, a click spins the top board.',
  tags: ['hero', 'signpost', 'route', 'proxy', '3d', 'neon'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  boardColor: color('Boards').default('#E3EDCF'),
  postColor: color('Post').default('#3D5E45'),
  moss: color('Moss mound').default('#3B7048'),
  lane1: color('Lane 1 neon').default('#B5E550'),
  lane2: color('Lane 2 neon').default('#FF9F43'),
  lane3: color('Lane 3 neon').default('#6FE3B4'),
  lantern: color('Lantern').default('#FFC65C'),
  mood: select(['calm', 'busy'], 'Mood').default('busy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', boardColor: '#18291F', postColor: '#0E1A14', moss: '#2E5A3A' },
  metal: { material: 'metal', boardColor: '#D5DAD0', postColor: '#8A938A', moss: '#5C6B5E', lane2: '#FFD27F' },
  glass: { material: 'glass', boardColor: '#DFF5E4', moss: '#3E7A52' },
  ultraviolet: { boardColor: '#F3E6FF', postColor: '#3A1460', moss: '#24003D', lane1: '#B026FF', lane2: '#FF2E88', lane3: '#FFD600', lantern: '#FF8CC2' },
  calm: { mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={0.6} ior={1.4} attenuationColor={c} attenuationDistance={1.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

const BOARD_H = 0.3;
const BOARD_D = 0.07;
const BEV = 0.03;

/** A blunt arrow board pointing along +x, starting behind the post. */
function useBoardGeometry(length: number) {
  return useMemo(() => {
    const h = BOARD_H / 2;
    const tip = 0.2;
    const s = new THREE.Shape();
    s.moveTo(-0.05, -h);
    s.lineTo(length - tip, -h);
    s.lineTo(length, 0);
    s.lineTo(length - tip, h);
    s.lineTo(-0.05, h);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: BOARD_D, bevelEnabled: true, bevelSize: BEV, bevelThickness: BEV, bevelSegments: 5, curveSegments: 4 });
    g.translate(0, 0, -BOARD_D / 2);
    return g;
  }, [length]);
}

/** Neon chevron strip, on both faces of a board so it reads at any yaw. */
function Neon({ length, c, matRef }: { length: number; c: string; matRef: (m: THREE.MeshStandardMaterial | null) => void }) {
  const z = BOARD_D / 2 + BEV + 0.004;
  const w = length * 0.62;
  return (
    <>
      {[z, -z].map((zz) => (
        <group key={zz} position={[0.12 + w / 2, 0, zz]}>
          <mesh>
            <boxGeometry args={[w, 0.075, 0.012]} />
            {/* dark base + pure emissive keeps the lane's hue instead of washing to white */}
            <meshStandardMaterial ref={matRef} color="#0B120D" emissive={c} emissiveIntensity={1} roughness={0.5} />
          </mesh>
          <mesh position={[w / 2 + 0.12, 0, 0]}>
            <sphereGeometry args={[0.05, 20, 20]} />
            <meshStandardMaterial color="#0B120D" emissive={c} emissiveIntensity={1.2} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </>
  );
}

const BOARDS = [
  { y: 0.62, yaw: -0.18, len: 1.05, lane: 'lane1' as const, phase: 0, flick: 0.3 },
  { y: 0.2, yaw: Math.PI + 0.22, len: 0.92, lane: 'lane2' as const, phase: 0.33, flick: 0.62 },
  { y: -0.22, yaw: 0.42, len: 0.82, lane: 'lane3' as const, phase: 0.66, flick: 0.86 },
];

export default function WaymarkSignpost(p: P) {
  const g0 = useBoardGeometry(BOARDS[0].len);
  const g1 = useBoardGeometry(BOARDS[1].len);
  const g2 = useBoardGeometry(BOARDS[2].len);
  const geos = [g0, g1, g2];

  const mound = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * (Math.PI / 2);
      // a soft dome rather than a flat plate
      pts.push(new THREE.Vector2(Math.cos(a) * 0.74 + 0.001, Math.pow(Math.sin(a), 0.8) * 0.36));
    }
    pts.unshift(new THREE.Vector2(0.001, 0));
    return new THREE.LatheGeometry(pts.reverse(), 48);
  }, []);

  const boards = useRef<(THREE.Group | null)[]>([]);
  const neon = useRef<THREE.MeshStandardMaterial[][]>([[], [], []]);
  const lanternMat = useRef<THREE.MeshStandardMaterial>(null);
  const lanternGlow = useRef<THREE.Mesh>(null);
  const busy = p.mood === 'busy';

  // Idle: boards swivel out of phase, each neon strip flickers once per loop,
  // the lantern breathes. Hover fans the boards out; a click spins the top board.
  useLoop((m) => {
    const amp = busy ? 0.26 : 0.1;
    boards.current.forEach((b, i) => {
      if (!b) return;
      const cfg = BOARDS[i];
      const fan = (i === 1 ? -1 : 1) * m.hover * 0.28 * (i === 2 ? 1.3 : 1);
      let yaw = cfg.yaw + wave(m.t, 1, cfg.phase) * amp + fan;
      if (i === 0 && m.pressAge < 0.9) yaw += ease.out(m.pressAge / 0.9) * Math.PI * 2;
      b.rotation.y = yaw;
      const f = flicker(m.t, cfg.flick) * (busy ? 1 : 0.5);
      const base = 1 + m.hover * 0.6 + (i === 0 ? Math.abs(pressBounce(m.pressAge)) * 1.5 : 0);
      neon.current[i].forEach((mat) => (mat.emissiveIntensity = base * (1 - f * 0.9)));
    });
    const breath = 0.5 + 0.5 * wave(m.t, 2);
    const kick = Math.abs(pressBounce(m.pressAge)) * 2;
    if (lanternMat.current) lanternMat.current.emissiveIntensity = 0.6 + breath * 0.5 + m.hover * 0.5 + kick;
    if (lanternGlow.current) lanternGlow.current.scale.setScalar(1 + breath * 0.12 + m.hover * 0.15 + kick * 0.05);
  });

  const laneColor = (k: 'lane1' | 'lane2' | 'lane3') => p[k];

  return (
    <IconMotion seed={41} float={0.05} sway={0.1}>
      <group position={[0, -0.05, 0]} rotation={[0, -0.25, 0]}>
        {/* mossy mound with two stones */}
        <mesh geometry={mound} position={[0, -1.16, 0]}>
          <Surface kind={p.material === 'glossy' ? 'glossy' : 'clay'} c={p.moss} />
        </mesh>
        <mesh position={[0.46, -0.9, 0.3]} scale={[1.2, 0.7, 1]}>
          <sphereGeometry args={[0.12, 24, 24]} />
          <meshPhysicalMaterial color="#B9C2AE" roughness={0.8} />
        </mesh>
        <mesh position={[-0.36, -0.88, 0.4]} scale={[1, 0.6, 0.9]}>
          <sphereGeometry args={[0.09, 24, 24]} />
          <meshPhysicalMaterial color="#9AA690" roughness={0.8} />
        </mesh>

        {/* post */}
        <mesh position={[0, -0.12, 0]}>
          <cylinderGeometry args={[0.085, 0.1, 2.0, 32]} />
          <Surface kind={p.material} c={p.postColor} />
        </mesh>

        {/* lantern on top: cap, glowing globe, base */}
        <group position={[0, 1.0, 0]}>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.13, 0.11, 0.06, 32]} />
            <Surface kind={p.material === 'glass' ? 'clay' : p.material} c={p.postColor} />
          </mesh>
          <mesh ref={lanternGlow} position={[0, 0.04, 0]}>
            <sphereGeometry args={[0.13, 32, 32]} />
            <meshStandardMaterial ref={lanternMat} color="#3A2A10" emissive={p.lantern} emissiveIntensity={0.9} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <coneGeometry args={[0.19, 0.14, 32]} />
            <Surface kind={p.material === 'glass' ? 'clay' : p.material} c={p.postColor} />
          </mesh>
        </group>

        {/* arrow boards, each with its own neon lane */}
        {BOARDS.map((b, i) => (
          <group key={i} ref={(el) => void (boards.current[i] = el)} position={[0, b.y, 0]} rotation={[0, b.yaw, 0]}>
            <mesh geometry={geos[i]}>
              <Surface kind={p.material} c={p.boardColor} />
            </mesh>
            <Neon
              length={b.len}
              c={laneColor(b.lane)}
              matRef={(mat) => {
                if (mat && !neon.current[i].includes(mat)) neon.current[i].push(mat);
              }}
            />
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
