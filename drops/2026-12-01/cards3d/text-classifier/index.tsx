import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Text Classifier',
  description: 'Project card for Tessel’s Text Classifier: a puffy white speech bubble with three glowing dots that “type” in a loop.',
  tags: ['card', 'speech bubble', 'text', 'nlp', 'project'],
};

export const schema = beamSchema({ name: 'Text Classifier' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'review-sentiment': { name: 'Review Sentiment' },
  'homework-helper': { name: 'Homework Helper' },
  yellow: { lightMode: 'custom', light: '#F2B90F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEA" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3EF" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function TextClassifierCard(p: P) {
  const light = beamLight(p).color;
  const dots = useRef<(THREE.Mesh | null)[]>([]);

  // Rounded bubble with a tail, extruded with soft bevels.
  const bubble = useMemo(() => {
    const w = 1.5, h = 0.95, r = 0.38;
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(-0.2, -h / 2);
    s.lineTo(-0.42, -h / 2 - 0.32);
    s.lineTo(-0.48, -h / 2);
    s.lineTo(-w / 2 + r, -h / 2);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2, -h / 2 + r);
    s.lineTo(-w / 2, h / 2 - r);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2 + r, h / 2);
    s.lineTo(w / 2 - r, h / 2);
    s.quadraticCurveTo(w / 2, h / 2, w / 2, h / 2 - r);
    s.lineTo(w / 2, -h / 2 + r);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2 - r, -h / 2);
    s.lineTo(-0.2, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 8, curveSegments: 24 });
    g.translate(0, 0, -0.15);
    return g;
  }, []);

  // Typing dots: each hops in turn (4 hops per loop); hover speeds the glow; click makes them all jump.
  useLoop((m) => {
    const pop = Math.max(0, pressBounce(m.pressAge));
    dots.current.forEach((d, i) => {
      if (!d) return;
      const hop = Math.max(0, wave(m.t, 4, -i * 0.15));
      d.position.y = 0.02 + hop * 0.1 + pop * 0.2;
      (d.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.9 + hop * 1.4 + m.hover * 0.8;
    });
  });

  return (
    <IconMotion seed={88}>
      <group rotation={[0.12, -0.42, 0.06]} position={[0, 0.02, 0]} scale={1.18}>
        <mesh geometry={bubble}>
          <Shell finish={p.finish} />
        </mesh>
        {[-0.34, 0, 0.34].map((x, i) => (
          <mesh key={i} ref={(el) => void (dots.current[i] = el)} position={[x, 0.02, 0.27]}>
            <sphereGeometry args={[0.1, 32, 32]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
