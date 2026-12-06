import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select, toggle } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Video Gift Box',
  description:
    'Sleighmail’s landing-page hero: a ribboned gift box with a glowing play tag. The lid peeks open and light spills out, the bow wiggles and a gold star orbits; hover lifts the lid, a click pops it.',
  tags: ['gift', 'video', 'christmas', '3d', 'hero', 'play'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  boxColor: color('Box').default('#FF4F6D'),
  ribbonColor: color('Ribbon').default('#FFB627'),
  tagColor: color('Play tag').default('#FFEDE1'),
  glowColor: color('Inner glow').default('#FFC94D'),
  star: toggle('Orbiting star').default(true),
  mood: select(['sleepy', 'excited'], 'Mood').default('excited'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay', boxColor: '#FF8FA3', ribbonColor: '#7B2CBF', glowColor: '#FFB627' },
  plum: { boxColor: '#7B2CBF', ribbonColor: '#FFB627', tagColor: '#FFD3C2', glowColor: '#FF4F6D' },
  metal: { material: 'metal', boxColor: '#E8C27A', ribbonColor: '#C8304E', tagColor: '#FFF4EA' },
  glass: { material: 'glass', boxColor: '#F3D9FF', ribbonColor: '#FF4F6D', glowColor: '#FFB627', star: false },
  sleepy: { mood: 'sleepy', boxColor: '#8ED1E0', ribbonColor: '#FF4F6D', glowColor: '#FFE7A8' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.06} transmission={1} thickness={1.2} ior={1.4} iridescence={0.3} attenuationColor={c} attenuationDistance={2.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.24} clearcoat={1} clearcoatRoughness={0.08} />;
  }
}

function Ribbon({ c, kind }: { c: string; kind: P['material'] }) {
  // Satin: glossy and slightly sheened, metallic when the box is metal.
  return kind === 'metal' ? (
    <meshStandardMaterial color={c} roughness={0.28} metalness={0.8} />
  ) : (
    <meshPhysicalMaterial color={c} roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.2} />
  );
}

const W = 1.5; // box footprint
const H = 1.05; // box height
const BASE = -1.2; // box bottom sits on the contact shadow
const SPARKS: [number, number][] = [[-0.35, 0.25], [0.3, 0.1], [0.05, 0.4], [-0.1, -0.2], [0.4, -0.3]];

