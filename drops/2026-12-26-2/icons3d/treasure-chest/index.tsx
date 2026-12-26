import { useLayoutEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, clamp, cycle, pressBounce, rand, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Treasure Chest',
  description: 'The Tallow hero object: a lacquered chest with gold straps, heaped with coins around one small flame. The lid breathes, coins hop, hover throws it open and a click slams it.',
  tags: ['treasure', 'chest', 'loot', 'coins', 'game', 'reward', '3d'],
};

export const schema = z.object({
  material: select(['lacquer', 'clay', 'metal', 'glass'], 'Material').default('lacquer'),
  shell: color('Chest').default('#2A2A31'),
  trim: color('Straps and lock').default('#D2A750'),
  lining: color('Lining').default('#7A2A1C'),
  coins: color('Coins').default('#F0BE55'),
  flame: color('Flame').default('#FFB445'),
  open: num(0.3, 1, 0.05, 'Lid open').default(0.72),
  candle: toggle('Candle in the loot').default(true),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', shell: '#C8553D', trim: '#F1E4D3', lining: '#3B1F14', coins: '#F2A541', flame: '#FFD08A' },
  'all-gold': { material: 'metal', shell: '#D9B25C', trim: '#F3E3B8', lining: '#4A2A12', coins: '#F6CF72' },
  'ghost-glass': { material: 'glass', shell: '#7FE0CF', trim: '#E6FFFA', lining: '#0E5A5C', coins: '#BFF7E6', flame: '#2EF2C4' },
  'cherry-calm': { shell: '#8F1526', trim: '#F5C6AA', lining: '#2A0A10', coins: '#F7B32B', mood: 'calm' },
  'just-loot': { candle: false, open: 1, shell: '#2E5A43', trim: '#E3C877', lining: '#16301F' },
};

type P = z.infer<typeof schema>;

const W = 1.9; // chest width, depth, box height
const D = 1.24;
const H = 0.84;
const LID_R = D / 2;

function Shell({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} metalness={1} roughness={0.34} envMapIntensity={1.15} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.12} transmission={0.85} thickness={0.35} ior={1.3} attenuationColor={c} attenuationDistance={2.4} clearcoat={1} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.3} clearcoat={1} clearcoatRoughness={0.12} />;
  }
}

function Trim({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'clay') return <meshPhysicalMaterial color={c} roughness={0.65} sheen={0.3} sheenColor="#ffffff" />;
  return <meshStandardMaterial color={c} metalness={0.95} roughness={0.3} envMapIntensity={1.2} />;
}

/** Half-round arch swept along x: `r` outer radius, `t` wall thickness, `len` length. */
function archGeometry(r: number, t: number, len: number, bevel: number) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r - bevel, 0, Math.PI, false);
  s.absarc(0, 0, r - t + bevel, Math.PI, 0, true);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 20 });
  g.translate(0, 0, -(len - bevel * 2) / 2);
  g.rotateY(Math.PI / 2);
  return g;
}

/** Half-disc end cap for the lid. */
function capGeometry(r: number, t: number) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, 0, Math.PI, false);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 40 });
  g.translate(0, 0, -t / 2);
  g.rotateY(Math.PI / 2);
  return g;
}

/**
 * A heap of coins laid like roof tiles: each leans with the slope of the mound and
 * sits a little above the one before, so faces show and coins don't cut each other.
 */
const COUNT = 46;
const HEAP = Array.from({ length: COUNT }, (_, i) => {
  // Outside in, so later coins lie higher up the mound.
  const k = Math.sqrt((COUNT - i - 0.5) / COUNT);
  const a = i * 2.39996;
  return new THREE.Matrix4().compose(
    new THREE.Vector3(Math.cos(a) * k * (W / 2 - 0.27), 0.37 + (1 - k * k) * 0.27 + (i % 3) * 0.014, Math.sin(a) * k * (D / 2 - 0.25)),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * k * 0.42 + (rand(i * 1.3) - 0.5) * 0.22, 0, -Math.cos(a) * k * 0.36 + (rand(i * 2.9) - 0.5) * 0.22)),
    new THREE.Vector3(1, 1, 1),
  );
}).reverse(); // Draw the top coins first: the depth test then skips the hidden ones, which are costly to shade.

