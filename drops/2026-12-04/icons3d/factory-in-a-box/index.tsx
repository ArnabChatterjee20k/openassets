import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Factory in a Box',
  description:
    'Millrun hero: a toy sawtooth-roof software factory on a plinth. Crates (tickets) ride the green belt out the door, the cog turns, the stack puffs and the windows glow. Hover lights it up; click pops a crate.',
  tags: ['factory', 'hero', '3d', 'conveyor', 'agents', 'automation'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  walls: color('Walls').default('#FFF1D0'),
  roof: color('Roof + crates').default('#FF7A00'),
  belt: color('Conveyor').default('#2BB24C'),
  glow: color('Window light').default('#FFD23F'),
  plinth: color('Plinth').default('#1C2B1A'),
  mood: select(['calm', 'rush hour'], 'Mood').default('calm'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy' },
  'rush-hour': { mood: 'rush hour', glow: '#FF3D7F' },
  metal: { material: 'metal', walls: '#D9DCE2', roof: '#C9A45C', belt: '#6E6A62', glow: '#E8D9B5', plinth: '#2A2A30' },
  glass: { material: 'glass', walls: '#DDF3FF', roof: '#5E4AE3', belt: '#2EC4B6', glow: '#F49CBB', plinth: '#231942' },
  bauhaus: { walls: '#F2EBDD', roof: '#D9381E', belt: '#1D4E9E', glow: '#F2B90F', plinth: '#111111' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c, emissive, glow = 0 }: { kind: string; c: string; emissive?: string; glow?: number }) {
  const e = emissive ? { emissive, emissiveIntensity: glow } : {};
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} {...e} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.32} metalness={1} {...e} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.85} thickness={0.8} ior={1.35} {...e} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" {...e} />;
  }
}

// Factory footprint (world units)
const BW = 1.7; // body width (x)
const BD = 1.0; // body depth (z)
const BH = 0.72; // wall height
const BX = -0.2; // body centre x
const FLOOR = -0.82; // top of the plinth
const TEETH = 3;
const CRATES = 3;
const BELT_Z = 0.86;
const BELT_X0 = -1.15;
const BELT_X1 = 1.25;

/** Six-tooth cog outline, extruded with a bevel. */
function useCog() {
  return useMemo(() => {
    const s = new THREE.Shape();
    const n = 6;
    const R = 0.24;
    const r = 0.17;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const st = (Math.PI * 2) / n;
      const pts: [number, number][] = [
        [Math.cos(a - st * 0.28) * r, Math.sin(a - st * 0.28) * r],
        [Math.cos(a - st * 0.17) * R, Math.sin(a - st * 0.17) * R],
        [Math.cos(a + st * 0.17) * R, Math.sin(a + st * 0.17) * R],
        [Math.cos(a + st * 0.28) * r, Math.sin(a + st * 0.28) * r],
      ];
      pts.forEach(([x, y], k) => (i === 0 && k === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
    }
    s.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.065, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 16 });
    g.translate(0, 0, -0.03);
    return g;
  }, []);
}

/** One sawtooth: vertical glazed back, sloping roof toward +x. Extruded along z. */
function useTooth() {
  return useMemo(() => {
    const w = BW / TEETH;
    const s = new THREE.Shape();
    // Glazed vertical face on the +x side so it faces the camera.
    s.moveTo(0, 0);
    s.lineTo(w, 0);
    s.lineTo(w, 0.36);
    s.lineTo(w - 0.02, 0.36);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: BD - 0.04, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4 });
    g.translate(0, 0, -(BD - 0.04) / 2);
    return g;
  }, []);
}

