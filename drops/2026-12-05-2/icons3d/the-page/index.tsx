import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'The Page',
  description:
    'Recto’s hero object: one thick sheet with ink lines, a yellow highlighter swipe, a dog-eared corner and a glowing pink caret, with a riso-blue pencil resting on it. A new line types itself in while the caret blinks; hover lifts the corner, a click flutters the page.',
  tags: ['notes', 'page', 'paper', '3d', 'hero', 'writing'],
};

export const schema = z.object({
  material: select(['paper', 'glossy', 'metal', 'glass'], 'Material').default('paper'),
  pageColor: color('Page').default('#F4EFE6'),
  inkColor: color('Ink lines').default('#1F2A6B'),
  caretColor: color('Caret').default('#FF48B0'),
  highlight: color('Highlighter').default('#FFE800'),
  pencilColor: color('Pencil').default('#0078BF'),
  pencil: select(['on', 'off'], 'Pencil').default('on'),
  mood: select(['calm', 'busy'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', pageColor: '#FFD3EA', inkColor: '#7A1450', caretColor: '#0078BF', pencilColor: '#FF48B0' },
  metal: { material: 'metal', pageColor: '#D9DCE2', inkColor: '#2A2F3A', caretColor: '#FF48B0', pencilColor: '#C9A45C', highlight: '#C9A45C' },
  glass: { material: 'glass', pageColor: '#DCEBF7', pencil: 'off' },
  'ink & gold': { pageColor: '#F3EDE2', inkColor: '#0D0D0F', caretColor: '#C9A45C', highlight: '#E8D9B5', pencilColor: '#1C1C20' },
  busy: { mood: 'busy', pencilColor: '#FF48B0', caretColor: '#0078BF' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} side={THREE.DoubleSide} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.42} metalness={1} side={THREE.DoubleSide} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={0.6} ior={1.4} iridescence={0.35} side={THREE.DoubleSide} />;
    default:
      // Paper: matte, with a sheen so the edges catch a soft light.
      return <meshPhysicalMaterial color={c} roughness={0.86} sheen={0.5} sheenRoughness={0.6} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  }
}

// Page: 1.5 × 1.9, centred, with the top-right corner cut for the dog-ear.
const W = 1.5, H = 1.9, D = 0.07, EAR = 0.42;
const L = -W / 2, R = W / 2, T = H / 2, B = -H / 2;
/** The page's real front surface (extrude depth + bevel thickness). */
const FRONT = D + 0.02;

const LINES: { y: number; to: number; h?: number }[] = [
  { y: 0.6, to: 0.05, h: 0.08 }, // heading
  { y: 0.3, to: 0.5 },
  { y: 0.06, to: 0.44 },
  { y: -0.18, to: 0.52 },
];
const TYPE_Y = -0.42;
const TYPE_FROM = L + 0.2;
const TYPE_TO = 0.4;

export default function ThePage(p: P) {
  const page = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(L, B);
    s.lineTo(R, B);
    s.lineTo(R, T - EAR);
    s.lineTo(R - EAR, T);
    s.lineTo(L, T);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 8, steps: 1 });
  }, []);

  const flapGeo = useMemo(() => {
    const k = EAR / Math.SQRT2;
    const s = new THREE.Shape();
    s.moveTo(-k, 0);
    s.lineTo(k, 0);
    s.lineTo(0, -k);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 3 });
  }, []);

  const caret = useRef<THREE.Mesh>(null);
  const typing = useRef<THREE.Mesh>(null);
  const flap = useRef<THREE.Group>(null);
  const sheet = useRef<THREE.Group>(null);
  const busy = p.mood === 'busy';

  // Idle: a new line types itself in, the caret rides its end and blinks
  // between bursts; the dog-ear breathes. Hover lifts the corner; a click
  // flutters the sheet and flashes the caret.
  useLoop((m) => {
    const u = cycle(m.t, busy ? 2 : 1, 0.55);
    // type for 70% of the cycle, then rest with the caret blinking
    const typed = Math.min(1, u / 0.7);
    const len = Math.max(0.001, (TYPE_TO - TYPE_FROM) * typed);
    if (typing.current) {
      typing.current.scale.x = len;
      typing.current.position.x = TYPE_FROM + len / 2;
    }
    if (caret.current) {
      caret.current.position.x = TYPE_FROM + len + 0.05;
      const resting = u > 0.7;
      const on = resting ? (wave(m.t, busy ? 8 : 4) > -0.2 ? 1 : 0.15) : 1;
      const flash = Math.abs(pressBounce(m.pressAge)) * 3;
      (caret.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + on * 1.6 + flash + m.hover * 0.5;
      caret.current.scale.y = 1 + flash * 0.15;
    }
    if (flap.current) flap.current.rotation.x = -(0.16 + (wave(m.t, 1) * 0.5 + 0.5) * 0.14 + m.hover * 0.75 + Math.abs(pressBounce(m.pressAge)) * 0.6);
    if (sheet.current) {
      sheet.current.rotation.y = pressBounce(m.pressAge) * 0.35;
      sheet.current.rotation.x = wave(m.t, 2, 0.1) * (busy ? 0.03 : 0.015);
    }
  });

  const glass = p.material === 'glass';

  return (
    <IconMotion seed={42}>
      <group rotation={[-0.32, 0.38, 0.06]} position={[0, 0.08, 0]} scale={1.08}>
        <group ref={sheet}>
          {/* a second sheet underneath, slipped out of register like a riso print */}
          <mesh geometry={page} position={[-0.08, -0.07, -0.12]} rotation={[0, 0, 0.04]}>
            <meshPhysicalMaterial color={p.pencilColor} roughness={0.8} transparent opacity={glass ? 0.25 : 0.55} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={page}>
            <Surface kind={p.material} c={p.pageColor} />
          </mesh>
          {/* highlighter swipe */}
          <mesh position={[-0.06, 0.3, FRONT + 0.012]} rotation={[0, 0, 0.015]}>
            <planeGeometry args={[1.22, 0.17]} />
            <meshStandardMaterial color={p.highlight} roughness={0.6} transparent opacity={0.9} />
          </mesh>

          {LINES.map((l, i) => (
            <RoundedBox key={i} args={[l.to - (L + 0.2), l.h ?? 0.055, 0.03]} radius={0.012} smoothness={2} position={[(L + 0.2 + l.to) / 2, l.y, FRONT + 0.03]}>
              <meshStandardMaterial color={p.inkColor} roughness={0.55} />
            </RoundedBox>
          ))}

          {/* the line being typed (unit width, scaled in x) */}
          <mesh ref={typing} position={[TYPE_FROM + 0.3, TYPE_Y, FRONT + 0.03]}>
            <boxGeometry args={[1, 0.055, 0.03]} />
            <meshStandardMaterial color={p.inkColor} roughness={0.55} />
          </mesh>
          <mesh ref={caret} position={[TYPE_FROM + 0.65, TYPE_Y + 0.025, FRONT + 0.05]}>
            <boxGeometry args={[0.06, 0.28, 0.05]} />
            <meshStandardMaterial color={p.caretColor} emissive={p.caretColor} emissiveIntensity={1.6} roughness={0.3} toneMapped={false} />
          </mesh>

          {/* dog-ear flap hinged on the diagonal of the cut corner */}
          <group position={[R - EAR / 2, T - EAR / 2, FRONT + 0.012]} rotation={[0, 0, -Math.PI / 4]}>
            <group ref={flap}>
              <mesh geometry={flapGeo}>
                <meshPhysicalMaterial color={new THREE.Color(p.pageColor).multiplyScalar(0.88)} roughness={0.8} sheen={0.4} sheenColor="#ffffff" />
              </mesh>
            </group>
          </group>

          {p.pencil === 'on' && <Pencil c={p.pencilColor} eraser={p.caretColor} />}
        </group>
      </group>
    </IconMotion>
  );
}

/** Hexagonal pencil resting across the lower-right of the page. */
function Pencil({ c, eraser }: { c: string; eraser: string }) {
  return (
    <group position={[0.12, -0.8, 0.2]} rotation={[0.1, 0.25, 1.42]}>
      <mesh>
        <cylinderGeometry args={[0.075, 0.075, 1.25, 6]} />
        <meshPhysicalMaterial color={c} roughness={0.35} clearcoat={0.8} />
      </mesh>
      {/* sharpened wood + graphite */}
      <mesh position={[0, -0.74, 0]}>
        <cylinderGeometry args={[0.075, 0.018, 0.24, 6]} />
        <meshStandardMaterial color="#E8C79A" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.88, 0]}>
        <coneGeometry args={[0.02, 0.06, 12]} />
        <meshStandardMaterial color="#2B2B33" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* ferrule + eraser */}
      <mesh position={[0, 0.69, 0]}>
        <cylinderGeometry args={[0.079, 0.079, 0.13, 24]} />
        <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.81, 0]}>
        <capsuleGeometry args={[0.074, 0.08, 6, 16]} />
        <meshPhysicalMaterial color={eraser} roughness={0.6} sheen={0.3} />
      </mesh>
    </group>
  );
}
