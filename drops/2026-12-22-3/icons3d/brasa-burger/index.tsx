import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, cycle, pressBounce, rand, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Brasa Burger',
  description: 'The Brasa hero burger: sesame bun, seared patty, melting cheese, ruffled lettuce and tomato. The stack breathes and steams; hover lifts the lid, a click makes it hop.',
  tags: ['food', 'burger', 'delivery', 'hero', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'candy', 'metal'], 'Material').default('clay'),
  bun: color('Bun').default('#E8892E'),
  patty: color('Patty').default('#5A2614'),
  cheese: color('Cheese').default('#FFB000'),
  lettuce: color('Lettuce').default('#7CC24A'),
  tomato: color('Tomato').default('#FF2E63'),
  seeds: color('Sesame').default('#FFEDE0'),
  steam: toggle('Steam').default(true),
  mood: select(['calm', 'sizzling'], 'Mood').default('sizzling'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy' },
  candy: { material: 'candy', bun: '#FF7EB6', patty: '#8A7BFF', cheese: '#FFE800', lettuce: '#4FD1C5', tomato: '#FF4D00', seeds: '#FFFFFF' },
  chrome: { material: 'metal', bun: '#F0C46A', patty: '#8C5A3C', cheese: '#FFE08A', lettuce: '#C9D6CF', tomato: '#E36A5A', seeds: '#FFFFFF', steam: false },
  calm: { mood: 'calm', steam: false },
};

type P = z.infer<typeof schema>;

function Mat({ kind, c, rough = 0.7 }: { kind: P['material']; c: string; rough?: number }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.28} clearcoat={1} clearcoatRoughness={0.1} />;
    case 'candy':
      return <meshPhysicalMaterial color={c} roughness={0.15} clearcoat={1} clearcoatRoughness={0.05} sheen={0.6} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={rough} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 64);

/** Top-bun dome: a lip, then a quarter-ellipse up to the crown. */
function domeProfile(): [number, number][] {
  const out: [number, number][] = [[0, 0], [0.9, 0], [1.02, 0.04], [1.07, 0.12]];
  for (let i = 1; i <= 16; i++) {
    const a = (i / 16) * (Math.PI / 2);
    out.push([1.07 * Math.cos(a) * (i === 16 ? 0 : 1), 0.12 + 0.6 * Math.sin(a)]);
  }
  return out;
}

