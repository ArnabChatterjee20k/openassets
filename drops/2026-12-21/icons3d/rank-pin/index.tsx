import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Rank Pin',
  description:
    'Rankfront hero: a glossy map pin standing on a 5×5 rank heatmap tile. A scan wave ripples out from the pin across the rank dots; hover speeds the scan, a click bounces the pin and flashes every dot to #1.',
  tags: ['map pin', 'heatmap', 'local seo', 'rank', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  pinColor: color('Pin').default('#D4FF3A'),
  tileColor: color('Map tile').default('#16302F'),
  win: color('Rank 1–3').default('#D4FF3A'),
  mid: color('Rank 4–10').default('#3FA7A0'),
  lose: color('Rank 11+').default('#FF5A36'),
  mood: select(['calm', 'scanning'], 'Mood').default('scanning'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', tileColor: '#EAF4EF', pinColor: '#FF5A36', win: '#3FA7A0', mid: '#9FD8D1', lose: '#FF5A36' },
  metal: { material: 'metal', pinColor: '#D9DEE3', win: '#D4FF3A' },
  glass: { material: 'glass', pinColor: '#E8FFB0', tileColor: '#0D1B1E' },
  riso: { material: 'clay', tileColor: '#F4EFE6', pinColor: '#FF48B0', win: '#0078BF', mid: '#7FB2E5', lose: '#FF48B0' },
  calm: { mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c, emissive = '#000000', ei = 0 }: { kind: P['material']; c: string; emissive?: string; ei?: number }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" emissive={emissive} emissiveIntensity={ei} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} emissive={emissive} emissiveIntensity={ei} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={0.35} ior={1.3} attenuationColor={c} attenuationDistance={1.5} iridescence={0.3} emissive={emissive} emissiveIntensity={ei} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} emissive={emissive} emissiveIntensity={ei} />;
  }
}

// 5×5 rank grid: positions in tile space and the rank at each point.
const RANKS = [
  [6, 4, 3, 5, 9],
  [4, 2, 1, 2, 6],
  [3, 1, 1, 1, 4],
  [5, 2, 1, 3, 7],
  [8, 5, 4, 6, 14],
];
const STEP = 0.46;
const TILT = 0.55;

