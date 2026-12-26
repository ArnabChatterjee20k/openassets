import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, clamp, cycle, ease, mix, pressBounce, rand, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Donation Jar',
  description:
    'The campaign hero: a glass jar of coins with a heart-shaped tree growing out of it. A coin flips in and the heart beats when it lands; hover lifts the coins, a click makes everything jump.',
  tags: ['donation', 'jar', 'coins', 'heart', 'tree', 'charity', 'nonprofit', '3d'],
};

export const schema = z.object({
  material: select(['glossy', 'clay', 'metal', 'glass'], 'Material').default('glossy'),
  jar: color('Jar').default('#CFEBD6'),
  crown: color('Heart crown').default('#B5E550'),
  trunk: color('Trunk').default('#7A4E32'),
  coin: color('Coins').default('#FF9F43'),
  band: color('Label').default('#2F6B47'),
  coins: num(8, 26, 1, 'Coins in the jar').default(20),
  mood: select(['calm', 'giving'], 'Mood').default('giving'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', crown: '#4E8A5B', coin: '#F2B544', band: '#FF9F43' },
  gilded: { material: 'metal', jar: '#E9DCC0', crown: '#E0B65A', trunk: '#8A5A2E', coin: '#F0C46A', band: '#6B4A22' },
  glass: { material: 'glass', jar: '#CDE8F2', crown: '#8FE0A8', trunk: '#5B7F6A', coin: '#FFB765', band: '#1B7FA6' },
  valentine: { jar: '#FFDCE4', crown: '#FF4F6D', trunk: '#6B2B3A', coin: '#FFB627', band: '#7B2CBF' },
  'just-started': { mood: 'calm', coins: 9, crown: '#8CCB5E' },
};

type P = z.infer<typeof schema>;

function Mat({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.32} metalness={0.9} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.6} thickness={0.6} ior={1.4} clearcoat={1} attenuationColor={c} attenuationDistance={1.2} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.24} clearcoat={1} clearcoatRoughness={0.1} />;
  }
}

function heartShape(s: number) {
  const h = new THREE.Shape();
  h.moveTo(0, -0.95 * s);
  h.bezierCurveTo(-0.3 * s, -0.55 * s, -1.05 * s, -0.2 * s, -1.02 * s, 0.32 * s);
  h.bezierCurveTo(-1.0 * s, 0.78 * s, -0.36 * s, 0.98 * s, 0, 0.46 * s);
  h.bezierCurveTo(0.36 * s, 0.98 * s, 1.0 * s, 0.78 * s, 1.02 * s, 0.32 * s);
  h.bezierCurveTo(1.05 * s, -0.2 * s, 0.3 * s, -0.55 * s, 0, -0.95 * s);
  return h;
}

/** Jar wall as one closed profile: outside up, over the lip, inside down. */
function jarGeometry() {
  const out: [number, number][] = [[0, -0.92], [0.58, -0.92], [0.72, -0.86], [0.79, -0.74], [0.8, -0.5], [0.8, 0.05], [0.77, 0.2], [0.66, 0.32], [0.61, 0.38], [0.61, 0.44]];
  const lip: [number, number][] = [[0.68, 0.46], [0.7, 0.51], [0.68, 0.56], [0.62, 0.58], [0.56, 0.55]];
  const inn: [number, number][] = [[0.55, 0.4], [0.6, 0.3], [0.7, 0.18], [0.73, 0.04], [0.73, -0.5], [0.72, -0.72], [0.64, -0.82], [0, -0.84]];
  return new THREE.LatheGeometry([...out, ...lip, ...inn].map(([x, y]) => new THREE.Vector2(x, y)), 96);
}

const FLOOR = -0.71;
const COIN_R = 0.235;

/** Coins settle in rings of six, each layer turned and tipped a little. */
const PILE = Array.from({ length: 26 }, (_, i) => {
  const layer = Math.floor(i / 6);
  const a = (i % 6) * (Math.PI / 3) + layer * 0.55 + Math.PI / 6;
  const r = layer > 3 ? 0.24 : 0.44;
  return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: FLOOR + layer * 0.14 + rand(i) * 0.05, rx: layer ? 0.2 + rand(i + 40) * 0.5 : 0.12, rz: (rand(i + 80) - 0.5) * (layer ? 0.7 : 0.2) };
});

