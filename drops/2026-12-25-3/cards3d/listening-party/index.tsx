import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'First Listen',
  description: 'Project card for the listening party: a glossy white bookshelf speaker with a glowing ring round a pumping woofer. The light is seeded by the project name.',
  tags: ['card', 'music', 'speaker', 'listening party', 'event', 'project'],
};

export const schema = beamSchema({ name: 'First Listen', light: '#F2A541' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'listening-party': { name: 'Listening Party' },
  'release-radio': { name: 'Release Radio' },
  saffron: { lightMode: 'custom', light: '#F2A541' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E7ED" metalness={0.72} roughness={0.26} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const cone = (pts: [number, number][]) => {
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 72);
  g.rotateX(Math.PI / 2);
  return g;
};

export default function ListeningParty(p: P) {
  const light = beamLight(p).color;
  const woofer = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const box = useRef<THREE.Group>(null);
  // Surround (a half-round rubber lip), then the paper cone falling to the dust cap.
  const driver = useMemo(() => cone([[0, -0.12], [0.12, -0.12], [0.3, 0.0], [0.33, 0.025], [0.365, 0.035], [0.4, 0.02], [0.42, -0.02]]), []);
  const small = useMemo(() => cone([[0, -0.04], [0.05, -0.04], [0.13, 0.0], [0.15, 0.01], [0.17, -0.01]]), []);

  // Idle: four kicks a loop. The woofer jumps, the ring flares and the cabinet leans into it.
  useLoop((m) => {
    const kick = Math.max(0, wave(m.t, 4)) ** 3 * (1 + m.hover * 0.7) + Math.abs(pressBounce(m.pressAge)) * 1.4;
    if (woofer.current) woofer.current.position.z = 0.575 + kick * 0.07;
    if (glow.current) glow.current.emissiveIntensity = 0.8 + kick * 0.9 + m.hover * 0.3;
    if (box.current) box.current.scale.set(1 + kick * 0.018, 1 - kick * 0.012, 1);
  });

  return (
    <IconMotion seed={86} float={0.03}>
      <group rotation={[0.04, 0.12, 0]} position={[0, -0.12, 0]} scale={1.12}>
        <group ref={box}>
          <RoundedBox args={[1.16, 1.78, 0.9]} radius={0.12} smoothness={8}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* Woofer: dark well, glowing ring, moving cone. */}
          <group position={[0, -0.27, 0]}>
            <mesh position={[0, 0, 0.452]}>
              <circleGeometry args={[0.45, 72]} />
              <meshStandardMaterial color="#101116" roughness={0.6} />
            </mesh>
            {/* The basket stands proud of the cabinet, so the cone has somewhere to fall. */}
            <mesh position={[0, 0, 0.51]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.44, 0.47, 0.13, 72, 1, true]} />
              <meshStandardMaterial color="#2B2D35" roughness={0.4} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0, 0.565]}>
              <torusGeometry args={[0.455, 0.034, 20, 96]} />
              <meshStandardMaterial ref={glow} color="#000000" emissive={light} emissiveIntensity={1} roughness={1} />
            </mesh>
            <group ref={woofer} position={[0, 0, 0.575]}>
              <mesh geometry={driver}>
                <meshPhysicalMaterial color="#2B2D35" roughness={0.42} clearcoat={0.5} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, 0, -0.115]} scale={[1, 1, 0.6]}>
                <sphereGeometry args={[0.125, 40, 28]} />
                <Shell finish={p.finish} />
              </mesh>
            </group>
          </group>
          {/* Tweeter */}
          <group position={[0, 0.49, 0.498]}>
            <mesh position={[0, 0, -0.045]}>
              <circleGeometry args={[0.2, 56]} />
              <meshStandardMaterial color="#101116" roughness={0.6} />
            </mesh>
            <mesh>
              <torusGeometry args={[0.2, 0.014, 16, 72]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
            </mesh>
            <mesh geometry={small}>
              <meshPhysicalMaterial color="#2B2D35" roughness={0.42} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0, -0.03]}>
              <sphereGeometry args={[0.055, 28, 20]} />
              <Shell finish={p.finish} />
            </mesh>
          </group>
          {/* Rubber feet */}
          {[-0.4, 0.4].flatMap((x) =>
            [-0.28, 0.28].map((zz) => (
              <mesh key={`${x}${zz}`} position={[x, -0.92, zz]}>
                <cylinderGeometry args={[0.08, 0.07, 0.08, 24]} />
                <meshStandardMaterial color="#1D1E24" roughness={0.7} />
              </mesh>
            )),
          )}
        </group>
      </group>
    </IconMotion>
  );
}
