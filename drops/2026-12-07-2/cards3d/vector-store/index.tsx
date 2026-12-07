import { useRef } from 'react';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Vector Store',
  description: 'Project card for the Magpie Vector Store: a stack of three glossy white database drums with glowing seams, where the image and text embeddings live.',
  tags: ['card', 'database', 'vectors', 'index', 'project'],
};

export const schema = beamSchema({ name: 'Vector Store' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'embeddings-index': { name: 'Embeddings Index' },
  'hybrid-search': { name: 'Hybrid Search' },
  cobalt: { lightMode: 'custom', light: '#3B7BFF' },
  matte: { finish: 'matte', glow: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F2EE" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const R = 0.62;
const H = 0.34;

export default function VectorStore(p: P) {
  const light = beamLight(p).color;
  const seams = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const drums = useRef<(THREE.Group | null)[]>([]);
  const leds = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Idle: a pulse of light climbs the seams (a write going in) twice per loop and
  // the status LEDs chase. Hover lights every seam; a click jolts the drums apart.
  useLoop((m) => {
    const pop = pressBounce(m.pressAge);
    const u = cycle(m.t, 2);
    seams.current.forEach((s, i) => {
      if (!s) return;
      const d = Math.abs(u - i / 3);
      s.emissiveIntensity = 0.7 + Math.max(0, 1 - d * 5) * 2.2 + m.hover * 1.2;
    });
    drums.current.forEach((g, i) => {
      if (g) g.position.y = (i - 1) * (H + 0.08) + (i - 1) * Math.abs(pop) * 0.12 + wave(m.t, 1, i * 0.1) * 0.01;
    });
    leds.current.forEach((l, i) => {
      if (l) l.emissiveIntensity = cycle(m.t, 4, -i / 3) < 0.33 ? 3 : 0.4;
    });
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[0.32, -0.4, 0]} position={[0, -0.05, 0]} scale={1.2}>
        {[0, 1, 2].map((i) => (
          <group key={i} ref={(el) => void (drums.current[i] = el)} position={[0, (i - 1) * (H + 0.08), 0]}>
            <mesh>
              <cylinderGeometry args={[R, R, H, 64]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* soft rounded rims */}
            <mesh position={[0, H / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[R - 0.03, 0.035, 16, 64]} />
              <Shell finish={p.finish} />
            </mesh>
            <mesh position={[0, -H / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[R - 0.03, 0.035, 16, 64]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* glowing seam below each drum */}
            <mesh position={[0, -H / 2 - 0.04, 0]}>
              <cylinderGeometry args={[R - 0.015, R - 0.015, 0.07, 64]} />
              <meshStandardMaterial ref={(el) => void (seams.current[i] = el)} color={light} emissive={light} emissiveIntensity={1} roughness={0.3} />
            </mesh>
            {/* status LED on the front */}
            <mesh position={[R * 0.55, 0, R * 0.84]}>
              <sphereGeometry args={[0.06, 16, 16]} />
              <meshStandardMaterial ref={(el) => void (leds.current[i] = el)} color={light} emissive={light} emissiveIntensity={1} />
            </mesh>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
