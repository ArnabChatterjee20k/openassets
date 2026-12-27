import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, clamp, cycle, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Clam Ring Box',
  description: 'A scallop-shell ring box with a pearl ring on a velvet cushion. The lid breathes and the pearl glows; hover opens it wider, a click snaps it shut and open again.',
  tags: ['wedding', 'ring box', 'pearl', 'shell', 'engagement', '3d'],
};

export const schema = z.object({
  material: select(['glossy', 'clay', 'metal', 'glass'], 'Shell material').default('glossy'),
  shell: color('Shell').default('#1F8FB8'),
  inside: color('Inside').default('#3FC4BE'),
  cushion: color('Cushion').default('#FF7A59'),
  band: color('Ring').default('#F2C98A'),
  pearl: color('Pearl light').default('#2EF2C4'),
  mood: select(['calm', 'giddy'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  blush: { material: 'clay', shell: '#FFB8A6', inside: '#E5735F', cushion: '#7A2348', band: '#F6D9A8', pearl: '#FFB3C7' },
  gold: { material: 'metal', shell: '#D9B26A', inside: '#B87A35', cushion: '#6B1428', band: '#E9ECF2', pearl: '#FFE2B0' },
  glass: { material: 'glass', shell: '#6FEBDD', inside: '#2FC9C4', cushion: '#1B7FA6', band: '#DDE6EC', pearl: '#2EF2C4' },
  lilac: { shell: '#B9A9FF', inside: '#6A55D9', cushion: '#2EC4B6', band: '#F2D6A0', pearl: '#F9B8D4', mood: 'giddy' },
  midnight: { shell: '#0F4A61', inside: '#12303D', cushion: '#FF7A59', band: '#E8EEF2', pearl: '#2EF2C4', mood: 'giddy' },
};

type P = z.infer<typeof schema>;

const RIBS = 9;
const R = 1.16;
const DOME = 0.5;
const THICK = 0.085;
const REST = 1.82; // lid angle at rest, radians

/**
 * One scallop valve, hinge at the origin, fanning toward +z and domed toward +y.
 * `outer` is the ribbed outside with its rolled lip, otherwise the lining.
 */
function valve(outer: boolean) {
  const NA = 126;
  const NT = 24;
  const LIP = 6;
  const rows = outer ? NT + LIP : NT;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const t = Math.min(1, 0.05 + 0.95 * (Math.min(j, NT) / NT));
    // The lip turns half a circle round the edge.
    const roll = j <= NT ? 0 : ((j - NT) / LIP) * Math.PI;
    for (let i = 0; i <= NA; i++) {
      const s = i / NA;
      const a = 0.07 + s * (Math.PI - 0.14);
      const rib = Math.cos((s * RIBS + 0.5) * Math.PI * 2);
      const edge = Math.min(1, Math.min(s, 1 - s) / 0.07);
      const th = (THICK / 2) * Math.sqrt(edge);
      const r = R * (0.82 + 0.18 * Math.sin(a) ** 1.2) * (1 + 0.028 * rib * t * t);
      const dome = DOME * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9) ** 0.78) ** 0.72 * Math.sin(a) ** 0.55;
      const flute = 0.036 * rib * t ** 0.8 * edge;
      const up = outer ? Math.cos(roll) * th : -th;
      const rr = r * t + (outer ? Math.sin(roll) * th : 0);
      pos.push(-Math.cos(a) * rr, (Number.isFinite(dome) ? dome : 0) + flute + up, Math.sin(a) * rr);
    }
  }
  const w = NA + 1;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < NA; i++) {
      const k = j * w + i;
      idx.push(k, k + 1, k + w, k + 1, k + w + 1, k + w);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" side={THREE.DoubleSide} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.15} side={THREE.DoubleSide} />;
    case 'glass':
      // Translucent rather than `transmission`, which re-renders the scene per shell and crawls on weak GPUs.
      return <meshStandardMaterial color={c} roughness={0.06} metalness={0.1} envMapIntensity={1.7} transparent opacity={0.42} depthWrite={false} side={THREE.DoubleSide} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.24} clearcoat={1} clearcoatRoughness={0.1} side={THREE.DoubleSide} />;
  }
}

