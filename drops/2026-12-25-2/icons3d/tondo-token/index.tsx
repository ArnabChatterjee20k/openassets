import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, clamp, cycle, ease, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Tondo Token',
  description: 'A thick token whose face is a round artwork in four inlaid quarters. The face clicks round a quarter turn at a time; hover lifts the tiles, click flips the coin.',
  tags: ['token', 'coin', 'crypto', 'web3', 'mint', 'bauhaus', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass'], 'Material').default('clay'),
  rim: color('Rim').default('#F2A900'),
  red: color('Quarter 1').default('#D9381E'),
  blue: color('Quarter 2').default('#1D4E9E'),
  dark: color('Quarter 3').default('#1B1A1A'),
  paper: color('Paper').default('#F2EBDD'),
  stand: toggle('Stand').default(true),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', rim: '#D9381E', red: '#F2A900' },
  metal: { material: 'metal', rim: '#E0B24E', red: '#C96A4F', blue: '#7F97BD', dark: '#5B5550', paper: '#EDE6D8' },
  glass: { material: 'glass', rim: '#FFC933', red: '#F0553A', blue: '#3E7BE0', dark: '#2A2F45' },
  riso: { rim: '#FFE800', red: '#FF48B0', blue: '#0078BF', dark: '#1F2A6B', paper: '#F4EFE6' },
  'coin-only': { stand: false, mood: 'calm', rim: '#E9B44C', red: '#D96C3D', blue: '#2C7873', dark: '#2E2A24', paper: '#F4E9D8' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
  if (kind === 'metal') return <meshStandardMaterial color={c} roughness={0.34} metalness={1} envMapIntensity={1.15} />;
  if (kind === 'glass') return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.55} thickness={0.4} ior={1.3} attenuationColor={c} attenuationDistance={2.5} clearcoat={1} />;
  return <meshPhysicalMaterial color={c} roughness={0.55} sheen={0.08} sheenColor={c} emissive={c} emissiveIntensity={0.12} envMapIntensity={0.45} />;
}

const R = 0.93; // radius of the artwork
const GAP = 0.02; // seam between quarters

const slab = (s: THREE.Shape, depth: number, bevel = 0.018) => {
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 48 });
  g.translate(0, 0, bevel);
  return g;
};
/** Quarter disc with its corner at the origin, filling +x +y. */
const quarter = (r: number, inset = 0) => {
  const s = new THREE.Shape();
  s.moveTo(inset, inset);
  s.lineTo(Math.sqrt(r * r - inset * inset), inset);
  s.absarc(0, 0, r, Math.asin(inset / r), Math.PI / 2 - Math.asin(inset / r), false);
  s.closePath();
  return s;
};
const disc = (r: number) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, 0, Math.PI * 2, false);
  return s;
};

