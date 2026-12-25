import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Help Center',
  description: 'Feature card for the Unknot Help Center: a glossy white lifebuoy whose four bands glow and chase round the ring.',
  tags: ['card', 'support', 'help center', 'lifebuoy', 'faq', 'feature'],
};

export const schema = beamSchema({ name: 'Help Center', light: '#00D1BF' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'knowledge-base': { name: 'Knowledge Base' },
  'guided-setup': { name: 'Guided Setup' },
  'answer-teal': { lightMode: 'custom', light: '#00D1BF' },
  chrome: { finish: 'chrome', name: 'Community' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.34} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const QUARTERS = [0, 1, 2, 3].map((i) => Math.PI / 4 + (i * Math.PI) / 2);

export default function HelpCenterCard(p: P) {
  const light = beamLight(p).color;
  const bands = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const ring = useRef<THREE.Group>(null);

  // Grab rope: hangs slack between the four bands, outside the ring.
  const ropes = useMemo(
    () =>
      QUARTERS.map((a) => {
        const pts = Array.from({ length: 13 }, (_, k) => {
          const t = k / 12;
          const ang = a + 0.16 + t * (Math.PI / 2 - 0.32);
          const r = 0.985 + Math.sin(t * Math.PI) * 0.12;
          return new THREE.Vector3(Math.cos(ang) * r, Math.sin(ang) * r, 0);
        });
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.032, 12);
      }),
    [],
  );

  // Bands light in turn; the ring rocks like it is afloat. Hover rocks more, click spins it.
  useLoop((m) => {
    bands.current.forEach((b, i) => b && (b.emissiveIntensity = 0.5 + wave(m.t, 2, -i / 4) * 0.42 + m.hover * 0.3 +Math.abs(pressBounce(m.pressAge)) * 2));
    if (ring.current) {
      const press = Number.isFinite(m.pressAge) ? Math.min(1, m.pressAge / 1.2) : 1;
      ring.current.rotation.z = Math.sin((m.t / 4) * Math.PI * 2) * (0.4 + m.hover * 0.15) + (1 - (1 - press) ** 3) * Math.PI * 2;
    }
  });

  return (
    <IconMotion seed={58}>
      <group position={[0, -0.06, 0]} rotation={[-0.12, 0.12, 0]} scale={1.2}>
        <group ref={ring}>
          <mesh scale={[1, 1, 0.92]}>
            <torusGeometry args={[0.7, 0.27, 48, 112]} />
            <Shell finish={p.finish} />
          </mesh>
          {QUARTERS.map((a, i) => (
            <group key={i}>
              <mesh rotation={[0, 0, a - 0.2]} scale={[1, 1, 0.94]}>
                <torusGeometry args={[0.7, 0.282, 40, 24, 0.4]} />
                <meshStandardMaterial ref={(el) => void (bands.current[i] = el)} color={light} emissive={light} emissiveIntensity={1} roughness={0.35} />
              </mesh>
              <mesh geometry={ropes[i]}>
                <Shell finish={p.finish === 'chrome' ? 'chrome' : 'matte'} color="#E9E9EE" />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
