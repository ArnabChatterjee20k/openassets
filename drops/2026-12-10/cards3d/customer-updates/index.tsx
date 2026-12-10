import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Customer Updates',
  description: 'Project card for Chasen Customer Updates, which writes the "it\'s fixed" reply when the PR ships: a glossy white speech bubble with three glowing typing dots, lit by beams seeded from the name.',
  tags: ['card', 'chat', 'reply', 'customer', 'project'],
};

export const schema = beamSchema({ name: 'Customer Updates' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'release-notes': { name: 'Release Notes' },
  'status-page': { name: 'Status Page' },
  hanko: { lightMode: 'custom', light: '#FF6A4A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F2EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Rounded speech bubble with a tail at the bottom-left. */
function bubbleShape() {
  const w = 1.7, h = 1.1, r = 0.42;
  const x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2;
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r);
  s.quadraticCurveTo(x1, y1, x1 - r, y1);
  s.lineTo(x0 + r, y1);
  s.quadraticCurveTo(x0, y1, x0, y1 - r);
  s.lineTo(x0, y0 + r);
  // tail
  s.quadraticCurveTo(x0, y0 + 0.05, x0 - 0.2, y0 - 0.3);
  s.quadraticCurveTo(x0 + 0.2, y0 - 0.22, x0 + r, y0);
  return s;
}

export default function CustomerUpdates(p: P) {
  const light = beamLight(p).color;
  const geom = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(bubbleShape(), { depth: 0.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 6, curveSegments: 24 });
    g.translate(0, 0, -0.15);
    return g;
  }, []);
  const dots = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: the typing dots bounce in sequence (twice per loop). Hover types faster
  // and brighter; a click makes all three pop at once, like "sent".
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    dots.current.forEach((d, i) => {
      if (!d) return;
      const b = Math.max(0, wave(m.t, m.hover > 0.5 ? 4 : 2, -i * 0.14));
      d.position.y = b * 0.12 + Math.abs(press) * 0.15;
      d.scale.setScalar(1 + b * 0.15 + Math.abs(press) * 0.4);
      (d.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.1 + b * 1.1 + m.hover * 0.6;
    });
  });

  return (
    <IconMotion seed={91}>
      <group position={[0.05, 0.02, 0]} rotation={[0.18, -0.32, 0.04]} scale={1.2}>
        <mesh geometry={geom}>
          <Shell finish={p.finish} />
        </mesh>
        {[-0.42, 0, 0.42].map((x, i) => (
          <group key={i} position={[x, 0, 0.25]}>
            <mesh ref={(el) => void (dots.current[i] = el)}>
              <sphereGeometry args={[0.13, 32, 32]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} roughness={0.25} />
            </mesh>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
