import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Helpdesk',
  description: 'Project card for Iris, Ensemble’s support teammate: a glossy white headset with a glowing mic tip and ear rings, lit by beams seeded from the project name.',
  tags: ['card', 'support', 'helpdesk', 'headset', 'ai teammate'],
};

export const schema = beamSchema({ name: 'Helpdesk' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'iris-support': { name: 'Iris · Support' },
  'live-chat': { name: 'Live Chat' },
  pink: { lightMode: 'custom', light: '#FF5C8A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#F2F4F8" metalness={0.9} roughness={0.4} envMapIntensity={2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Helpdesk(p: P) {
  const light = beamLight(p).color;
  const tip = useRef<THREE.MeshStandardMaterial>(null);
  const rings = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const boom = useRef<THREE.Group>(null);
  // Mic boom: a smooth tube curving from the left cup down and forward to the mouth.
  const boomGeo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.02, -0.28, 0.2),
      new THREE.Vector3(0.14, -0.5, 0.46),
      new THREE.Vector3(0.4, -0.56, 0.6),
    ]);
    return new THREE.TubeGeometry(c, 48, 0.04, 16, false);
  }, []);

  // Idle: mic tip pulses like someone talking; ear rings blink "on call".
  // Hover brightens everything; click swings the mic boom.
  useLoop((m) => {
    const talk = 0.5 + 0.5 * Math.abs(wave(m.t, 8) * wave(m.t, 3, 0.2));
    if (tip.current) tip.current.emissiveIntensity = 1.2 + talk * 1.6 + m.hover * 1.2;
    rings.current.forEach((r) => {
      if (r) r.emissiveIntensity = 1.1 + blink(m.t, 0.5, 0.06) * 1.5 + m.hover;
    });
    if (boom.current) boom.current.rotation.z = 0.05 * wave(m.t, 1) + pressBounce(m.pressAge) * 0.35;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.12, -0.55, 0]} position={[0.05, -0.2, 0]} scale={1.45}>
        {/* headband: a half torus over the top */}
        <mesh position={[0, 0.05, 0]}>
          <torusGeometry args={[0.72, 0.075, 24, 64, Math.PI]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* cushion strip on the band's underside */}
        <mesh position={[0, 0.05, 0]}>
          <torusGeometry args={[0.66, 0.045, 16, 48, Math.PI]} />
          <meshStandardMaterial color="#2A2A30" roughness={0.6} />
        </mesh>
        {/* ear cups */}
        {[-1, 1].map((s, i) => (
          <group key={s} position={[s * 0.74, -0.08, 0]} rotation={[0, 0, (s * Math.PI) / 2]}>
            <mesh>
              <cylinderGeometry args={[0.32, 0.32, 0.22, 48]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* local +y faces the head on both sides after the ±90° roll */}
            <mesh position={[0, 0.13, 0]}>
              <cylinderGeometry args={[0.27, 0.27, 0.06, 48]} />
              <meshStandardMaterial color="#2A2A30" roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.115, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.2, 0.025, 12, 48]} />
              <meshStandardMaterial ref={(el) => void (rings.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
            </mesh>
          </group>
        ))}
        {/* mic boom from the left cup toward the mouth */}
        <group ref={boom} position={[-0.88, -0.08, 0]}>
          <mesh geometry={boomGeo}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0.46, -0.56, 0.62]}>
            <sphereGeometry args={[0.1, 32, 32]} />
            <meshStandardMaterial ref={tip} color={light} emissive={light} emissiveIntensity={1.8} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