export default function TondoToken(p: P) {
  const geo = useMemo(() => {
    // Rim: a lathed ring with a raised lip on both faces and a soft outer edge.
    const profile = [[0.955, -0.15], [0.965, -0.2], [0.985, -0.215], [1.1, -0.215], [1.125, -0.2], [1.135, -0.17], [1.135, 0.17], [1.125, 0.2], [1.1, 0.215], [0.985, 0.215], [0.965, 0.2], [0.955, 0.15]].map(([x, y]) => new THREE.Vector2(x, y));
    const rim = new THREE.LatheGeometry(profile, 128);
    rim.rotateX(Math.PI / 2);
    // Stripes for quarter 3: three bars trimmed to the disc.
    const bars = [0.14, 0.38, 0.62].map((y) => {
      const s = new THREE.Shape();
      const x1 = Math.sqrt((R - 0.05) ** 2 - (y + 0.11) ** 2);
      const x0 = Math.sqrt((R - 0.05) ** 2 - y ** 2);
      s.moveTo(0.06, y);
      s.lineTo(x0, y);
      s.absarc(0, 0, R - 0.05, Math.asin(y / (R - 0.05)), Math.asin((y + 0.11) / (R - 0.05)), false);
      s.lineTo(x1, y + 0.11);
      s.lineTo(0.06, y + 0.11);
      s.closePath();
      return slab(s, 0.03, 0.01);
    });
    // Milled edge as one mesh: a finely scalloped ring.
    const edge = new THREE.Shape();
    const teeth = 110, steps = teeth * 4;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const r = 1.145 + 0.009 * Math.sin(a * teeth);
      if (i) edge.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else edge.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const hole = new THREE.Path();
    hole.absarc(0, 0, 1.1, 0, Math.PI * 2, true);
    edge.holes.push(hole);
    const milled = new THREE.ExtrudeGeometry(edge, { depth: 0.29, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 64 });
    milled.translate(0, 0, -0.145);
    return { milled, rim, tile: slab(quarter(R - 0.02, GAP), 0.1), small: slab(quarter(0.52, GAP + 0.03), 0.05), dot: slab(disc(0.2), 0.05), bars };
  }, []);

  const coin = useRef<THREE.Group>(null);
  const face = useRef<THREE.Group>(null);
  const tiles = useRef<(THREE.Group | null)[]>([]);
  const ball = useRef<THREE.Mesh>(null);

  // Four quarter turns per loop, each one a quick click with a settle, so the
  // face is back where it began at t = 4 s. Tiles hop as the face lands.
  useLoop((m) => {
    const steps = 4;
    const at = cycle(m.t, 1) * steps;
    const i = Math.floor(at);
    const u = at - i;
    const turn = i + ease.backOut(clamp((u - 0.25) / 0.45));
    if (face.current) face.current.rotation.z = (-turn * Math.PI) / 2;
    tiles.current.forEach((g, k) => {
      if (!g) return;
      const hop = Math.sin(Math.PI * clamp((u - 0.2 - k * 0.04) / 0.5));
      g.position.z = 0.09 + hop * (p.mood === 'lively' ? 0.13 : 0.03) + m.hover * 0.12 + Math.abs(pressBounce(m.pressAge)) * 0.1;
    });
    if (coin.current) {
      const flip = Number.isFinite(m.pressAge) ? ease.outSoft(clamp(m.pressAge / 1.1)) : 0;
      coin.current.rotation.y = flip * Math.PI * 2;
      coin.current.position.y = Math.sin(Math.PI * clamp(m.pressAge / 0.7)) * (Number.isFinite(m.pressAge) ? 0.35 : 0);
    }
    if (ball.current) ball.current.position.x = 0.98 + Math.sin((m.t / 4) * Math.PI * 4) * 0.05;
  });

  const solid = p.material === 'glass' ? 'glossy' : p.material;
  const quarters = [
    { c: p.red, deco: <mesh geometry={geo.small} position={[0, 0, 0.12]}><Surface kind={solid} c={p.paper} /></mesh> },
    { c: p.paper, deco: <mesh geometry={geo.dot} position={[0.37, 0.37, 0.12]}><Surface kind={solid} c={p.red} /></mesh> },
    { c: p.blue, deco: geo.bars.map((g, i) => <mesh key={i} geometry={g} position={[0, 0, 0.125]}><Surface kind={solid} c={p.paper} /></mesh>) },
    { c: p.dark, deco: <mesh geometry={geo.small} position={[0, 0, 0.12]}><Surface kind={solid} c={p.rim} /></mesh> },
  ];

  return (
    <IconMotion seed={25} float={0.03} sway={0.12}>
      <group position={[0, p.stand ? 0.22 : 0, 0]} scale={p.stand ? 0.98 : 1.12} rotation={[0, -0.12, 0]}>
        <group ref={coin}>
          <mesh geometry={geo.rim} castShadow><Surface kind={p.material} c={p.rim} /></mesh>
          <mesh geometry={geo.milled}><Surface kind={solid} c={p.rim} /></mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.97, 0.97, 0.18, 96]} /><Surface kind={solid} c={p.dark} /></mesh>
          {/* Artwork, on both faces */}
          <group ref={face}>
            {quarters.map((q, i) => (
              <group key={i} rotation={[0, 0, Math.PI / 2 - (i * Math.PI) / 2]}>
                <group ref={(el) => void (tiles.current[i] = el)} position={[0, 0, 0.09]}>
                  <mesh geometry={geo.tile} castShadow><Surface kind={p.material} c={q.c} /></mesh>
                  {q.deco}
                </group>
              </group>
            ))}
          </group>
          <group rotation={[0, Math.PI, 0]}>
            {quarters.map((q, i) => (
              <group key={i} rotation={[0, 0, Math.PI / 2 - (i * Math.PI) / 2]} position={[0, 0, 0.09]}>
                <mesh geometry={geo.tile}><Surface kind={p.material} c={q.c} /></mesh>
              </group>
            ))}
          </group>
        </group>

        {/* Stand: a slab, two chocks that hold the coin, and a ball that rolls */}
        {p.stand && (
          <group position={[0, -1.265, 0]}>
            <RoundedBox args={[2.5, 0.2, 1]} radius={0.05} smoothness={5} position={[0, 0, 0]} castShadow><Surface kind={solid} c={p.paper} /></RoundedBox>
            <mesh position={[-0.62, 0.23, 0]} rotation={[0, 0, 0]} castShadow><boxGeometry args={[0.26, 0.28, 0.56]} /><Surface kind={solid} c={p.blue} /></mesh>
            <mesh position={[0.62, 0.23, 0]} castShadow><boxGeometry args={[0.26, 0.28, 0.56]} /><Surface kind={solid} c={p.dark} /></mesh>
            <mesh ref={ball} position={[0.98, 0.25, 0.22]} castShadow><sphereGeometry args={[0.15, 48, 48]} /><Surface kind={solid} c={p.red} /></mesh>
          </group>
        )}
      </group>
    </IconMotion>
  );
}
