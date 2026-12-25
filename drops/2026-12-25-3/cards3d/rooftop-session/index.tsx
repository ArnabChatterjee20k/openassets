import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Rooftop Session',
  description: 'Project card for the live acoustic video: a glossy white guitar whose sound hole glows in the card light. The light is seeded by the project name.',
  tags: ['card', 'music', 'guitar', 'acoustic', 'live session', 'project'],
};

export const schema = beamSchema({ name: 'Rooftop Session', light: '#FF8A4C' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'tour-2027': { name: 'Spring Tour 2027' },
  'guitar-tabs': { name: 'Guitar Tabs' },
  'kiln-fire': { lightMode: 'custom', light: '#FF7A3C' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E7ED" metalness={0.72} roughness={0.26} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Half the body outline, tail to neck: [along the neck, half-width]. */
const SIDE: [number, number][] = [[-0.62, 0.0], [-0.6, 0.22], [-0.46, 0.45], [-0.22, 0.54], [0.0, 0.46], [0.15, 0.36], [0.3, 0.35], [0.45, 0.4], [0.6, 0.33], [0.68, 0.14], [0.69, 0]];

export default function RooftopSession(p: P) {
  const light = beamLight(p).color;
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const guitar = useRef<THREE.Group>(null);
  const strings = useRef<(THREE.Mesh | null)[]>([]);

  const body = useMemo(() => {
    const outline = [...SIDE.map(([u, v]) => new THREE.Vector2(v, u)), ...SIDE.slice(1, -1).reverse().map(([u, v]) => new THREE.Vector2(-v, u))];
    const s = new THREE.Shape(new THREE.SplineCurve([...outline, outline[0]]).getPoints(120));
    const hole = new THREE.Path();
    hole.absarc(0, 0.24, 0.2, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 6, curveSegments: 40 });
    g.translate(0, 0, -0.1);
    return g;
  }, []);

  // Idle: strummed on the bar. The strings shiver, the sound hole answers. Hover strums harder; a click knocks it.
  useLoop((m) => {
    const strum = Math.max(0, wave(m.t, 2, 0.12)) ** 2;
    if (glow.current) glow.current.emissiveIntensity = 0.75 + strum * 0.8 + m.hover * 0.5 + Math.abs(pressBounce(m.pressAge)) * 1.5;
    if (guitar.current) guitar.current.rotation.z = -0.82 + wave(m.t, 1) * 0.06 + pressBounce(m.pressAge) * 0.25;
    strings.current.forEach((s, i) => {
      if (s) s.position.x = (i - 1.5) * 0.034 + Math.sin(m.t * Math.PI * 2 * 9 + i) * 0.007 * (strum + m.hover * 0.6);
    });
  });

  return (
    <IconMotion seed={23}>
      <group ref={guitar} rotation={[0.1, 0.1, -0.82]} position={[-0.4, -0.36, 0]} scale={1.24}>
        <mesh geometry={body}>
          <Shell finish={p.finish} />
        </mesh>
        {/* Light inside the body, seen through the hole. */}
        <mesh position={[0, 0.24, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.03, 48]} />
          <meshStandardMaterial ref={glow} color="#000000" emissive={light} emissiveIntensity={0.9} roughness={1} />
        </mesh>
        <mesh position={[0, 0.24, 0.155]}>
          <torusGeometry args={[0.19, 0.018, 16, 64]} />
          <meshStandardMaterial color="#2A2B31" roughness={0.4} />
        </mesh>
        {/* Bridge, neck, headstock with tuners. */}
        <RoundedBox args={[0.42, 0.085, 0.07]} radius={0.025} smoothness={4} position={[0, -0.24, 0.17]}>
          <meshStandardMaterial color="#2A2B31" roughness={0.35} />
        </RoundedBox>
        <RoundedBox args={[0.17, 1.05, 0.1]} radius={0.035} smoothness={4} position={[0, 0.99, 0.13]}>
          <meshStandardMaterial color="#34353D" roughness={0.35} />
        </RoundedBox>
        {[0.62, 0.76, 0.9, 1.04, 1.18, 1.32].map((y) => (
          <mesh key={y} position={[0, y, 0.182]}>
            <boxGeometry args={[0.15, 0.012, 0.008]} />
            <meshStandardMaterial color="#E9EAEE" metalness={0.6} roughness={0.3} />
          </mesh>
        ))}
        <RoundedBox args={[0.27, 0.42, 0.09]} radius={0.04} smoothness={5} position={[0, 1.66, 0.11]} rotation={[-0.14, 0, 0]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {[-1, 1].flatMap((side) =>
          [1.55, 1.67, 1.79].map((y) => (
            <mesh key={`${side}${y}`} position={[side * 0.17, y, 0.1]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.03, 0.05, 6, 12]} />
              <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.25} />
            </mesh>
          )),
        )}
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} ref={(el) => void (strings.current[i] = el)} position={[(i - 1.5) * 0.034, 0.64, 0.205]}>
            <cylinderGeometry args={[0.005, 0.005, 1.76, 6]} />
            <meshStandardMaterial color="#F6F6F8" metalness={0.7} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
