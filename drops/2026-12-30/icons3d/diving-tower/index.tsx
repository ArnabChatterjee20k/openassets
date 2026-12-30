import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, clamp, cycle, mix, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Diving Tower',
  description: 'The hero object for the landing page: a cantilevered concrete diving tower on a cut block of lit water. On hover a swimmer in a coral cap dives off the top board, splashes and bobs back up.',
  tags: ['3d', 'swimming pool', 'lido', 'diving board', 'brutalist', 'concrete', 'water'],
};

export const schema = z.object({
  material: select(['concrete', 'glossy', 'metal', 'glass'], 'Tower material').default('concrete'),
  tower: color('Tower').default('#A9BDBB'),
  water: color('Water, surface').default('#2EF2C4'),
  deep: color('Water, deep').default('#0B5F80'),
  cap: color('Swim cap').default('#FF7A59'),
  suit: color('Swimmer').default('#06303F'),
  ring: toggle('Swim ring').default(true),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  bauhaus: { tower: '#F2EBDD', water: '#3C7BE0', deep: '#143C86', cap: '#D9381E', suit: '#111111' },
  chrome: { material: 'metal', tower: '#DDE3EA', water: '#B88BFF', deep: '#3B1080', cap: '#FFD600', suit: '#24003D' },
  glass: { material: 'glass', tower: '#D6FFF5', water: '#1FD8C0', deep: '#075264' },
  terracotta: { material: 'glossy', tower: '#D9764F', water: '#7FD6C2', deep: '#1F6E68', cap: '#F2B441', suit: '#3B1F14' },
  calm: { mood: 'calm', tower: '#6F8688', water: '#38C7E8', deep: '#0A3E66' },
};

type P = z.infer<typeof schema>;

function Shell({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />;
  if (kind === 'metal') return <meshStandardMaterial color={c} metalness={1} roughness={0.3} envMapIntensity={1.1} />;
  if (kind === 'glass') return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.92} thickness={0.6} ior={1.35} attenuationColor={c} attenuationDistance={1.6} />;
  return <meshStandardMaterial color={c} roughness={0.92} />;
}

const POOL = { w: 2.5, d: 1.9, h: 0.72, top: -0.5 };
const DEPTH = 0.62; // tower thickness
const BOARD = { x: 0.34, y: 1.28 }; // where the swimmer stands
const ENTRY = 0.86; // where they hit the water
const HIT = 0.46; // moment of the splash, 0..1 of the loop

/** The tower in one piece, seen from the side: shaft, two boards with tapered undersides, a porthole. */
function towerGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-1.02, -0.62);
  s.lineTo(-0.5, -0.62);
  s.lineTo(-0.5, 0.14);
  s.lineTo(0.02, 0.32);
  s.lineTo(0.02, 0.46);
  s.lineTo(-0.5, 0.46);
  s.lineTo(-0.5, 0.86);
  s.lineTo(0.46, 1.12);
  s.lineTo(0.46, BOARD.y);
  s.lineTo(-1.02, BOARD.y);
  s.closePath();
  for (const [y, r] of [[0.62, 0.13], [0.2, 0.13], [-0.22, 0.13]]) {
    const hole = new THREE.Path();
    hole.absarc(-0.76, y, r, 0, Math.PI * 2, true);
    s.holes.push(hole);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: DEPTH - 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 28 });
  g.translate(0, 0, -DEPTH / 2 + 0.03);
  return g;
}

/** Water block with rounded corners; vertex colours run from lit surface to deep floor. */
function waterGeometry(top: string, deep: string) {
  const { w, d, h } = POOL;
  const r = 0.14;
  const x = w / 2 - 0.03;
  const y = d / 2 - 0.03;
  const s = new THREE.Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 0.06, steps: 8, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 10 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, POOL.top - h + 0.03, 0);
  const pos = g.attributes.position;
  const a = new THREE.Color(top);
  const b = new THREE.Color(deep);
  const c = new THREE.Color();
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    c.copy(b).lerp(a, clamp((pos.getY(i) - (POOL.top - h)) / h) ** 1.6);
    c.toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

const DROPS = Array.from({ length: 11 }, (_, i) => {
  const a = (i / 11) * Math.PI * 2;
  return { a, out: 0.24 + ((i * 7) % 5) * 0.045, up: 0.42 + ((i * 5) % 4) * 0.13, r: 0.04 + ((i * 3) % 3) * 0.012 };
});

