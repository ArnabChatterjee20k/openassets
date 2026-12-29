import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, mix, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Home Try-On',
  description: 'Project card for the free home try-on: a hard glasses case, open, with a pair of glowing frames lifting out. The light is seeded by the project name.',
  tags: ['card', 'home try-on', 'glasses case', 'eyewear', 'delivery'],
};

export const schema = beamSchema({ name: 'Home Try-On' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
  lenses: select(['clear', 'dark'], 'Lenses').default('clear'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'spare-pair-club': { name: 'Spare Pair Club' },
  'sunglasses-edit': { name: 'Sunglasses Edit', lenses: 'dark' },
  'signal-red': { lightMode: 'custom', light: '#FF2A36', lenses: 'dark' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome', name: 'Five Frames Box' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E9EF" metalness={0.85} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const W = 1.9;
const D = 0.86;
const H = 0.34;

/** Half a case: a solid shell with a dark felt tray let into its open face. */
function Half({ finish }: { finish: P['finish'] }) {
  return (
    <group>
      <RoundedBox args={[W, H, D]} radius={0.165} smoothness={8} position={[0, -H / 2, 0]}>
        <Shell finish={finish} />
      </RoundedBox>
      <RoundedBox args={[W - 0.2, 0.05, D - 0.2]} radius={0.024} smoothness={4} position={[0, -0.018, 0]}>
        <meshStandardMaterial color="#17171B" roughness={0.95} />
      </RoundedBox>
    </group>
  );
}

export default function HomeTryOn(p: P) {
  const light = beamLight(p).color;
  const glasses = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const bridge = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.17, 0.05, 0), new THREE.Vector3(0, 0.13, 0), new THREE.Vector3(0.17, 0.05, 0)]), 32, 0.045, 16), []);

  // Idle: the frames lift out and turn to show themselves while the lid breathes.
  // Hover lifts them higher; a click snaps the lid and makes them jump.
  useLoop((m) => {
    const lift = 0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 2);
    const jolt = pressBounce(m.pressAge);
    if (glasses.current) {
      glasses.current.position.y = 0.4 + lift * 0.14 + m.hover * 0.1 + Math.abs(jolt) * 0.3;
      glasses.current.rotation.y = wave(m.t, 1) * 0.38;
    }
    if (lid.current) lid.current.rotation.x = mix(-1.72, -1.6, lift) + jolt * 0.35;
    mats.current.forEach((mat) => mat && (mat.emissiveIntensity = 0.95 + wave(m.t, 2) * 0.15 + m.hover * 0.45 + Math.abs(jolt)));
  });

  const glow = (i: number) => <meshStandardMaterial ref={(el) => void (mats.current[i] = el)} color="#141418" emissive={light} emissiveIntensity={0.95} roughness={0.35} />;

  return (
    <IconMotion seed={57} sway={0.05}>
      <group position={[0, -0.66, 0.1]} rotation={[0.16, -0.24, 0]} scale={1.32}>
        <Half finish={p.finish} />
        {/* Hinged along the back edge */}
        <group ref={lid} position={[0, 0, -D / 2 + 0.03]} rotation={[-1.72, 0, 0]}>
          <group position={[0, 0.02, D / 2 - 0.03]} rotation={[0, 0, Math.PI]}>
            <Half finish={p.finish} />
          </group>
        </group>
        <mesh position={[0, 0, -D / 2 + 0.02]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 1.2, 24]} />
          <meshStandardMaterial color="#B9BEC8" metalness={1} roughness={0.25} />
        </mesh>
        <group ref={glasses} position={[0, 0.4, 0.06]}>
          {[-1, 1].map((s, i) => (
            <group key={s} position={[s * 0.42, 0, 0]}>
              <mesh>
                <torusGeometry args={[0.27, 0.056, 24, 72]} />
                {glow(i)}
              </mesh>
              <mesh>
                <circleGeometry args={[0.26, 48]} />
                <meshPhysicalMaterial color={p.lenses === 'dark' ? '#08080A' : '#DCE6F0'} transparent opacity={p.lenses === 'dark' ? 0.9 : 0.22} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
              </mesh>
              <mesh position={[s * 0.31, 0.09, -0.3]} rotation={[Math.PI / 2, 0, s * -0.05]}>
                <capsuleGeometry args={[0.035, 0.58, 8, 16]} />
                {glow(3 + i)}
              </mesh>
            </group>
          ))}
          <mesh geometry={bridge}>{glow(2)}</mesh>
        </group>
      </group>
    </IconMotion>
  );
}
