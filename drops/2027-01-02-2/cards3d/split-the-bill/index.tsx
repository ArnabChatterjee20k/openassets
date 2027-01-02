import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Split the Bill',
  description: 'Project card for a who-owes-what app: a receipt curling out of a small glossy till with its total line glowing, and a stack of coins beside it. The light is seeded by the app name.',
  tags: ['card', 'receipt', 'bill', 'money', 'small apps', 'project'],
};

export const schema = beamSchema({ name: 'Split the Bill', light: '#8FD6A8' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'holiday-pot': { name: 'Holiday Pot' },
  'rent-and-gas': { name: 'Rent and Gas' },
  sage: { lightMode: 'custom', light: '#8FD6A8' },
  chrome: { name: 'Tab for Four', finish: 'chrome' },
  matte: { name: 'Coffee Round', finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F6F3EF' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E2DC" metalness={0.72} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const W = 0.92;
const H = 1.5;
/** How far the paper leans back at height y (0 at the slot, 1 at the torn edge). */
const lean = (v: number) => -0.5 * v ** 2.6 + 0.07 * Math.sin(v * Math.PI);
const slope = (v: number) => Math.atan2((lean(v + 0.01) - lean(v - 0.01)) / 0.02, H);

export default function SplitTheBill(p: P) {
  const light = beamLight(p).color;
  const paper = useRef<THREE.Group>(null);
  const total = useRef<THREE.MeshStandardMaterial>(null);
  const lamp = useRef<THREE.MeshStandardMaterial>(null);
  const coin = useRef<THREE.Group>(null);

  const sheet = useMemo(() => {
    const g = new THREE.BoxGeometry(W, H, 0.022, 18, 40, 1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const col = Math.round(((pos.getX(i) + W / 2) / W) * 18);
      const v = (pos.getY(i) + H / 2) / H;
      pos.setY(i, pos.getY(i) + H / 2 + (v > 0.99 ? (col % 2 ? 0.07 : 0) : 0)); // torn zigzag
      pos.setZ(i, pos.getZ(i) + lean(v));
    }
    g.computeVertexNormals();
    return g;
  }, []);

  // Idle: the receipt feeds up and back, the total pulses, the top coin flips.
  useLoop((m) => {
    const hit = Math.abs(pressBounce(m.pressAge));
    if (paper.current) paper.current.position.y = -0.3 - (0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 2)) * 0.22 + hit * 0.25;
    if (total.current) total.current.emissiveIntensity = 1.15 + wave(m.t, 2) * 0.3 + m.hover + hit * 3;
    if (lamp.current) lamp.current.emissiveIntensity = cycle(m.t, 4) < 0.5 ? 1.8 : 0.5;
    if (coin.current) {
      const u = Math.min(1, cycle(m.t, 1, 0.55) / 0.4); // in the air for 40% of the loop
      coin.current.position.y = 0.28 + Math.sin(u * Math.PI) * 0.75;
      coin.current.rotation.x = u * Math.PI * 4;
    }
  });

  const row = (y: number, w: number, x: number, c: string) => {
    const v = y / H;
    return (
      <mesh key={`${y}${x}`} position={[x, y, lean(v) + 0.018]} rotation={[slope(v), 0, 0]}>
        <boxGeometry args={[w, 0.05, 0.012]} />
        <meshStandardMaterial color={c} roughness={0.7} />
      </mesh>
    );
  };
  const V_TOTAL = 0.52;

  return (
    <IconMotion seed={84} sway={0.07}>
      <group position={[-0.22, -0.46, 0]} rotation={[0, 0.16, 0]} scale={1.3}>
        {/* Till */}
        <RoundedBox args={[1.5, 0.62, 0.98]} radius={0.17} smoothness={7} position={[0, -0.38, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <RoundedBox args={[1.12, 0.07, 0.26]} radius={0.03} smoothness={4} position={[0, -0.075, -0.04]}>
          <meshStandardMaterial color="#1E1916" roughness={0.5} />
        </RoundedBox>
        {[-0.44, -0.26, -0.08].map((x) => (
          <RoundedBox key={x} args={[0.12, 0.1, 0.06]} radius={0.025} smoothness={4} position={[x, -0.4, 0.5]}>
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} color="#8E857B" />
          </RoundedBox>
        ))}
        <mesh position={[0.44, -0.4, 0.49]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.05, 28]} />
          <meshStandardMaterial ref={lamp} color={light} emissive={light} emissiveIntensity={1.8} />
        </mesh>

        {/* Receipt */}
        <group ref={paper} position={[0, -0.3, -0.02]}>
          <mesh geometry={sheet}>
            <meshPhysicalMaterial color="#FBF8F3" roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
          {row(1.24, 0.42, 0, '#6B625A')}
          {[1.06, 0.93, 0.8].map((y, i) => [row(y, [0.36, 0.28, 0.4][i], [-0.18, -0.22, -0.16][i], '#A89F95'), row(y, 0.14, 0.31, '#6B625A')])}
          <mesh position={[0, 0.58, lean(0.58 / H) + 0.022]} rotation={[slope(V_TOTAL), 0, 0]}>
            <boxGeometry args={[0.78, 0.15, 0.02]} />
            <meshStandardMaterial ref={total} color="#120C0A" emissive={light} emissiveIntensity={1.15} roughness={0.4} />
          </mesh>
        </group>

        {/* Coins: everyone's share */}
        <group position={[1.08, -0.62, 0.3]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[[0, 0.02, -0.02][i], i * 0.095, 0]}>
              <cylinderGeometry args={[0.27, 0.27, 0.08, 48]} />
              <Shell finish={p.finish} color={i % 2 ? '#DCD3C7' : '#F6F3EF'} />
            </mesh>
          ))}
          <group ref={coin} position={[0, 0.28, 0]}>
            <mesh>
              <cylinderGeometry args={[0.27, 0.27, 0.08, 48]} />
              <Shell finish={p.finish} />
            </mesh>
            {[0.042, -0.042].map((y) => (
              <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.19, 0.014, 10, 48]} />
                <meshStandardMaterial color="#B9AFA3" metalness={0.7} roughness={0.3} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