export default function DivingTower(p: P) {
  const tower = useMemo(towerGeometry, []);
  const block = useMemo(() => waterGeometry(p.water, p.deep), [p.water, p.deep]);
  const surface = useMemo(() => new THREE.PlaneGeometry(POOL.w - 0.2, POOL.d - 0.2, 36, 28).rotateX(-Math.PI / 2), []);
  const lively = p.mood === 'lively';

  const swimmer = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const float = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const drops = useRef<(THREE.Mesh | null)[]>([]);
  const lit = useRef<THREE.MeshPhysicalMaterial>(null);

  useLoop((m) => {
    const u = cycle(m.t);
    const press = Math.abs(pressBounce(m.pressAge));

    // Surface: two crossing swells, stirred by the splash.
    const since = lively ? (u - HIT + 1) % 1 : 1;
    const stir = lively ? Math.exp(-since * 7) : 0;
    const pos = surface.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const d = Math.hypot(x - ENTRY, z);
      pos.setY(i, 0.014 * wave(m.t, 2, x * 0.55 + z * 0.3) + 0.01 * wave(m.t, 3, z * 0.8 - x * 0.35) + (stir * 0.06 + press * 0.08) * Math.sin(d * 13 - since * 60) * Math.exp(-d * 1.6));
    }
    pos.needsUpdate = true;
    surface.computeVertexNormals();
    if (lit.current) lit.current.emissiveIntensity = 0.24 + 0.08 * wave(m.t, 1) + m.hover * 0.3 + press * 0.7;

    // The dive: bounce, arc, entry, back up for air, then ready on the board again.
    if (swimmer.current && body.current) {
      const s = swimmer.current;
      let [x, y, turn, size, squash] = [BOARD.x - 0.02, BOARD.y, 0, 1, 1 + wave(m.t, 2) * 0.03];
      if (lively) {
        if (u > 0.12 && u <= 0.2) squash = 1 - Math.sin(((u - 0.12) / 0.08) * Math.PI) * 0.22;
        else if (u > 0.2 && u <= HIT + 0.05) {
          const k = (u - 0.2) / (HIT - 0.2);
          x = mix(BOARD.x, ENTRY, k);
          y = BOARD.y + 1.45 * k - 3.25 * k * k;
          turn = -Math.PI * clamp(k * 1.15) ** 1.4;
          squash = 1.05;
          if (y < POOL.top - 0.5) size = 0.001;
        } else if (u > HIT + 0.05 && u <= 0.9) {
          const k = (u - HIT - 0.05) / (0.85 - HIT);
          x = mix(ENTRY, 0.52, k);
          const rise = clamp(k * 6) * clamp((0.9 - u) * 25);
          y = mix(POOL.top - 0.75, POOL.top - 0.34, rise) + 0.02 * wave(m.t, 4);
          size = rise > 0.02 ? 1 : 0.001;
        } else if (u > 0.9) size = clamp((u - 0.92) / 0.05) * (1 + Math.sin(clamp((u - 0.92) / 0.08) * Math.PI) * 0.14) || 0.001;
      }
      s.position.set(x, y, 0);
      s.rotation.z = turn;
      s.scale.setScalar(Math.max(0.001, size));
      body.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    }
    rings.current.forEach((r, i) => {
      if (!r) return;
      const k = lively ? clamp((u - HIT - i * 0.05) / 0.3) : cycle(m.t, 1, i * 0.33);
      const s = lively ? mix(0.4, 2.1, k) : mix(0.3, 1.2, k);
      const fade = Math.sin(Math.PI * k);
      r.scale.set(s, s, Math.max(0.001, fade));
      r.visible = k > 0.01 && k < 0.99;
      (r.material as THREE.MeshStandardMaterial).opacity = fade * 0.9;
    });
    drops.current.forEach((d, i) => {
      if (!d) return;
      const k = clamp((u - HIT) / 0.2);
      const { a, out, up } = DROPS[i];
      d.visible = lively && k > 0 && k < 1;
      d.position.set(ENTRY + Math.cos(a) * out * k * 1.3, POOL.top + up * 4 * k * (1 - k), Math.sin(a) * out * k * 1.3);
    });
    if (float.current) {
      float.current.position.set(-0.02 + wave(m.t, 1) * 0.05, POOL.top + 0.05 + 0.02 * wave(m.t, 2) + stir * 0.05, 0.62);
      float.current.rotation.set(-Math.PI / 2 + 0.06 * wave(m.t, 2, 0.2), 0, wave(m.t, 1) * 0.35);
    }
  });

  return (
    <IconMotion seed={25} float={0.04} sway={0.07}>
      <group position={[0, -0.2, 0]} scale={0.9}>
        <mesh geometry={block}>
          <meshPhysicalMaterial vertexColors roughness={0.16} clearcoat={1} clearcoatRoughness={0.05} />
        </mesh>
        <mesh geometry={surface} position={[0, POOL.top + 0.032, 0]}>
          <meshPhysicalMaterial ref={lit} color={p.water} emissive={p.water} emissiveIntensity={0.24} roughness={0.1} clearcoat={1} side={THREE.DoubleSide} />
        </mesh>

        {/* Lane lines on the front cut face, like tiles behind glass. */}
        {[-0.3, -0.5].map((y) => (
          <mesh key={y} position={[0, POOL.top + y, POOL.d / 2 + 0.002]}>
            <boxGeometry args={[POOL.w - 0.36, 0.022, 0.006]} />
            <meshStandardMaterial color={p.water} emissive={p.water} emissiveIntensity={0.35} transparent opacity={0.55} />
          </mesh>
        ))}

        <group position={[0, 0, -0.12]}>
          <mesh geometry={tower} castShadow receiveShadow>
            <Shell kind={p.material} c={p.tower} />
          </mesh>
          {/* Pool light glowing inside the portholes. */}
          {[0.62, 0.2, -0.22].map((y) => (
            <mesh key={y} position={[-0.76, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.135, 0.135, DEPTH * 0.62, 36]} />
              <meshStandardMaterial color={p.water} emissive={p.water} emissiveIntensity={0.55} roughness={0.5} />
            </mesh>
          ))}
          {/* Board marks: shallow pour lines round the shaft. */}
          {p.material !== 'glass' &&
            [-0.02, 0.42, 0.86].map((y) => (
              <mesh key={y} position={[-0.76, y, 0]}>
                <boxGeometry args={[0.588, 0.012, DEPTH + 0.008]} />
                <meshStandardMaterial color={p.suit} transparent opacity={0.38} roughness={1} />
              </mesh>
            ))}
          {/* Handrails along the top board. */}
          {[-1, 1].map((side) => (
            <group key={side} position={[0, BOARD.y, side * (DEPTH / 2 - 0.05)]}>
              <mesh position={[-0.42, 0.24, 0]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.024, 1.02, 6, 16]} />
                <meshStandardMaterial color={p.cap} roughness={0.35} />
              </mesh>
              {[-0.93, -0.42, 0.09].map((x) => (
                <mesh key={x} position={[x, 0.12, 0]}>
                  <cylinderGeometry args={[0.022, 0.022, 0.26, 16]} />
                  <meshStandardMaterial color={p.cap} roughness={0.35} />
                </mesh>
              ))}
            </group>
          ))}
          <group ref={swimmer} position={[BOARD.x - 0.02, BOARD.y, 0]}>
            <group ref={body}>
              {/* Stubby figure: two legs, suit, arms at the sides, big capped head. */}
              {[-1, 1].map((s) => (
                <group key={s}>
                  <mesh position={[0, 0.075, s * 0.05]}>
                    <capsuleGeometry args={[0.038, 0.08, 8, 16]} />
                    <meshPhysicalMaterial color="#F0C9AE" roughness={0.55} />
                  </mesh>
                  <mesh position={[0.01, 0.22, s * 0.125]} rotation={[s * -0.25, 0, 0]}>
                    <capsuleGeometry args={[0.03, 0.13, 8, 16]} />
                    <meshPhysicalMaterial color="#F0C9AE" roughness={0.55} />
                  </mesh>
                </group>
              ))}
              <mesh position={[0, 0.23, 0]} castShadow>
                <capsuleGeometry args={[0.098, 0.1, 10, 24]} />
                <meshPhysicalMaterial color={p.suit} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.43, 0]} castShadow>
                <sphereGeometry args={[0.13, 32, 24]} />
                <meshPhysicalMaterial color="#F0C9AE" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.445, 0]} rotation={[0, 0, 0.18]}>
                <sphereGeometry args={[0.142, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
                <meshPhysicalMaterial color={p.cap} roughness={0.25} clearcoat={1} side={THREE.DoubleSide} />
              </mesh>
            </group>
          </group>
        </group>

        {p.ring && (
          <group ref={float} position={[-0.02, POOL.top + 0.05, 0.62]} rotation={[-Math.PI / 2, 0, 0]}>
            {Array.from({ length: 8 }, (_, i) => (
              <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]}>
                <torusGeometry args={[0.18, 0.068, 18, 12, Math.PI / 4]} />
                <meshPhysicalMaterial color={i % 2 ? '#FBFFFD' : p.cap} roughness={0.25} clearcoat={1} />
              </mesh>
            ))}
          </group>
        )}

        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[ENTRY, POOL.top + 0.05, -0.12]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
            <torusGeometry args={[0.16, 0.016, 12, 48]} />
            <meshStandardMaterial color="#FFFFFF" emissive={p.water} emissiveIntensity={0.5} transparent />
          </mesh>
        ))}
        <group position={[0, 0, -0.12]}>
          {DROPS.map((d, i) => (
            <mesh key={i} ref={(el) => void (drops.current[i] = el)} visible={false}>
              <sphereGeometry args={[d.r, 16, 12]} />
              <meshPhysicalMaterial color="#EFFFFB" emissive={p.water} emissiveIntensity={0.35} roughness={0.1} />
            </mesh>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
