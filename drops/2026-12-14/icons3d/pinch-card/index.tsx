import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Pinch Card',
  description:
    'Hero debit card for a banking landing page: a chunky coral card with a gold chip, an embossed Memphis squiggle and contactless waves, with a gold coin leaning on it. Waves pulse, the coin spins; hover lights the waves, click flips the coin.',
  tags: ['fintech', 'card', 'debit', 'coin', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass', 'frosted']).default('glossy'),
  cardColor: color('Card').default('#FF6F91'),
  squiggle: color('Squiggle').default('#FFF6E9'),
  waves: color('Contactless waves').default('#00B3A4'),
  coinColor: color('Coin').default('#FFC93C'),
  coin: toggle('Coin').default(true),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', cardColor: '#00B3A4', squiggle: '#FFC93C', waves: '#FF6F91' },
  'metal black': { material: 'metal', cardColor: '#2B2B45', squiggle: '#FFC93C', waves: '#FF6F91', coinColor: '#E8C26A' },
  glass: { material: 'glass', cardColor: '#FFC2D1', squiggle: '#FF6F91', waves: '#00B3A4' },
  frosted: { material: 'frosted', cardColor: '#C9C2FF', squiggle: '#FFFFFF', waves: '#FF7EB6', coinColor: '#4FD1C5' },
  calm: { mood: 'calm', coin: false },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.32} metalness={0.9} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={0.6} ior={1.4} iridescence={0.3} attenuationColor={c} attenuationDistance={1.2} />;
    case 'frosted':
      return <meshPhysicalMaterial color={c} roughness={0.45} transmission={0.85} thickness={0.8} ior={1.3} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
  }
}

const W = 2.3;
const H = 1.46;
const D = 0.1;

export default function PinchCard(p: P) {
  // An embossed Memphis zigzag running along the lower half of the card face.
  const squiggle = useMemo(() => {
    const pts = Array.from({ length: 9 }, (_, i) => new THREE.Vector3(-0.92 + i * 0.16, -0.32 + (i % 2 ? 0.1 : -0.1), 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 96, 0.035, 12, false);
  }, []);

  const coin = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const lively = p.mood === 'lively';

  // Idle: contactless waves pulse outward in turn; the coin turns once per loop.
  // Hover brightens the waves and lifts the coin; a click flips it up.
  useLoop((m) => {
    rings.current.forEach((mat, i) => {
      if (!mat) return;
      const u = cycle(m.t, lively ? 2 : 1, -i * 0.14);
      const pulse = Math.max(0, Math.sin(Math.PI * Math.min(1, u * 2.2)));
      mat.emissiveIntensity = 0.35 + pulse * (lively ? 1.6 : 0.9) + m.hover * 0.9;
    });
    if (coin.current) {
      const kick = pressBounce(m.pressAge);
      coin.current.rotation.y = 0.3 + cycle(m.t, 1) * Math.PI * 2 * (lively ? 1 : 0) + kick * 1.2;
      coin.current.position.y = -0.52 + m.hover * 0.12 + Math.abs(kick) * 0.45 + (lively ? wave(m.t, 2) * 0.03 : 0);
    }
  });

  return (
    <IconMotion seed={41} sway={0.1}>
      <group rotation={[0.12, -0.38, 0.1]} position={[0, 0.12, 0]} scale={1.08}>
        <RoundedBox args={[W, H, D]} radius={0.045} smoothness={6} castShadow>
          <Surface kind={p.material} c={p.cardColor} />
        </RoundedBox>

        {/* Chip: gold plate with contact grooves */}
        <group position={[-0.68, 0.18, D / 2]}>
          <RoundedBox args={[0.38, 0.29, 0.03]} radius={0.012} smoothness={3}>
            <meshStandardMaterial color="#E9C46A" metalness={1} roughness={0.28} />
          </RoundedBox>
          {[-0.06, 0.06].map((y) => (
            <mesh key={y} position={[0, y, 0.017]}>
              <boxGeometry args={[0.34, 0.012, 0.004]} />
              <meshStandardMaterial color="#9C7A2E" metalness={1} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.017]}>
            <boxGeometry args={[0.012, 0.26, 0.004]} />
            <meshStandardMaterial color="#9C7A2E" metalness={1} roughness={0.4} />
          </mesh>
        </group>

        {/* Contactless waves: quarter-tori opening to the right */}
        <group position={[0.62, 0.3, D / 2 + 0.01]}>
          {[0.1, 0.2, 0.3].map((r, i) => (
            <mesh key={r} rotation={[0, 0, -Math.PI / 4]}>
              <torusGeometry args={[r, 0.026, 12, 40, Math.PI / 2]} />
              <meshStandardMaterial ref={(el) => void (rings.current[i] = el)} color={p.waves} emissive={p.waves} emissiveIntensity={0.6} roughness={0.35} />
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[0.035, 16, 16]} />
            <meshStandardMaterial color={p.waves} emissive={p.waves} emissiveIntensity={0.8} />
          </mesh>
        </group>

        {/* Embossed squiggle */}
        <mesh geometry={squiggle} position={[0, 0, D / 2]} scale={[1, 1, 0.5]}>
          <meshPhysicalMaterial color={p.squiggle} roughness={0.3} clearcoat={0.6} />
        </mesh>

        {/* Brand dot pair, Memphis-style, top centre */}
        <mesh position={[0.02, 0.44, D / 2 + 0.01]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.02, 40]} />
          <meshPhysicalMaterial color={p.coinColor} roughness={0.3} clearcoat={1} />
        </mesh>
        <mesh position={[-0.13, 0.44, D / 2 + 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.02, 40]} />
          <meshPhysicalMaterial color={p.squiggle} roughness={0.3} clearcoat={1} />
        </mesh>

        {p.coin && (
          <group ref={coin} position={[0.95, -0.52, 0.45]} rotation={[0, 0.3, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.36, 0.1, 64]} />
              <meshStandardMaterial color={p.coinColor} metalness={0.85} roughness={0.25} />
            </mesh>
            {[0.052, -0.052].map((z) => (
              <mesh key={z} position={[0, 0, z]}>
                <torusGeometry args={[0.27, 0.022, 12, 48]} />
                <meshStandardMaterial color={p.coinColor} metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
            {[0.052, -0.052].map((z) => (
              <mesh key={`b${z}`} position={[0, 0, z]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[0.15, 0.15, 0.03]} />
                <meshStandardMaterial color={p.coinColor} metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </IconMotion>
  );
}
