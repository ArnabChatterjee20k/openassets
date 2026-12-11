import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, clamp, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Prompt to Video',
  description: 'Project card for Reelway Prompt to Video: a glossy white clapperboard whose stick glows in the card light and claps once per loop.',
  tags: ['card', 'clapperboard', 'video', 'generate', 'project'],
};

export const schema = beamSchema({ name: 'Prompt to Video' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'text-to-reel': { name: 'Text to Reel' },
  'shorts-studio': { name: 'Shorts Studio' },
  orange: { lightMode: 'custom', light: '#FF7A00' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function PromptToVideo(p: P) {
  const light = beamLight(p).color;
  const hinge = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial[]>([]);

  const stripe = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.12, -0.11);
    s.lineTo(0.02, -0.11);
    s.lineTo(0.12, 0.11);
    s.lineTo(-0.02, 0.11);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false });
  }, []);

  // Idle: the stick lifts and claps shut once per loop, the stripes flare on the clap.
  // Hover holds it open; a click claps it immediately.
  useLoop((m) => {
    const press = clamp(Math.abs(pressBounce(m.pressAge)) * 3);
    const lift = Math.max(blink(m.t, 0.55, 0.16), m.hover) * 0.5 * (1 - press);
    if (hinge.current) hinge.current.rotation.z = 0.06 + lift;
    const clap = blink(m.t, 0.72, 0.05) + press;
    glow.current.forEach((g) => g && (g.emissiveIntensity = 1.1 + clap * 1.6 + (wave(m.t, 1) * 0.5 + 0.5) * 0.3));
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.18, -0.45, 0.04]} position={[0, -0.3, 0]} scale={1.15}>
        {/* slate */}
        <RoundedBox args={[1.7, 1.15, 0.18]} radius={0.07} smoothness={5}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* slate rule lines */}
        {[0.12, -0.14, -0.38].map((y, i) => (
          <mesh key={y} position={[i === 0 ? 0 : -0.3, y, 0.095]}>
            <boxGeometry args={[i === 0 ? 1.45 : 0.85, 0.03, 0.01]} />
            <meshStandardMaterial color="#B9BBC2" />
          </mesh>
        ))}
        {/* fixed striped bar on top of the slate */}
        <group position={[0, 0.7, 0]}>
          <RoundedBox args={[1.7, 0.24, 0.18]} radius={0.05} smoothness={4}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {[-0.6, -0.2, 0.2, 0.6].map((x) => (
            <mesh key={x} geometry={stripe} position={[x, 0, 0.09]} rotation={[0, 0, Math.PI]}>
              <meshStandardMaterial ref={(el) => void (el && (glow.current[glow.current.length] = el))} color={light} emissive={light} emissiveIntensity={1.2} />
            </mesh>
          ))}
        </group>
        {/* hinged stick */}
        <group ref={hinge} position={[-0.85, 0.83, 0]}>
          <group position={[0.85, 0.13, 0]}>
            <RoundedBox args={[1.7, 0.24, 0.18]} radius={0.05} smoothness={4}>
              <Shell finish={p.finish} />
            </RoundedBox>
            {[-0.6, -0.2, 0.2, 0.6].map((x) => (
              <mesh key={x} geometry={stripe} position={[x, 0, 0.09]}>
                <meshStandardMaterial ref={(el) => void (el && (glow.current[glow.current.length] = el))} color={light} emissive={light} emissiveIntensity={1.2} />
              </mesh>
            ))}
          </group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.24, 20]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