/** Coin blank with a raised rim on both faces, in one piece. */
function coinGeometry() {
  const face: [number, number][] = [[0.001, 0.026], [COIN_R - 0.055, 0.026], [COIN_R - 0.044, 0.04], [COIN_R - 0.014, 0.042], [COIN_R, 0.03]];
  const pts = [...face.map(([x, y]) => new THREE.Vector2(x, -y)), ...[...face].reverse().map(([x, y]) => new THREE.Vector2(x, y))];
  return new THREE.LatheGeometry(pts, 36);
}

/** Two draws per coin: the pile is big, so each coin stays cheap. The heart runs right through. */
function Coin({ p, blank, heart }: { p: P; blank: THREE.BufferGeometry; heart: THREE.BufferGeometry }) {
  const metal = p.material === 'metal' ? 0.85 : 0.1;
  const rough = p.material === 'clay' ? 0.7 : 0.3;
  return (
    <group>
      <mesh geometry={blank}>
        <meshStandardMaterial color={p.coin} metalness={metal} roughness={rough} />
      </mesh>
      <mesh geometry={heart}>
        <meshStandardMaterial color={p.band} metalness={metal} roughness={rough} />
      </mesh>
    </group>
  );
}

export default function DonationJar(p: P) {
  const jar = useMemo(jarGeometry, []);
  const crown = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(heartShape(0.6), { depth: 0.2, bevelEnabled: true, bevelSize: 0.13, bevelThickness: 0.16, bevelSegments: 12, curveSegments: 32 });
    g.translate(0, 0, -0.1);
    return g;
  }, []);
  const blank = useMemo(coinGeometry, []);
  const mini = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(heartShape(0.1), { depth: 0.066, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 6 });
    g.translate(0, 0, -0.033);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const badge = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(heartShape(0.2), { depth: 0.03, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 5, curveSegments: 20 });
    return g;
  }, []);
  // A slightly bowed trunk reads as grown, not machined.
  const trunk = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, -0.75, 0), new THREE.Vector3(-0.06, -0.2, 0), new THREE.Vector3(0.03, 0.3, 0), new THREE.Vector3(0, 0.85, 0)]), 48, 0.085, 20), []);

  // The trunk carries on across the crown and forks, which is what turns a heart into a tree.
  const limbs = useMemo(() => {
    const tube = (pts: [number, number, number][], r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 32, r, 16);
    return [
      tube([[0, -0.72, 0.1], [0.01, -0.5, 0.24], [0, -0.1, 0.27], [0, 0.2, 0.25]], 0.062),
      tube([[0, -0.36, 0.25], [-0.12, -0.2, 0.27], [-0.32, 0.06, 0.25]], 0.05),
      tube([[0, -0.14, 0.26], [0.12, 0.02, 0.27], [0.3, 0.22, 0.25]], 0.05),
    ];
  }, []);
  const tips: [number, number, number][] = [[0, 0.2, 0.25], [-0.32, 0.06, 0.25], [0.3, 0.22, 0.25]];

  const tree = useRef<THREE.Group>(null);
  const heart = useRef<THREE.Group>(null);
  const flyer = useRef<THREE.Group>(null);
  const pile = useRef<(THREE.Group | null)[]>([]);
  const drops = p.mood === 'giving' ? 2 : 1;

  useLoop((m) => {
    const u = cycle(m.t, drops);
    const jump = Math.abs(pressBounce(m.pressAge));
    // Flight: hang beside the crown, arc through the mouth, land, then a fresh coin grows in.
    if (flyer.current) {
      const f = clamp((u - 0.05) / 0.4);
      const back = ease.backOut(clamp((u - 0.66) / 0.24));
      const landed = u >= 0.45 && u < 0.66;
      const k = u < 0.66 ? f * f * (3 - 2 * f) : 0;
      flyer.current.position.set(mix(0.98, 0.3, Math.sin((k * Math.PI) / 2)), mix(0.98, -0.3, k * k) + Math.sin(k * Math.PI) * 0.34 + m.hover * 0.08 * (1 - k), mix(0.25, 0.3, k));
      flyer.current.rotation.set(1.15 + k * Math.PI * 2, 0, -0.35 + k * 0.35);
      flyer.current.scale.setScalar(Math.max(0.001, u < 0.45 ? 1 : landed ? 0 : back));
    }
    // Two beats after the coin lands, like a real heart.
    const beat = (at: number) => (u > at && u < at + 0.12 ? Math.sin(((u - at) / 0.12) * Math.PI) : 0);
    const land = beat(0.43) + beat(0.57) * 0.6;
    if (heart.current) heart.current.scale.setScalar(1 + land * 0.11 + jump * 0.16 + m.hover * 0.05 * (1 + wave(m.t, 4)));
    if (tree.current) tree.current.rotation.z = wave(m.t, 1) * 0.035 + pressBounce(m.pressAge) * 0.1;
    pile.current.forEach((c, i) => {
      if (!c) return;
      c.position.y = PILE[i].y + Math.max(0, land) * 0.07 * rand(i + 9) + (m.hover * 0.05 + jump * 0.22) * rand(i + 20);
    });
  });

  return (
    <IconMotion seed={0} float={0.05} sway={0.12}>
      <group position={[-0.06, -0.38, 0]} scale={0.98}>
        <group ref={tree} position={[0, 0, 0]}>
          <mesh geometry={trunk} castShadow>
            <Mat kind={p.material === 'glass' ? 'glossy' : p.material} c={p.trunk} />
          </mesh>
          <group ref={heart} position={[0, 1.28, 0]}>
            <mesh geometry={crown} castShadow>
              <Mat kind={p.material} c={p.crown} />
            </mesh>
            {limbs.map((g, i) => (
              <group key={i}>
                <mesh geometry={g}>
                  <Mat kind={p.material === 'glass' ? 'glossy' : p.material} c={p.trunk} />
                </mesh>
                <mesh position={tips[i]}>
                  <sphereGeometry args={[i ? 0.05 : 0.062, 20, 16]} />
                  <Mat kind={p.material === 'glass' ? 'glossy' : p.material} c={p.trunk} />
                </mesh>
              </group>
            ))}
          </group>
        </group>

        {PILE.slice(0, p.coins).map((c, i) => (
          <group key={i} ref={(el) => void (pile.current[i] = el)} position={[c.x, c.y, c.z]} rotation={[c.rx, 0, c.rz]}>
            <Coin p={p} blank={blank} heart={mini} />
          </group>
        ))}

        <group ref={flyer} position={[0.98, 0.98, 0.25]} rotation={[1.15, 0, -0.35]}>
          <Coin p={p} blank={blank} heart={mini} />
        </group>

        {/* The jar stays see-through in every finish; the finish changes what is in it. */}
        <mesh geometry={jar} renderOrder={2}>
          <meshPhysicalMaterial color={p.jar} transparent opacity={0.13} roughness={0.06} clearcoat={1} clearcoatRoughness={0.04} side={THREE.DoubleSide} depthWrite={false} envMapIntensity={1.4} />
        </mesh>
        <mesh position={[0, 0.51, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.63, 0.062, 24, 96]} />
          <meshPhysicalMaterial color={p.jar} transparent opacity={0.72} roughness={0.08} clearcoat={1} />
        </mesh>
        {/* Label band with a heart seal. */}
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.818, 0.818, 0.2, 96, 1, true]} />
          <Mat kind={p.material === 'glass' ? 'glossy' : p.material} c={p.band} />
        </mesh>
        <mesh geometry={badge} position={[0, -0.2, 0.82]}>
          <Mat kind={p.material === 'glass' ? 'glossy' : p.material} c={p.crown} />
        </mesh>
      </group>
    </IconMotion>
  );
}
