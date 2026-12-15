import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Terminal Cube',
  description: 'The Burnish 2.0 hero: a rounded chrome cube whose face is a glass terminal with a >_ prompt and a blinking blue cursor. Scanlines sweep, the status light flickers; hover brightens the screen and a click flashes it.',
  tags: ['terminal', 'cli', 'developer', '3d', 'hero', 'chrome'],
};

export const schema = z.object({
  material: select(['chrome', 'glossy', 'clay', 'glass'], 'Material').default('chrome'),
  body: color('Body').default('#D5DAE3'),
  screen: color('Screen').default('#0B0E1A'),
  glow: color('Cursor glow').default('#3D5AFE'),
  led: color('Status light').default('#FF3DB4'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#F3F4F7' },
  clay: { material: 'clay', body: '#C9C1EE', screen: '#231942', glow: '#7CF0D6', led: '#FF8FB8' },
  glass: { material: 'glass', body: '#CFE0FF', led: '#3D5AFE' },
  acid: { material: 'glossy', body: '#1C1C1F', screen: '#050505', glow: '#C6FF00', led: '#FF00E5' },
  calm: { mood: 'calm' },
};

type P = z.infer<typeof schema>;

function Body({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'chrome':
      return <meshStandardMaterial color={c} metalness={0.92} roughness={0.36} envMapIntensity={1.6} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.12} transmission={0.9} thickness={0.6} ior={1.3} iridescence={0.6} clearcoat={1} attenuationColor={c} attenuationDistance={6} />;
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
  }
}

const FACE = 0.81; // z of the front face

export default function TerminalCube(p: P) {
  const lively = p.mood === 'lively';
  const cursor = useRef<THREE.Mesh>(null);
  const prompt = useRef<THREE.Group>(null);
  const scan = useRef<THREE.Mesh>(null);
  const led = useRef<THREE.Mesh>(null);
  const screenGlow = useRef<THREE.Mesh>(null);

  // Idle: cursor blinks, a scanline sweeps, the status light flickers.
  // Hover lights the screen up; a click flashes the cursor and prompt.
  useLoop((m) => {
    const hit = Math.abs(pressBounce(m.pressAge)) * 2.5;
    if (cursor.current) {
      const on = cycle(m.t, lively ? 4 : 2) < 0.55 ? 1 : 0.08;
      const mat = cursor.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = on * (1.6 + m.hover * 1.4) + hit;
      mat.opacity = 0.25 + on * 0.75;
    }
    if (prompt.current) {
      prompt.current.position.x = -0.38 + wave(m.t, 1) * 0.015 * (lively ? 1 : 0);
      prompt.current.children.forEach((c) => {
        const mat = (c as THREE.Mesh).material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.9 + m.hover * 0.9 + hit;
      });
    }
    if (scan.current) {
      const u = cycle(m.t, lively ? 2 : 1);
      scan.current.position.y = 0.42 - u * 0.84;
      (scan.current.material as THREE.MeshBasicMaterial).opacity = Math.sin(Math.PI * u) * (0.32 + m.hover * 0.2);
    }
    if (led.current) {
      const f = Math.max(flicker(m.t, 0.3), blink(t2(m.t), 0.8, 0.06) * (lively ? 1 : 0.4));
      (led.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.6 + f * 2.6 + m.hover;
    }
    if (screenGlow.current) {
      (screenGlow.current.material as THREE.MeshBasicMaterial).opacity = 0.06 + m.hover * 0.12 + hit * 0.1;
    }
  });

  const glyph = <meshStandardMaterial color={p.glow} emissive={p.glow} emissiveIntensity={1} toneMapped={false} />;

  return (
    <IconMotion seed={31} sway={0.1}>
      <group rotation={[0.16, 0.32, 0]} position={[0, -0.05, 0]} scale={0.95}>
        {/* body */}
        <RoundedBox args={[1.7, 1.7, 1.6]} radius={0.26} smoothness={6} castShadow>
          <Body kind={p.material} c={p.body} />
        </RoundedBox>
        {/* inset bezel + dark glass screen */}
        <RoundedBox args={[1.38, 1.22, 0.06]} radius={0.1} smoothness={4} position={[0, -0.05, FACE - 0.01]}>
          <meshStandardMaterial color="#2A2F3D" metalness={0.6} roughness={0.35} />
        </RoundedBox>
        <RoundedBox args={[1.28, 1.12, 0.05]} radius={0.08} smoothness={4} position={[0, -0.05, FACE + 0.015]}>
          <meshPhysicalMaterial color={p.screen} roughness={0.45} clearcoat={0.3} clearcoatRoughness={0.5} />
        </RoundedBox>
        {/* soft screen light */}
        <mesh ref={screenGlow} position={[0, -0.05, FACE + 0.045]}>
          <planeGeometry args={[1.22, 1.06]} />
          <meshBasicMaterial color={p.glow} transparent opacity={0.06} toneMapped={false} />
        </mesh>
        {/* title bar dots */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[-0.48 + i * 0.12, 0.38, FACE + 0.05]}>
            <circleGeometry args={[0.035, 24]} />
            <meshStandardMaterial color={i === 0 ? p.led : '#5B6274'} emissive={i === 0 ? p.led : '#000000'} emissiveIntensity={0.6} />
          </mesh>
        ))}
        {/* >_ prompt */}
        <group ref={prompt} position={[-0.38, -0.08, FACE + 0.055]} scale={1.35}>
          <mesh position={[0, 0.075, 0]} rotation={[0, 0, -0.62]}>
            <boxGeometry args={[0.24, 0.07, 0.02]} />
            {glyph}
          </mesh>
          <mesh position={[0, -0.075, 0]} rotation={[0, 0, 0.62]}>
            <boxGeometry args={[0.24, 0.07, 0.02]} />
            {glyph}
          </mesh>
          <mesh position={[0.3, -0.16, 0]}>
            <boxGeometry args={[0.22, 0.06, 0.02]} />
            {glyph}
          </mesh>
        </group>
        {/* cursor block */}
        <mesh ref={cursor} position={[0.29, -0.16, FACE + 0.06]}>
          <boxGeometry args={[0.15, 0.3, 0.025]} />
          <meshStandardMaterial color={p.glow} emissive={p.glow} emissiveIntensity={1.6} transparent toneMapped={false} />
        </mesh>
        {/* scanline */}
        <mesh ref={scan} position={[0, 0, FACE + 0.05]}>
          <planeGeometry args={[1.22, 0.05]} />
          <meshBasicMaterial color={p.glow} transparent opacity={0.15} toneMapped={false} />
        </mesh>
        {/* status light on the top */}
        <mesh position={[0.5, 0.86, 0.45]}>
          <cylinderGeometry args={[0.09, 0.1, 0.05, 32]} />
          <meshStandardMaterial color="#2A2F3D" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh ref={led} position={[0.5, 0.9, 0.45]}>
          <sphereGeometry args={[0.065, 24, 16]} />
          <meshStandardMaterial color={p.led} emissive={p.led} emissiveIntensity={1} toneMapped={false} />
        </mesh>
        {/* vent grooves on the right side */}
        {[0, 1, 2].map((i) => (
          <RoundedBox key={i} args={[0.02, 0.06, 0.9]} radius={0.01} smoothness={2} position={[0.851, 0.25 - i * 0.16, -0.05]}>
            <meshStandardMaterial color="#3A4050" metalness={0.5} roughness={0.4} />
          </RoundedBox>
        ))}
      </group>
    </IconMotion>
  );
}

/** Offsets the LED's soft blink half a loop from the flicker. */
const t2 = (t: number) => t + 2;