export default function RankPin(p: P) {
  const scanning = p.mood === 'scanning';

  // Pin silhouette: a lathe of a circle head swept into a point.
  const pinGeo = useMemo(() => {
    const r = 0.42, cy = 0.32, tipY = -0.78;
    const D = cy - tipY;
    const beta = Math.acos(r / D); // tangent angle from straight down
    const tx = r * Math.sin(beta), ty = cy - r * Math.cos(beta);
    const pts: THREE.Vector2[] = [new THREE.Vector2(0.001, tipY)];
    for (let i = 1; i <= 6; i++) {
      const k = i / 6;
      pts.push(new THREE.Vector2(0.001 + (tx - 0.001) * k, tipY + (ty - tipY) * k));
    }
    const a0 = Math.atan2(ty - cy, tx);
    for (let i = 1; i <= 28; i++) {
      const a = a0 + ((Math.PI / 2 - a0) * i) / 28;
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * r), cy + Math.sin(a) * r));
    }
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const dots = useMemo(
    () =>
      RANKS.flatMap((row, j) =>
        row.map((rank, i) => {
          const x = (i - 2) * STEP, z = (j - 2) * STEP;
          return { x, z, rank, d: Math.hypot(i - 2, j - 2), col: rank <= 3 ? p.win : rank <= 10 ? p.mid : p.lose };
        }),
      ),
    [p.win, p.mid, p.lose],
  );

  const pin = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const dotRefs = useRef<(THREE.Mesh | null)[]>([]);
  const tmp = useMemo(() => new THREE.Color(), []);
  const flashCol = useMemo(() => new THREE.Color(p.win), [p.win]);

  // Scan wave from the centre outwards; hover adds energy, click flashes everything to #1.
  useLoop((m) => {
    const energy = (scanning ? 1 : 0.55) + m.hover * 0.7;
    const press = Math.abs(pressBounce(m.pressAge));
    const u = cycle(m.t, scanning ? 2 : 1);
    dotRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const dt = dots[i];
      // distance of the wavefront from this dot (0..1 of the cycle)
      let x = u - dt.d / 3.2;
      x -= Math.round(x);
      const bump = Math.exp(-((x * 7) ** 2)) * energy;
      mesh.position.y = 0.11 + bump * 0.16;
      mesh.scale.set(1 + bump * 0.18, 1 + bump * 0.6, 1 + bump * 0.18);
      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      mat.emissiveIntensity = 0.06 + bump * 0.9 + press * 1.6;
      mat.color.copy(tmp.set(dt.col).lerp(flashCol, Math.min(1, press * 2.2)));
      mat.emissive.copy(mat.color);
    });
    if (halo.current) {
      const k = cycle(m.t, scanning ? 2 : 1);
      halo.current.scale.setScalar(0.4 + k * 2.6);
      (halo.current.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.55 * energy;
    }
    if (pin.current) {
      pin.current.position.y = 0.84 + wave(m.t, 2) * 0.03 + Math.max(0, pressBounce(m.pressAge)) * 0.35;
      pin.current.rotation.y = wave(m.t, 1) * 0.2 + m.hover * 0.5;
    }
  });

  return (
    <IconMotion seed={23} float={0.05} sway={0.06}>
      <group position={[0, -0.6, 0]}>
        {/* Map tile, tilted toward the viewer so the heatmap reads */}
        <group rotation={[TILT, 0, 0]}>
          <RoundedBox args={[2.55, 0.16, 2.55]} radius={0.08} smoothness={5} position={[0, 0, 0]}>
            <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.tileColor} />
          </RoundedBox>
          {/* Faint street grid lines inset in the tile */}
          {[-1, 1].map((k) => (
            <mesh key={`sx${k}`} position={[k * STEP * 0.5 * 3, 0.082, 0]}>
              <boxGeometry args={[0.025, 0.004, 2.3]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.08} />
            </mesh>
          ))}
          {[-1, 1].map((k) => (
            <mesh key={`sz${k}`} position={[0, 0.082, k * STEP * 0.5 * 3]}>
              <boxGeometry args={[2.3, 0.004, 0.025]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.08} />
            </mesh>
          ))}
          {dots.map((d, i) =>
            d.d === 0 ? null : (
              <mesh key={i} ref={(el) => void (dotRefs.current[i] = el)} position={[d.x, 0.11, d.z]}>
                <cylinderGeometry args={[0.15, 0.15, 0.07, 32]} />
                <meshPhysicalMaterial color={d.col} emissive={d.col} emissiveIntensity={0.06} roughness={0.3} clearcoat={1} />
              </mesh>
            ),
          )}
          {/* Radar halo expanding from the pin */}
          <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
            <ringGeometry args={[0.36, 0.42, 64]} />
            <meshBasicMaterial color={p.win} transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          {/* Contact disc under the pin */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.085, 0]}>
            <circleGeometry args={[0.2, 40]} />
            <meshBasicMaterial color="#000000" transparent opacity={0.35} />
          </mesh>
        </group>

        {/* Pin: stays upright in world space, tip on the tile centre */}
        <group ref={pin} position={[0, 0.84, 0]}>
          <mesh geometry={pinGeo} castShadow>
            <Surface kind={p.material} c={p.pinColor} />
          </mesh>
          {/* Eye of the pin: a pearl set into the face */}
          <mesh position={[0, 0.32, 0.36]}>
            <sphereGeometry args={[0.15, 40, 32]} />
            <meshPhysicalMaterial color="#F6FBF4" roughness={0.15} clearcoat={1} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
