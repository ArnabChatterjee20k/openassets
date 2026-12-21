import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Strength Log',
  description: 'Project card for Plinth Strength Log: a glossy white dumbbell with glowing collars that rolls gently and flashes on a new PR, lit by beams seeded from the project name.',
  tags: ['card', 'strength', 'dumbbell', 'gym', 'project'],
};

export const schema = beamSchema({ name: 'Strength Log' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'pr-tracker': { name: 'PR Tracker' },
  'coach-mode': { name: 'Coach Mode' },
  yellow: { lightMode: 'custom', light: '#FFE45C' },
  matte: { finish: 'matte', beams: 0.6 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function StrengthLog(p: P) {
  const light = beamLight(p).color;
  const bell = useRef<THREE.Group>(null);
  const collars = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // Idle: the dumbbell rolls a little about its bar and the collars pulse,
  // with a "PR" flash once per loop. Hover rolls further; a click spins it.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (bell.current) bell.current.rotation.x = wave(m.t, 1) * (0.35 + m.hover * 0.3) + press * 1.2;
    const k = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + blink(m.t, 0.75, 0.05) * 2.5 + m.hover * 0.7 + Math.abs(press) * 3;
    collars.current.forEach((c) => c && (c.emissiveIntensity = k));
  });

  const plate = (x: number, r: number, w: number, key: string) => (
    <mesh key={key} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[r, r, w, 64]} />
      <Shell finish={p.finish} />
    </mesh>
  );

  return (
    <IconMotion seed={88}>
      <group rotation={[0.3, 0.32, 0.12]} position={[0, -0.12, 0]} scale={1.35}>
        <group ref={bell}>
          {/* knurled bar */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.075, 0.075, 1.5, 32]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.35} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              {plate(s * 0.56, 0.48, 0.16, `a${s}`)}
              {plate(s * 0.7, 0.4, 0.12, `b${s}`)}
              {/* rounded plate rims */}
              <mesh position={[s * 0.56, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.48, 0.04, 16, 64]} />
                <Shell finish={p.finish} />
              </mesh>
              {/* glowing collar */}
              <mesh position={[s * 0.42, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.11, 0.04, 16, 48]} />
                <meshStandardMaterial ref={(el) => void (collars.current[s > 0 ? 1 : 0] = el)} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
              </mesh>
              {/* end cap */}
              <mesh position={[s * 0.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.1, 0.1, 0.06, 32]} />
                <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