export default function VideoGiftBox(p: P) {
  const lid = useRef<THREE.Group>(null);
  const bow = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const sparks = useRef<(THREE.Mesh | null)[]>([]);
  const star = useRef<THREE.Group>(null);
  const play = useRef<THREE.MeshStandardMaterial>(null);
  const excited = p.mood === 'excited';

  const starGeo = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? 0.075 : 0.17;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 4 });
    g.center();
    return g;
  }, []);

  const playGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.06, -0.08);
    s.lineTo(0.09, 0);
    s.lineTo(-0.06, 0.08);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 3 });
    g.center();
    return g;
  }, []);

  // Idle: the lid peeks (once per loop when sleepy, twice when excited) and light
  // spills out; the bow wiggles; the star orbits. Hover lifts the lid; a click pops it.
  useLoop((m) => {
    const cycles = excited ? 2 : 1;
    const peek = Math.pow(Math.max(0, wave(m.t, cycles, -0.25) * 0.5 + 0.5), 6) * (excited ? 0.42 : 0.26);
    const pop = Math.abs(pressBounce(m.pressAge)) * 1.1;
    const open = Math.min(1.1, peek + m.hover * 0.38 + pop);
    if (lid.current) {
      lid.current.rotation.x = -open;
      lid.current.position.y = H + open * 0.08;
    }
    if (bow.current) bow.current.rotation.z = wave(m.t, excited ? 4 : 2) * 0.07 + pop * 0.15;
    if (glow.current) glow.current.emissiveIntensity = 0.4 + open * 5;
    // Sparks rise out of the gap while the lid is up.
    sparks.current.forEach((s, i) => {
      if (!s) return;
      const u = cycle(m.t, 2, i * 0.27);
      s.position.y = H + 0.1 + u * 0.9;
      s.position.x = s.userData.x + Math.sin(u * 6 + i) * 0.06;
      s.scale.setScalar(Math.max(0.001, Math.min(1, open * 3) * Math.sin(Math.PI * u)));
    });
    if (play.current) play.current.emissiveIntensity = 0.6 + (wave(m.t, 2) * 0.5 + 0.5) * 0.5 + m.hover * 0.6;
    if (star.current) {
      const a = cycle(m.t, 1) * Math.PI * 2;
      const jump = Math.max(0, pressBounce(m.pressAge)) * 0.5;
      star.current.position.set(Math.sin(a + 2.3) * 1.45, 0.75 + wave(m.t, 2) * 0.08 + jump, Math.cos(a + 2.3) * 1.25);
      star.current.rotation.y = a * 2;
    }
  });

  return (
    <IconMotion seed={41} float={0.05}>
      <group rotation={[0.32, -0.62, 0]} position={[0, 0.05, 0]}>
        <group position={[0, BASE, 0]}>
          {/* box */}
          <RoundedBox args={[W, H, W]} radius={0.08} smoothness={5} position={[0, H / 2, 0]}>
            <Surface kind={p.material} c={p.boxColor} />
          </RoundedBox>
          {/* ribbon bands wrap all four sides */}
          <RoundedBox args={[0.26, H + 0.01, W + 0.03]} radius={0.03} smoothness={3} position={[0, H / 2, 0]}>
            <Ribbon c={p.ribbonColor} kind={p.material} />
          </RoundedBox>
          <RoundedBox args={[W + 0.03, H + 0.01, 0.26]} radius={0.03} smoothness={3} position={[0, H / 2, 0]}>
            <Ribbon c={p.ribbonColor} kind={p.material} />
          </RoundedBox>
          {/* the light inside: visible only when the lid lifts */}
          <mesh position={[0, H + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[W - 0.12, W - 0.12]} />
            <meshStandardMaterial ref={glow} color={p.glowColor} emissive={p.glowColor} emissiveIntensity={0.4} />
          </mesh>
          {SPARKS.map(([x, z], i) => (
            <mesh key={i} ref={(el) => void (sparks.current[i] = el)} position={[x, H, z]} userData={{ x }} scale={0.001}>
              <sphereGeometry args={[0.05, 16, 16]} />
              <meshStandardMaterial color={p.glowColor} emissive={p.glowColor} emissiveIntensity={3} />
            </mesh>
          ))}

          {/* lid hinges on its back edge */}
          <group ref={lid} position={[0, H, -W / 2 - 0.04]}>
            <group position={[0, 0.12, W / 2 + 0.04]}>
              <RoundedBox args={[W + 0.1, 0.26, W + 0.1]} radius={0.07} smoothness={5}>
                <Surface kind={p.material} c={p.boxColor} />
              </RoundedBox>
              <RoundedBox args={[0.27, 0.27, W + 0.12]} radius={0.03} smoothness={3}>
                <Ribbon c={p.ribbonColor} kind={p.material} />
              </RoundedBox>
              <RoundedBox args={[W + 0.12, 0.27, 0.27]} radius={0.03} smoothness={3}>
                <Ribbon c={p.ribbonColor} kind={p.material} />
              </RoundedBox>
              {/* bow: two flattened loops, two tails and a knot */}
              <group ref={bow} position={[0, 0.2, 0]}>
                {[-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.25, 0.14, 0]} rotation={[0.2, s * 0.35, s * -0.7]} scale={[1.1, 0.8, 0.7]}>
                    <torusGeometry args={[0.17, 0.1, 24, 48]} />
                    <Ribbon c={p.ribbonColor} kind={p.material} />
                  </mesh>
                ))}
                {[-1, 1].map((s) => (
                  <RoundedBox key={`t${s}`} args={[0.12, 0.34, 0.04]} radius={0.02} smoothness={3} position={[s * 0.14, -0.04, 0.16]} rotation={[0.5, 0, s * 0.5]}>
                    <Ribbon c={p.ribbonColor} kind={p.material} />
                  </RoundedBox>
                ))}
                <mesh position={[0, 0.06, 0]} scale={[1, 0.85, 0.9]}>
                  <sphereGeometry args={[0.12, 32, 32]} />
                  <Ribbon c={p.ribbonColor} kind={p.material} />
                </mesh>
              </group>
            </group>
          </group>

          {/* play tag, tied to the front ribbon */}
          <group position={[0.42, H * 0.55, W / 2 + 0.05]} rotation={[0, 0, -0.12]}>
            <RoundedBox args={[0.5, 0.36, 0.05]} radius={0.04} smoothness={4}>
              <meshPhysicalMaterial color={p.tagColor} roughness={0.35} clearcoat={0.6} />
            </RoundedBox>
            <mesh geometry={playGeo} position={[0.02, 0, 0.04]}>
              <meshStandardMaterial ref={play} color={p.boxColor} emissive={p.boxColor} emissiveIntensity={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[-0.18, 0.11, 0.03]}>
              <torusGeometry args={[0.03, 0.01, 8, 20]} />
              <meshStandardMaterial color="#C9A45C" metalness={1} roughness={0.3} />
            </mesh>
          </group>
        </group>

        {p.star && (
          <group ref={star} position={[Math.sin(2.3) * 1.45, 0.75, Math.cos(2.3) * 1.25]}>
            <mesh geometry={starGeo}>
              <meshPhysicalMaterial color={p.ribbonColor === '#FFB627' ? '#FFC94D' : '#FFD166'} emissive="#FFB627" emissiveIntensity={0.9} roughness={0.25} clearcoat={1} />
            </mesh>
          </group>
        )}
      </group>
    </IconMotion>
  );
}