export default function FactoryInABox(p: P) {
  const cog = useCog();
  const tooth = useTooth();
  const rush = p.mood === 'rush hour';

  const cogRef = useRef<THREE.Mesh>(null);
  const crateRefs = useRef<(THREE.Group | null)[]>([]);
  const puffRefs = useRef<(THREE.Mesh | null)[]>([]);
  const winMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const lampMat = useRef<THREE.MeshStandardMaterial>(null);

  const top = FLOOR + BH;

  // Life loop: crates ride the belt, the cog turns, smoke puffs, windows glow.
  // Hover brightens the windows and fattens the smoke; a click pops the lead crate.
  useLoop((m) => {
    const speed = rush ? 2 : 1;
    if (cogRef.current) cogRef.current.rotation.z = -cycle(m.t, speed) * Math.PI * 2 - pressBounce(m.pressAge) * 0.8;
    crateRefs.current.forEach((c, i) => {
      if (!c) return;
      const u = cycle(m.t, speed, i / CRATES + 0.12);
      c.position.x = BELT_X0 + 0.15 + u * (BELT_X1 - BELT_X0 - 0.3);
      // grow out of the door, shrink off the far end
      const s = Math.min(1, u / 0.12, (1 - u) / 0.1);
      const pop = i === 1 ? Math.max(0, pressBounce(m.pressAge)) * 0.5 : 0;
      c.scale.setScalar(Math.max(0.001, s));
      c.position.y = FLOOR + 0.14 + 0.13 + pop;
      c.rotation.y = pop * 2;
    });
    puffRefs.current.forEach((pf, i) => {
      if (!pf) return;
      const u = cycle(m.t, 2, i / 3);
      pf.position.set(0.5 + u * 0.3, top + 0.84 + u * 0.55, -0.12 + u * 0.05);
      const s = (0.08 + u * 0.12) * (1 + m.hover * 0.4) * Math.sin(Math.PI * Math.min(1, u * 1.15));
      pf.scale.setScalar(Math.max(0.001, s));
    });
    const glow = 0.55 + m.hover * 0.9 + Math.abs(pressBounce(m.pressAge)) * 1.5;
    winMats.current.forEach((mat, i) => {
      if (mat) mat.emissiveIntensity = glow * (1 - blink(m.t, 0.3 + i * 0.22, 0.03) * 0.7);
    });
    if (lampMat.current) lampMat.current.emissiveIntensity = 0.6 + (wave(m.t, rush ? 4 : 2) * 0.5 + 0.5) * 1.6;
  });

  return (
    <IconMotion seed={41} float={0.05} sway={0.06}>
      <group rotation={[0.32, -0.5, 0]} position={[0, 0.02, 0]} scale={0.8}>
        {/* plinth */}
        <RoundedBox args={[2.9, 0.22, 2.1]} radius={0.08} smoothness={4} position={[0, FLOOR - 0.11, 0.1]}>
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.plinth} />
        </RoundedBox>

        {/* factory body */}
        <RoundedBox args={[BW, BH, BD]} radius={0.05} smoothness={4} position={[BX, FLOOR + BH / 2, -0.1]}>
          <Surface kind={p.material} c={p.walls} />
        </RoundedBox>

        {/* sawtooth roof with glowing clerestory glass on each vertical face */}
        {Array.from({ length: TEETH }, (_, i) => {
          const x0 = BX - BW / 2 + (i * BW) / TEETH;
          return (
            <group key={i}>
              <mesh geometry={tooth} position={[x0, top, -0.1]}>
                <Surface kind={p.material} c={p.roof} />
              </mesh>
              <mesh position={[x0 + BW / TEETH + 0.03, top + 0.18, -0.1]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[BD - 0.16, 0.26]} />
                <meshStandardMaterial ref={(el) => void (winMats.current[TEETH + i] = el)} color={p.glow} emissive={p.glow} emissiveIntensity={0.6} side={THREE.DoubleSide} />
              </mesh>
            </group>
          );
        })}

        {/* front windows + door */}
        {[-0.72, -0.36].map((x, i) => (
          <group key={x} position={[BX + x + 0.55, FLOOR + 0.44, -0.1 + BD / 2 + 0.006]}>
            <RoundedBox args={[0.26, 0.22, 0.03]} radius={0.012} smoothness={2}>
              <meshStandardMaterial color={p.plinth} roughness={0.6} />
            </RoundedBox>
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.2, 0.16]} />
              <meshStandardMaterial ref={(el) => void (winMats.current[i] = el)} color={p.glow} emissive={p.glow} emissiveIntensity={0.6} />
            </mesh>
          </group>
        ))}
        {/* loading door the belt comes out of */}
        <group position={[BX + 0.55, FLOOR + 0.22, -0.1 + BD / 2 + 0.006]}>
          <RoundedBox args={[0.5, 0.44, 0.03]} radius={0.02} smoothness={2}>
            <meshStandardMaterial color={p.plinth} roughness={0.6} />
          </RoundedBox>
          <mesh position={[0, -0.01, 0.018]}>
            <planeGeometry args={[0.42, 0.36]} />
            <meshStandardMaterial ref={(el) => void (winMats.current[2] = el)} color={p.glow} emissive={p.glow} emissiveIntensity={0.6} />
          </mesh>
        </group>

        {/* the cog seal on the wall */}
        <mesh ref={cogRef} geometry={cog} position={[BX - BW / 2 + 0.3, FLOOR + 0.42, -0.1 + BD / 2 + 0.04]}>
          <Surface kind={p.material} c={p.belt} />
        </mesh>

        {/* smokestack with banding and a status lamp */}
        <group position={[0.5, 0, -0.12]}>
          <mesh position={[0, top + 0.28, 0]}>
            <cylinderGeometry args={[0.11, 0.14, 1.0, 32]} />
            <Surface kind={p.material} c={p.walls} />
          </mesh>
          {[0.1, 0.42].map((y) => (
            <mesh key={y} position={[0, top + y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.135 - y * 0.03, 0.025, 12, 40]} />
              <Surface kind={p.material} c={p.roof} />
            </mesh>
          ))}
          <mesh position={[0, top + 0.8, 0]}>
            <sphereGeometry args={[0.045, 20, 20]} />
            <meshStandardMaterial ref={lampMat} color={p.glow} emissive={p.glow} emissiveIntensity={1} />
          </mesh>
        </group>
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => void (puffRefs.current[i] = el)}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.9} sheen={0.5} sheenColor="#ffffff" transparent opacity={0.92} />
          </mesh>
        ))}

        {/* conveyor: belt, side rails, end rollers, legs */}
        <RoundedBox args={[BELT_X1 - BELT_X0, 0.07, 0.36]} radius={0.03} smoothness={3} position={[(BELT_X0 + BELT_X1) / 2, FLOOR + 0.17, BELT_Z]}>
          <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.belt} />
        </RoundedBox>
        {[BELT_Z - 0.2, BELT_Z + 0.2].map((z) => (
          <RoundedBox key={z} args={[BELT_X1 - BELT_X0 + 0.06, 0.09, 0.04]} radius={0.018} smoothness={2} position={[(BELT_X0 + BELT_X1) / 2, FLOOR + 0.17, z]}>
            <meshStandardMaterial color={p.plinth} roughness={0.5} metalness={0.2} />
          </RoundedBox>
        ))}
        {[BELT_X0 + 0.1, BELT_X1 - 0.1].map((x) => (
          <group key={x}>
            {[BELT_Z - 0.15, BELT_Z + 0.15].map((z) => (
              <mesh key={z} position={[x, FLOOR + 0.06, z]}>
                <cylinderGeometry args={[0.03, 0.03, 0.12, 12]} />
                <meshStandardMaterial color={p.plinth} />
              </mesh>
            ))}
          </group>
        ))}

        {/* crates riding the belt */}
        {Array.from({ length: CRATES }, (_, i) => (
          <group key={i} ref={(el) => void (crateRefs.current[i] = el)} position={[0, FLOOR + 0.27, BELT_Z]}>
            <RoundedBox args={[0.26, 0.26, 0.26]} radius={0.04} smoothness={4}>
              <Surface kind={p.material} c={p.roof} />
            </RoundedBox>
            {/* a strap around each crate */}
            <mesh>
              <boxGeometry args={[0.07, 0.268, 0.268]} />
              <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.walls} />
            </mesh>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
