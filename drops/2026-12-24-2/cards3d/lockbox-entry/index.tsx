import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Lockbox Entry',
  description: 'Feature card for self-guided viewings: a glossy key safe with a glowing keypad that types its own code, then the shackle pops. The light is seeded by the name.',
  tags: ['card', 'lockbox', 'key safe', 'real estate', 'access'],
};

export const schema = beamSchema({ name: 'Lockbox Entry' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'self-guided-tours': { name: 'Self-Guided Tours' },
  'agent-access': { name: 'Agent Access' },
  'tenant-keys': { name: 'Tenant Keys', finish: 'matte' },
  'desert-dusk': { lightMode: 'custom', light: '#FF8E5E' },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Order the four digits of the code are pressed in. */
const CODE = [0, 4, 2, 7];

export default function LockboxEntry(p: P) {
  const light = beamLight(p).color;
  const keys = useRef<(THREE.Group | null)[]>([]);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const shackle = useRef<THREE.Group>(null);
  const shackleGeo = useMemo(() => {
    const r = 0.36;
    const pts = [new THREE.Vector3(-r, -0.35, 0), new THREE.Vector3(-r, 0.12, 0)];
    for (let i = 1; i < 12; i++) {
      const a = Math.PI - (i / 12) * Math.PI;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.16 + Math.sin(a) * r, 0));
    }
    pts.push(new THREE.Vector3(r, 0.12, 0), new THREE.Vector3(r, -0.35, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 96, 0.085, 20);
  }, []);

  // Idle: four keys press in turn over the first half of the loop, then the
  // shackle pops up and settles. Hover brightens the pad; a click unlocks it.
  useLoop((m) => {
    const u = cycle(m.t);
    const press = Math.abs(pressBounce(m.pressAge));
    keys.current.forEach((k, i) => {
      const order = CODE.indexOf(i);
      const at = 0.1 + order * 0.1;
      const hit = order < 0 ? 0 : Math.max(0, 1 - Math.abs(u - at) / 0.045);
      if (k) k.position.z = -hit * 0.05;
      const mat = mats.current[i];
      if (mat) mat.emissiveIntensity = 0.75 + hit * 2.4 + blink(m.t, 0.6, 0.1) * 1.2 + m.hover * 0.6 + press * 2;
    });
    const pop = Math.max(blink(m.t, 0.64, 0.14), Math.min(1, press * 2.4), m.hover * 0.6);
    if (shackle.current) shackle.current.position.y = 0.5 + pop * 0.16;
  });

  return (
    <IconMotion seed={14}>
      <group position={[0, -0.32, 0]} rotation={[0.06, -0.3, 0]} scale={1.26}>
        <group ref={shackle} position={[0, 0.5, -0.05]}>
          <mesh geometry={shackleGeo}>
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.24} />
          </mesh>
        </group>
        {/* Case: back shell and a proud front door */}
        <RoundedBox args={[1.22, 1.24, 0.56]} radius={0.17} smoothness={8} position={[0, -0.12, -0.04]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        <RoundedBox args={[1.0, 1.02, 0.12]} radius={0.055} smoothness={6} position={[0, -0.12, 0.25]}>
          <Shell finish={p.finish} c="#E4E5EA" />
        </RoundedBox>
        {/* 3 x 3 keypad */}
        {Array.from({ length: 9 }, (_, i) => (
          <group key={i} position={[((i % 3) - 1) * 0.29, 0.17 - Math.floor(i / 3) * 0.29, 0.325]}>
            <group ref={(el) => void (keys.current[i] = el)}>
              <RoundedBox args={[0.21, 0.21, 0.09]} radius={0.04} smoothness={5}>
                <meshStandardMaterial ref={(el) => void (mats.current[i] = el)} color={light} emissive={light} emissiveIntensity={0.75} roughness={0.35} />
              </RoundedBox>
            </group>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
