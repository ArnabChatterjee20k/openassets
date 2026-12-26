import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Leak Scanner',
  description: 'Project card for Crimp Leak Scanner: a glossy magnifier passes over a masked secret and one bead lights up. The light is seeded by the project name.',
  tags: ['card', 'scanner', 'magnifier', 'secrets', 'project'],
};

export const schema = beamSchema({ name: 'Leak Scanner' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'chat-monitor': { name: 'Chat Monitor' },
  'code-review': { name: 'Pull Request Checks' },
  'crimp-red': { lightMode: 'custom', light: '#FF2F55' },
  chrome: { finish: 'chrome', name: 'Threat Intel' },
  matte: { finish: 'matte', beams: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E7ED" metalness={0.75} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

// [x, radius]: small outside the lens, magnified under it.
const BEADS = [[-1.18, 0.085], [-0.92, 0.085], [-0.4, 0.13], [0, 0.2], [0.4, 0.13], [0.92, 0.085], [1.18, 0.085]] as const;

export default function LeakScanner(p: P) {
  const light = beamLight(p).color;
  const lens = useRef<THREE.Group>(null);
  const bead = useRef<THREE.MeshStandardMaterial>(null);
  const hot = useRef<THREE.Mesh>(null);

  // The lens circles over the secret; the leaked bead flares when it is centred.
  useLoop((m) => {
    const hit = blink(m.t, 0.3, 0.07) + blink(m.t, 0.8, 0.07);
    const press = pressBounce(m.pressAge);
    if (lens.current) {
      lens.current.position.x = wave(m.t, 1) * 0.1;
      lens.current.position.y = (1 - Math.cos((m.t / 4) * Math.PI * 2)) * 0.035;
      lens.current.rotation.z = wave(m.t, 1, 0) * 0.07 + press * 0.3;
    }
    if (bead.current) bead.current.emissiveIntensity = 0.85 + hit * 1.6 + m.hover * 0.8 + Math.abs(press) * 2;
    hot.current?.scale.setScalar(1 + hit * 0.18 + m.hover * 0.1);
  });

  return (
    <IconMotion seed={12}>
      <group position={[0.06, 0.2, 0]} rotation={[0.05, -0.12, 0]} scale={1.2}>
        {/* The masked secret: a row of beads, one leaking. */}
        {BEADS.map(([x, r]) => (
          <mesh key={x} ref={x === 0 ? hot : undefined} position={[x, 0, -0.02]}>
            <sphereGeometry args={[r, 40, 32]} />
            {x === 0 ? <meshStandardMaterial ref={bead} color={light} emissive={light} emissiveIntensity={0.85} roughness={0.3} /> : <Shell finish={p.finish} color="#C9CBD2" />}
          </mesh>
        ))}
        <group ref={lens}>
          <mesh>
            <torusGeometry args={[0.66, 0.115, 32, 96]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* Glass, with one soft reflection across it. */}
          <mesh position={[0, 0, 0.09]}>
            <circleGeometry args={[0.6, 64]} />
            <meshPhysicalMaterial color="#ffffff" transparent opacity={0.1} roughness={0.05} clearcoat={1} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0, 0.1]} rotation={[0, 0, 2.0]}>
            <ringGeometry args={[0.46, 0.5, 40, 1, 0, 0.9]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.55} depthWrite={false} />
          </mesh>
          <group rotation={[0, 0, -Math.PI / 4]}>
            <mesh position={[0, -0.86, 0]}>
              <cylinderGeometry args={[0.1, 0.12, 0.24, 36]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
            </mesh>
            <mesh position={[0, -1.28, 0]}>
              <capsuleGeometry args={[0.18, 0.5, 14, 36]} />
              <Shell finish={p.finish} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
