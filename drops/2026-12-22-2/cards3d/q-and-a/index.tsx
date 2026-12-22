import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Q&A',
  description: 'Project card for Sala Q&A: a glossy white speech bubble with three glowing typing dots that ripple, lit by beams seeded from the project name.',
  tags: ['card', 'chat', 'q&a', 'questions', 'project'],
};

export const schema = beamSchema({ name: 'Q&A' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  polls: { name: 'Polls' },
  chat: { name: 'Live Chat' },
  rose: { lightMode: 'custom', light: '#F49CBB' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function QandA(p: P) {
  const light = beamLight(p).color;
  const dots = useRef<(THREE.Mesh | null)[]>([]);

  // Rounded bubble with a tail at the lower left, extruded with a soft bevel.
  const bubble = useMemo(() => {
    const s = new THREE.Shape();
    const w = 0.95;
    const h = 0.6;
    const r = 0.42;
    s.moveTo(-0.28, -h);
    s.lineTo(w - r, -h);
    s.quadraticCurveTo(w, -h, w, -h + r);
    s.lineTo(w, h - r);
    s.quadraticCurveTo(w, h, w - r, h);
    s.lineTo(-w + r, h);
    s.quadraticCurveTo(-w, h, -w, h - r);
    s.lineTo(-w, -h + r);
    s.quadraticCurveTo(-w, -h, -0.6, -h);
    s.lineTo(-0.74, -1.02); // tail tip
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.09, bevelSegments: 6, curveSegments: 24 });
    g.translate(0, 0, -0.11);
    return g;
  }, []);

  // Typing dots ripple left to right twice per loop; hover speeds the glow, click pops them.
  useLoop((m) => {
    dots.current.forEach((d, i) => {
      if (!d) return;
      const k = Math.max(0, wave(m.t, 2, -i * 0.12));
      d.position.z = 0.2 + k * 0.08;
      d.scale.setScalar(1 + k * 0.22 + Math.abs(pressBounce(m.pressAge)) * 0.5);
      (d.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.9 + k * 1.6 + m.hover * 0.8;
    });
  });

  return (
    <IconMotion seed={58}>
      <group position={[0, 0.05, 0]} rotation={[0.08, -0.35, 0.04]} scale={0.88}>
        <mesh geometry={bubble}>
          <Shell finish={p.finish} />
        </mesh>
        {[-0.38, 0, 0.38].map((x, i) => (
          <mesh key={i} ref={(el) => void (dots.current[i] = el)} position={[x, 0, 0.2]}>
            <sphereGeometry args={[0.14, 32, 32]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
