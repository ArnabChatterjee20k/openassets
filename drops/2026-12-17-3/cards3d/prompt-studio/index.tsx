import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Prompt Studio',
  description: 'Project card for Lapel Prompt Studio, where you describe a widget: a glossy white chat bubble whose three typing dots glow and bounce in the beam light.',
  tags: ['card', 'prompt', 'chat', 'ai', 'project'],
};

export const schema = beamSchema({ name: 'Prompt Studio' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ask-lapel': { name: 'Ask Lapel' },
  'widget-ideas': { name: 'Widget Ideas' },
  gold: { lightMode: 'custom', light: '#C9A45C', background: '#0D0D0F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E6EB" metalness={0.9} roughness={0.34} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F3F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function PromptStudio(p: P) {
  const light = beamLight(p).color;
  const dots = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Bubble tail: a rounded wedge extruded and bevelled.
  const tail = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.1, 0.1);
    s.lineTo(0.22, 0.1);
    s.quadraticCurveTo(0.0, -0.12, -0.28, -0.32);
    s.quadraticCurveTo(-0.08, -0.1, -0.1, 0.1);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4 });
    g.translate(0, 0, -0.12);
    return g;
  }, []);

  // Typing dots: a travelling bounce (2 per loop), faster and brighter on hover; a click makes all three jump.
  useLoop((m) => {
    const pop = pressBounce(m.pressAge);
    dots.current.forEach((d, i) => {
      if (!d) return;
      const b = Math.max(0, wave(m.t, 2, -i * 0.12));
      d.position.y = b * (0.09 + m.hover * 0.05) + Math.abs(pop) * 0.12;
      const mat = mats.current[i];
      if (mat) mat.emissiveIntensity = 1 + b * 1.6 + m.hover * 0.8;
    });
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.18, -0.4, 0.04]} position={[0.05, 0.08, 0]} scale={1.4}>
        <RoundedBox args={[1.6, 0.95, 0.3]} radius={0.15} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <mesh geometry={tail} position={[-0.42, -0.5, 0]}>
          <Shell finish={p.finish} />
        </mesh>
        {[-0.38, 0, 0.38].map((x, i) => (
          <mesh key={i} ref={(el) => void (dots.current[i] = el)} position={[x, 0, 0.17]}>
            <sphereGeometry args={[0.11, 32, 32]} />
            <meshStandardMaterial ref={(el) => void (mats.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
