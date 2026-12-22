import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Event Ticket',
  description: 'The Sala Live hero: a chunky admission ticket with notched ends, an arch emblem and a perforated stub with a glowing LIVE gem. The stub breathes on its perforation, tears open on hover, and the ticket flips when clicked.',
  tags: ['ticket', 'event', 'webinar', 'registration', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  body: color('Ticket').default('#6C58EA'),
  stub: color('Stub').default('#F49CBB'),
  emblem: color('Arch emblem').default('#F3EEFB'),
  gem: color('LIVE gem').default('#2EC4B6'),
  mood: select(['calm', 'live'], 'Mood').default('live'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', body: '#B9ACF7', stub: '#F7B9CF', emblem: '#5E4AE3' },
  gala: { material: 'metal', body: '#D8B66A', stub: '#E8D9B5', emblem: '#2A2116', gem: '#E3173E' },
  glass: { material: 'glass', body: '#CFC4F2', stub: '#F7C6D8', emblem: '#5E4AE3' },
  ultraviolet: { body: '#2A0B4A', stub: '#B026FF', emblem: '#FF2E88', gem: '#FFD600' },
  calm: { mood: 'calm', material: 'clay' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} sheen={0.3} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={0.6} ior={1.4} iridescence={0.35} attenuationColor={c} attenuationDistance={1.2} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

// Ticket geometry (world units): 2.6 × 1.3, perforation at PX.
const H = 0.65;
const OUTER_L = -1.3;
const OUTER_R = 1.3;
const PX = 0.62;
const GAP = 0.025;
const DEPTH = 0.16;

/**
 * One half of the ticket as a 2D outline: rounded outer corners, a big
 * half-round notch on the outer end, and half notches where the perforation
 * meets the top and bottom edges. Built in (u, y) with u running from the
 * outer end toward the perforation, then mirrored into x.
 */
function half(outer: number, inner: number) {
  const s = Math.sign(inner - outer);
  const L = Math.abs(inner - outer);
  const r = 0.14;
  const N = 0.22;
  const n = 0.12;
  const pts: [number, number][] = [];
  const arc = (cx: number, cy: number, rad: number, a0: number, a1: number, k = 14) => {
    for (let i = 0; i <= k; i++) {
      const a = a0 + ((a1 - a0) * i) / k;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
  };
  const a1 = Math.acos(-GAP / n);
  pts.push([r, -H]);
  arc(L + GAP, -H, n, Math.PI, a1, 10);
  arc(L + GAP, H, n, -a1, -Math.PI, 10);
  arc(r, H - r, r, Math.PI / 2, Math.PI, 6);
  arc(0, 0, N, Math.PI / 2, -Math.PI / 2, 18);
  arc(r, -H + r, r, Math.PI, Math.PI * 1.5, 6);
  const shape = new THREE.Shape(pts.map(([u, y]) => new THREE.Vector2(outer + s * u, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 5, curveSegments: 8 });
  g.translate(0, 0, -DEPTH / 2);
  return g;
}

function archGeom() {
  const w = 0.2;
  const s = new THREE.Shape();
  s.moveTo(-w, -0.3);
  s.lineTo(-w, 0.06);
  s.absarc(0, 0.06, w, Math.PI, 0, true);
  s.lineTo(w, -0.3);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 24 });
  return g;
}

export default function EventTicket(p: P) {
  const body = useMemo(() => half(OUTER_L, PX - GAP), []);
  // The stub is built around the hinge (perforation) so it can swing open.
  const stub = useMemo(() => {
    const g = half(OUTER_R, PX + GAP);
    g.translate(-PX, 0, 0);
    return g;
  }, []);
  const arch = useMemo(() => archGeom(), []);

  const flip = useRef<THREE.Group>(null);
  const hinge = useRef<THREE.Group>(null);
  const gemMat = useRef<THREE.MeshStandardMaterial>(null);
  const gemMesh = useRef<THREE.Mesh>(null);
  const live = p.mood === 'live';

  useLoop((m) => {
    // Stub breathes on its perforation; hover tears it open a little.
    if (hinge.current) hinge.current.rotation.y = -(0.07 + wave(m.t, live ? 2 : 1) * 0.07 + m.hover * 0.32);
    // LIVE gem: a heartbeat pulse (two blinks per loop when live).
    const pulse = Math.max(blink(m.t, 0.2, 0.06), live ? blink(m.t, 0.7, 0.06) : 0);
    if (gemMat.current) gemMat.current.emissiveIntensity = 0.6 + pulse * 2.4 + m.hover * 0.8;
    if (gemMesh.current) gemMesh.current.scale.setScalar(1 + pulse * 0.18 + Math.abs(pressBounce(m.pressAge)) * 0.4);
    // Click: one full flip.
    if (flip.current) {
      const a = m.pressAge;
      flip.current.rotation.y = Number.isFinite(a) && a < 0.9 ? ease.inOut(a / 0.9) * Math.PI * 2 : 0;
    }
  });

  const printMat = <meshStandardMaterial color={p.emblem} roughness={0.5} />;

  return (
    <IconMotion seed={41}>
      <group rotation={[0.18, -0.38, 0.1]} scale={1.12}>
        <group ref={flip}>
          {/* main body */}
          <mesh geometry={body} castShadow>
            <Surface kind={p.material} c={p.body} />
          </mesh>
          {/* raised arch emblem */}
          <mesh geometry={arch} position={[-0.72, 0.02, DEPTH / 2 + 0.04]}>
            <meshPhysicalMaterial color={p.emblem} roughness={0.35} clearcoat={0.6} />
          </mesh>
          {/* printed lines: title, date, seat */}
          <RoundedBox args={[0.62, 0.09, 0.03]} radius={0.04} smoothness={3} position={[0.0, 0.22, DEPTH / 2 + 0.05]}>
            {printMat}
          </RoundedBox>
          <RoundedBox args={[0.48, 0.07, 0.03]} radius={0.03} smoothness={3} position={[-0.07, 0.02, DEPTH / 2 + 0.05]}>
            {printMat}
          </RoundedBox>
          <RoundedBox args={[0.34, 0.07, 0.03]} radius={0.03} smoothness={3} position={[-0.14, -0.16, DEPTH / 2 + 0.05]}>
            {printMat}
          </RoundedBox>
          {/* perforation dots */}
          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={i} position={[PX, -0.42 + i * 0.14, DEPTH / 2 + 0.055]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.026, 0.026, 0.02, 12]} />
              <meshStandardMaterial color={p.emblem} roughness={0.6} />
            </mesh>
          ))}

          {/* stub, hinged at the perforation */}
          <group ref={hinge} position={[PX, 0, 0]}>
            <mesh geometry={stub} castShadow>
              <Surface kind={p.material} c={p.stub} />
            </mesh>
            {/* LIVE gem in a bezel */}
            <mesh position={[0.34, 0.12, DEPTH / 2 + 0.04]}>
              <torusGeometry args={[0.13, 0.035, 16, 40]} />
              <meshPhysicalMaterial color={p.emblem} roughness={0.3} clearcoat={1} />
            </mesh>
            <mesh ref={gemMesh} position={[0.34, 0.12, DEPTH / 2 + 0.05]}>
              <sphereGeometry args={[0.085, 32, 32]} />
              <meshStandardMaterial ref={gemMat} color={p.gem} emissive={p.gem} emissiveIntensity={0.8} roughness={0.2} />
            </mesh>
            <RoundedBox args={[0.3, 0.06, 0.03]} radius={0.025} smoothness={3} position={[0.34, -0.2, DEPTH / 2 + 0.05]}>
              {printMat}
            </RoundedBox>
            <RoundedBox args={[0.2, 0.06, 0.03]} radius={0.025} smoothness={3} position={[0.34, -0.32, DEPTH / 2 + 0.05]}>
              {printMat}
            </RoundedBox>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