export default function TreasureChest(p: P) {
  const heap = useRef<THREE.InstancedMesh>(null);
  const lid = useRef<THREE.Group>(null);
  const fire = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const hoppers = useRef<(THREE.Group | null)[]>([]);
  const lively = p.mood === 'lively';

  const geo = useMemo(() => {
    const coinProfile = [[0, -0.032], [0.13, -0.032], [0.165, -0.026], [0.178, 0], [0.165, 0.026], [0.142, 0.032], [0.136, 0.022], [0, 0.022]].map(([x, y]) => new THREE.Vector2(x, y));
    const flameProfile = [[0, -0.02], [0.06, 0], [0.1, 0.06], [0.112, 0.13], [0.09, 0.22], [0.05, 0.32], [0.02, 0.4], [0, 0.45]].map(([x, y]) => new THREE.Vector2(x, y));
    const smooth = new THREE.SplineCurve(flameProfile).getPoints(20).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
    return {
      lid: archGeometry(LID_R, 0.09, W, 0.03),
      cap: capGeometry(LID_R - 0.03, 0.07),
      strap: archGeometry(LID_R + 0.045, 0.09, 0.2, 0.025),
      edge: archGeometry(LID_R + 0.03, 0.12, 0.1, 0.025),
      coin: new THREE.LatheGeometry(coinProfile, 20),
      flame: new THREE.LatheGeometry(smooth, 24),
    };
  }, []);

  const rest = -(0.35 + p.open * 1.35);

  useLayoutEffect(() => {
    const h = heap.current;
    if (!h) return;
    HEAP.forEach((m, i) => h.setMatrixAt(i, m));
    h.instanceMatrix.needsUpdate = true;
  }, [geo]);

  useLoop((m) => {
    const bounce = pressBounce(m.pressAge);
    // A click slams the lid nearly shut; it swings back within half a second.
    const slam = Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 5) : 0;
    if (lid.current) {
      const breathe = wave(m.t, 2) * (lively ? 0.07 : 0.03);
      lid.current.rotation.x = (rest + breathe - m.hover * 0.22) * (1 - slam * 0.85) + bounce * 0.12;
    }
    const f = 1 + wave(m.t, 8) * 0.07 + wave(m.t, 5, 0.3) * 0.06;
    if (fire.current) {
      fire.current.scale.set(2 - f, f * (1 + m.hover * 0.25), 2 - f);
      fire.current.rotation.z = wave(m.t, 3) * 0.1;
    }
    if (light.current) light.current.intensity = (1.5 + m.hover * 1.4) * f * (1 - slam * 0.6);
    hoppers.current.forEach((h, i) => {
      if (!h) return;
      const { x, y, z } = h.userData as { x: number; y: number; z: number };
      // They hop one after another; all lie in the heap at t = 0.
      const u = clamp((cycle(m.t, lively ? 2 : 1) - 0.06 - i * 0.2) / 0.46);
      const up = Math.sin(Math.PI * u) * (0.5 + i * 0.12) + slam * 0.4;
      h.position.set(x, y + up, z + up * 0.18);
      h.rotation.x = 0.3 + u * Math.PI * 2;
    });
  });

  const coinMat = p.material === 'clay' ? <meshPhysicalMaterial color={p.coins} roughness={0.55} sheen={0.3} sheenColor="#ffffff" /> : <meshStandardMaterial color={p.coins} metalness={0.9} roughness={0.36} envMapIntensity={1.05} emissive={p.coins} emissiveIntensity={0.06} />;

  return (
    <IconMotion seed={0} sway={0.07}>
      <group position={[0, -0.42, 0]} rotation={[0.12, -0.18, 0]} scale={1.06}>
        {/* Box: four walls and a floor, so the inside is really hollow. */}
        {[1, -1].map((s) => (
          <RoundedBox key={`f${s}`} args={[W, H, 0.12]} radius={0.05} smoothness={2} position={[0, 0, s * (D / 2 - 0.06)]}>
            <Shell kind={p.material} c={p.shell} />
          </RoundedBox>
        ))}
        {[1, -1].map((s) => (
          <RoundedBox key={`s${s}`} args={[0.12, H, D - 0.06]} radius={0.05} smoothness={2} position={[s * (W / 2 - 0.06), 0, 0]}>
            <Shell kind={p.material} c={p.shell} />
          </RoundedBox>
        ))}
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[W - 0.22, 0.5, D - 0.22]} />
          <meshStandardMaterial color={p.lining} roughness={0.8} />
        </mesh>
        {/* Plinth and rim bands. */}
        <RoundedBox args={[W + 0.1, 0.13, D + 0.1]} radius={0.05} smoothness={2} position={[0, -H / 2, 0]}>
          <Trim kind={p.material} c={p.trim} />
        </RoundedBox>
        {[1, -1].map((s) => (
          <RoundedBox key={`r${s}`} args={[W + 0.05, 0.1, 0.17]} radius={0.04} smoothness={2} position={[0, H / 2 - 0.02, s * (D / 2 - 0.06)]}>
            <Trim kind={p.material} c={p.trim} />
          </RoundedBox>
        ))}
        {[1, -1].map((s) => (
          <RoundedBox key={`e${s}`} args={[0.17, 0.1, D]} radius={0.04} smoothness={2} position={[s * (W / 2 - 0.06), H / 2 - 0.02, 0]}>
            <Trim kind={p.material} c={p.trim} />
          </RoundedBox>
        ))}
        {/* Front straps with rivets. */}
        {[-0.6, 0.6].map((x) => (
          <group key={x} position={[x, 0, D / 2 + 0.005]}>
            <RoundedBox args={[0.2, H, 0.07]} radius={0.03} smoothness={2}>
              <Trim kind={p.material} c={p.trim} />
            </RoundedBox>
            {[0.18, -0.18].map((y) => (
              <mesh key={y} position={[0, y, 0.035]} scale={[1, 1, 0.55]}>
                <sphereGeometry args={[0.042, 12, 8]} />
                <Trim kind={p.material} c={p.trim} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Lock plate with a keyhole. */}
        <group position={[0, 0.12, D / 2 + 0.03]}>
          <RoundedBox args={[0.42, 0.46, 0.12]} radius={0.055} smoothness={2}>
            <Trim kind={p.material} c={p.trim} />
          </RoundedBox>
          <mesh position={[0, 0.05, 0.062]}>
            <circleGeometry args={[0.062, 32]} />
            <meshStandardMaterial color="#100C08" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.05, 0.062]}>
            <planeGeometry args={[0.05, 0.15]} />
            <meshStandardMaterial color="#100C08" roughness={0.9} />
          </mesh>
        </group>

        {/* Loot */}
        <instancedMesh ref={heap} args={[geo.coin, undefined, COUNT]} frustumCulled={false}>
          {coinMat}
        </instancedMesh>
        {[[-0.42, 0.56, 0.16], [0.44, 0.55, 0.12], [-0.14, 0.62, 0.24]].map(([x, y, z], i) => (
          <group key={i} ref={(el) => void (hoppers.current[i] = el)} position={[x, y, z]} rotation={[0.5, 0, 0.2 - i * 0.2]} userData={{ x, y, z }}>
            <mesh geometry={geo.coin}>{coinMat}</mesh>
          </group>
        ))}
        {p.candle && (
          <group position={[0.02, 0.56, -0.04]}>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.15, 0.165, 0.36, 40]} />
              <meshStandardMaterial color="#F6ECD6" roughness={0.5} emissive={p.flame} emissiveIntensity={0.18} />
            </mesh>
            {/* Slumped wax lip and two drips */}
            <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.115, 0.045, 10, 28]} />
              <meshStandardMaterial color="#FBF3E0" roughness={0.45} emissive={p.flame} emissiveIntensity={0.25} />
            </mesh>
            {[[0.6, 0.2], [2.3, 0.13]].map(([a, l]) => (
              <mesh key={a} position={[Math.cos(a) * 0.15, 0.28 - l / 2, Math.sin(a) * 0.15]}>
                <capsuleGeometry args={[0.032, l, 8, 16]} />
                <meshStandardMaterial color="#FBF3E0" roughness={0.45} emissive={p.flame} emissiveIntensity={0.2} />
              </mesh>
            ))}
            <group ref={fire} position={[0, 0.36, 0]}>
              <mesh geometry={geo.flame}>
                <meshBasicMaterial color={p.flame} toneMapped={false} />
              </mesh>
              <mesh geometry={geo.flame} scale={[0.6, 0.56, 0.6]} position={[0, 0.015, 0.06]}>
                <meshBasicMaterial color="#FFF6DC" toneMapped={false} />
              </mesh>
            </group>
          </group>
        )}
        <pointLight ref={light} position={[0, 1.15, 0.22]} intensity={1.5} distance={3} decay={1.4} color={p.flame} />

        {/* Lid: hinged on the back edge, opening away from us. */}
        <group ref={lid} position={[0, H / 2 + 0.03, -D / 2 + 0.03]} rotation={[rest, 0, 0]}>
          <group position={[0, 0, D / 2 - 0.03]}>
            <mesh geometry={geo.lid}>
              <Shell kind={p.material} c={p.shell} />
            </mesh>
            {[1, -1].map((s) => (
              <mesh key={s} geometry={geo.cap} position={[s * (W / 2 - 0.05), 0, 0]}>
                <Shell kind={p.material} c={p.shell} />
              </mesh>
            ))}
            {/* Lining, just inside the shell */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[LID_R - 0.095, LID_R - 0.095, W - 0.18, 48, 1, true, 0, Math.PI]} />
              <meshStandardMaterial color={p.lining} roughness={0.75} side={THREE.DoubleSide} />
            </mesh>
            {[-0.6, 0.6].map((x) => (
              <mesh key={x} geometry={geo.strap} position={[x, 0, 0]}>
                <Trim kind={p.material} c={p.trim} />
              </mesh>
            ))}
            {[1, -1].map((s) => (
              <mesh key={`b${s}`} geometry={geo.edge} position={[s * (W / 2 - 0.02), 0, 0]}>
                <Trim kind={p.material} c={p.trim} />
              </mesh>
            ))}
            {/* Hasp on the lid's front edge */}
            <RoundedBox args={[0.24, 0.24, 0.09]} radius={0.04} smoothness={2} position={[0, 0.05, D / 2 + 0.01]}>
              <Trim kind={p.material} c={p.trim} />
            </RoundedBox>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