export default function BrasaBurger(p: P) {
  const geo = useMemo(() => {
    const bottom = lathe([[0, 0], [0.82, 0], [0.96, 0.04], [1.02, 0.13], [1.0, 0.24], [0.9, 0.3], [0, 0.3]]);
    const patty = lathe([[0, 0], [0.96, 0], [1.06, 0.04], [1.09, 0.13], [1.06, 0.22], [0.96, 0.26], [0, 0.26]]);
    const top = lathe(domeProfile());
    // Lettuce: a thin disc whose rim ruffles up and down.
    const lettuce = new THREE.CylinderGeometry(1.16, 1.16, 0.05, 96, 1);
    const pos = lettuce.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), zz = pos.getZ(i);
      const r = Math.hypot(x, zz);
      if (r > 0.9) {
        const a = Math.atan2(zz, x);
        pos.setY(i, pos.getY(i) + Math.sin(a * 11) * 0.05 * ((r - 0.9) / 0.26));
      }
    }
    lettuce.computeVertexNormals();
    // Steam: three S-curves.
    const steam = [0, 1, 2].map((k) => {
      const pts = Array.from({ length: 5 }, (_, i) => new THREE.Vector3(Math.sin(i * 1.4 + k) * 0.08, i * 0.12, 0));
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.028, 8, false);
    });
    return { bottom, patty, top, lettuce, steam };
  }, []);

  const seeds = useMemo(
    () =>
      Array.from({ length: 13 }, (_, i) => {
        // Spread on the upper dome (avoid the very top and the rim).
        const a = (i / 13) * Math.PI * 2 + rand(i * 3.3) * 0.5;
        const el = 0.35 + rand(i * 7.1) * 0.75; // elevation angle
        const r = 1.07 * Math.cos(el);
        return { pos: [Math.cos(a) * r, 0.12 + 0.6 * Math.sin(el) + 0.005, Math.sin(a) * r] as [number, number, number], rotY: -a, tilt: el };
      }),
    [],
  );

  const layers = useRef<(THREE.Group | null)[]>([]);
  const lid = useRef<THREE.Group>(null);
  const steamRefs = useRef<(THREE.Mesh | null)[]>([]);
  const sizzling = p.mood === 'sizzling';

  useLoop((m) => {
    const hop = pressBounce(m.pressAge);
    const energy = sizzling ? 1 : 0.5;
    // Layers breathe in a ripple from the bottom up; a click makes them hop in sequence.
    layers.current.forEach((g, i) => {
      if (!g) return;
      const base = g.userData.y0 as number;
      g.position.y = base + (wave(m.t, 2, -i * 0.07) * 0.5 + 0.5) * 0.025 * i * energy - hop * 0.05 * i;
    });
    if (lid.current) {
      const lift = m.hover * 0.28 - hop * 0.18;
      lid.current.position.y = (lid.current.userData.y0 as number) + lift + (wave(m.t, 2, -0.35) * 0.5 + 0.5) * 0.06 * energy;
      lid.current.rotation.z = m.hover * 0.12 + wave(m.t, 1) * 0.03 * energy;
    }
    steamRefs.current.forEach((s, i) => {
      if (!s) return;
      const u = cycle(m.t, sizzling ? 2 : 1, i * 0.33);
      s.position.y = 0.78 + u * 0.3 + m.hover * 0.15;
      const mat = s.material as THREE.MeshStandardMaterial;
      mat.opacity = Math.sin(Math.PI * u) * (0.55 + m.hover * 0.3);
      s.scale.set(1 + u * 0.4, 1, 1 + u * 0.4);
    });
  });

  const L = (i: number, y: number) => ({ ref: (el: THREE.Group | null) => void (layers.current[i] = el), position: [0, y, 0] as [number, number, number], userData: { y0: y } });

  return (
    <IconMotion seed={31} float={0.06} sway={0.1}>
      <group rotation={[0.32, -0.4, 0]} position={[0, -0.12, 0]} scale={0.95}>
        <group {...L(0, -0.82)}>
          <mesh geometry={geo.bottom} castShadow>
            <Mat kind={p.material} c={p.bun} />
          </mesh>
        </group>
        <group {...L(1, -0.53)}>
          <mesh geometry={geo.patty} castShadow>
            <Mat kind={p.material} c={p.patty} rough={0.85} />
          </mesh>
        </group>
        <group {...L(2, -0.25)}>
          {/* cheese: a square slice turned 45°, corners hanging over the patty */}
          <RoundedBox args={[1.82, 0.06, 1.82]} radius={0.025} smoothness={3} rotation={[0, Math.PI / 4 + 0.3, 0]}>
            <Mat kind={p.material} c={p.cheese} rough={0.45} />
          </RoundedBox>
          {[0, 1, 2, 3, 4].map((k) => {
            const a = 0.4 + k * 1.25;
            return (
              <mesh key={k} position={[Math.cos(a) * 1.06, -0.1 - (k % 2) * 0.05, Math.sin(a) * 1.06]} rotation={[0, -a, 0]}>
                <capsuleGeometry args={[0.07, 0.1 + (k % 2) * 0.08, 6, 12]} />
                <Mat kind={p.material} c={p.cheese} rough={0.45} />
              </mesh>
            );
          })}
        </group>
        <group {...L(3, -0.18)}>
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[1.08, 1.08, 0.1, 48]} />
            <Mat kind={p.material} c={p.tomato} rough={0.4} />
          </mesh>
          <mesh geometry={geo.lettuce} position={[0, 0.06, 0]}>
            <Mat kind={p.material} c={p.lettuce} rough={0.5} />
          </mesh>
        </group>
        <group ref={lid} position={[0, -0.08, 0]} userData={{ y0: -0.08 }}>
          <mesh geometry={geo.top} castShadow>
            <Mat kind={p.material} c={p.bun} />
          </mesh>
          {seeds.map((s, i) => (
            <mesh key={i} position={s.pos} rotation={[0, s.rotY, Math.PI / 2 - s.tilt]} scale={[0.028, 0.06, 0.04]}>
              <sphereGeometry args={[1, 12, 12]} />
              <Mat kind={p.material} c={p.seeds} rough={0.4} />
            </mesh>
          ))}
        </group>
        {p.steam &&
          geo.steam.map((g, i) => (
            <mesh key={i} geometry={g} ref={(el) => void (steamRefs.current[i] = el)} position={[(i - 1) * 0.42, 0.78, (i % 2) * 0.2]}>
              <meshStandardMaterial color="#FFF6EE" emissive="#FFE2CC" emissiveIntensity={1.4} transparent opacity={0.6} roughness={1} depthWrite={false} />
            </mesh>
          ))}
      </group>
    </IconMotion>
  );
}