export default function ClamRingBox(p: P) {
  const outside = useMemo(() => valve(true), []);
  const lining = useMemo(() => valve(false), []);
  const lid = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const pearl = useRef<THREE.MeshPhysicalMaterial>(null);
  const linings = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const bubbles = useRef<(THREE.Mesh | null)[]>([]);
  const giddy = p.mood === 'giddy';

  useLoop((m) => {
    // The lid breathes, and dips once a loop as if it were about to speak.
    const chat = blink(m.t, 0.5, 0.13) * 0.34 + (giddy ? blink(m.t, 0.68, 0.07) * 0.3 + blink(m.t, 0.82, 0.07) * 0.3 : 0);
    // Click: snaps shut, holds a moment, springs open.
    const age = m.pressAge;
    const shut = age < 0.18 ? age / 0.18 : age < 0.42 ? 1 : age < 0.85 ? 1 - (age - 0.42) / 0.43 : 0;
    const k = clamp(shut * shut * (3 - 2 * shut));
    if (lid.current) lid.current.rotation.x = -((REST + wave(m.t, 1) * 0.06 - chat + m.hover * 0.16) * (1 - k * 0.98));
    // The cushion is sprung, so the ring ducks out of the lid's way.
    if (ring.current) {
      ring.current.scale.setScalar(1 - k * 0.72);
      ring.current.rotation.y = 0.34 + wave(m.t, 1, 0) * 0.22;
    }
    const glow = 0.42 + (0.5 + 0.5 * wave(m.t, 2, -0.25)) * 0.5 + m.hover * 0.45 + blink(m.t, 0.2, 0.05) * 0.8;
    if (pearl.current) pearl.current.emissiveIntensity = glow;
    linings.current.forEach((l) => l && (l.emissiveIntensity = glow * 0.2));
    bubbles.current.forEach((b, i) => {
      if (!b) return;
      const u = cycle(m.t, 1, [0.38, 0.72, 0.05][i]);
      b.position.set([-0.42, 0.5, 0.3][i] + Math.sin(u * 9 + i) * 0.05, 0.05 + u * 1.45, 0.42);
      b.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * u) ** 0.6) * (1 - k));
    });
  });

  // Nacre: kept deeper than the pearl so the pearl is the brightest thing in the box.
  const nacre = (i: number) => (
    <mesh geometry={lining}>
      <meshStandardMaterial ref={(el) => void (linings.current[i] = el)} color={p.inside} emissive={p.pearl} emissiveIntensity={0.1} roughness={0.26} metalness={0.15} transparent={p.material === 'glass'} opacity={p.material === 'glass' ? 0.5 : 1} depthWrite={p.material !== 'glass'} side={THREE.DoubleSide} />
    </mesh>
  );

  return (
    <IconMotion seed={27} float={0.05}>
      <group position={[0, -0.44, 0]} scale={1.2}>
        {/* lower valve, dome down */}
        <group position={[0, 0, -0.62]} scale={[1, -1, 1]}>
          <mesh geometry={outside} castShadow>
            <Surface kind={p.material} c={p.shell} />
          </mesh>
          {nacre(0)}
        </group>
        {/* hinge */}
        <mesh position={[0, 0, -0.64]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.095, 0.62, 12, 32]} />
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.band} />
        </mesh>
        {/* lid */}
        <group ref={lid} position={[0, 0.02, -0.62]} rotation={[-REST, 0, 0]}>
          <mesh geometry={outside} castShadow>
            <Surface kind={p.material} c={p.shell} />
          </mesh>
          {nacre(1)}
        </group>
        {/* velvet cushion with a slot */}
        <mesh position={[0, -0.05, -0.02]} scale={[0.68, 0.2, 0.42]}>
          <sphereGeometry args={[1, 64, 40]} />
          <meshPhysicalMaterial color={p.cushion} roughness={0.9} sheen={0.3} sheenRoughness={0.4} sheenColor={p.cushion} />
        </mesh>
        {/* ring */}
        <group ref={ring} position={[0, 0.1, 0]} rotation={[0, 0.34, 0]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <torusGeometry args={[0.27, 0.052, 28, 72]} />
            <meshStandardMaterial color={p.band} metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.13, 0.055, 0.1, 40]} />
            <meshStandardMaterial color={p.band} metalness={1} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow>
            <sphereGeometry args={[0.19, 56, 56]} />
            <meshPhysicalMaterial ref={pearl} color="#F4FFFC" emissive={p.pearl} emissiveIntensity={0.55} roughness={0.16} clearcoat={1} clearcoatRoughness={0.05} />
          </mesh>
          {[0.25, 0.75, 1.25, 1.75].map((a) => (
            <mesh key={a} position={[Math.cos(a * Math.PI) * 0.14, 0.63, Math.sin(a * Math.PI) * 0.14]} rotation={[Math.sin(a * Math.PI) * 0.42, 0, -Math.cos(a * Math.PI) * 0.42]}>
              <capsuleGeometry args={[0.018, 0.12, 6, 12]} />
              <meshStandardMaterial color={p.band} metalness={1} roughness={0.22} />
            </mesh>
          ))}
        </group>
        {[0.06, 0.045, 0.034].map((r, i) => (
          <mesh key={r} ref={(el) => void (bubbles.current[i] = el)}>
            <sphereGeometry args={[r, 24, 24]} />
            <meshStandardMaterial color="#ffffff" emissive={p.pearl} emissiveIntensity={0.35} roughness={0.08} transparent opacity={0.7} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
