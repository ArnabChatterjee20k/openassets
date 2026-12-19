import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Score Engine',
  description: 'Project card for the Hunch Score Engine, which predicts how an ad will land: a glossy white target with a dart in its glowing bullseye.',
  tags: ['card', 'target', 'score', 'prediction', 'project'],
};

export const schema = beamSchema({ name: 'Score Engine' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  audiences: { name: 'Audiences' },
  'ab-lab': { name: 'A/B Lab' },
  grape: { lightMode: 'custom', light: '#9B4DFF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, tone = 0 }: { finish: P['finish']; tone?: number }) {
  const c = new THREE.Color(finish === 'chrome' ? '#D8DCE3' : '#F6F3F1').multiplyScalar(1 - tone);
  if (finish === 'chrome') return <meshStandardMaterial color={c} metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ScoreEngine(p: P) {
  const light = beamLight(p).color;
  const eye = useRef<THREE.MeshStandardMaterial>(null);
  const dart = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);

  // Idle: the bullseye pulses and the dart quivers after landing each loop;
  // hover brightens; a click re-throws the dart (it shoves in and wobbles).
  useLoop((m) => {
    const hit = blink(m.t, 0.1, 0.06);
    if (eye.current) eye.current.emissiveIntensity = 1.3 + (wave(m.t, 2) * 0.5 + 0.5) * 0.7 + hit * 1.5 + m.hover * 0.8;
    if (dart.current) {
      const b = pressBounce(m.pressAge);
      dart.current.rotation.z = 0.5 + Math.sin(m.t * 30) * hit * 0.06 + b * 0.25;
      dart.current.position.z = 0.42 + Math.abs(b) * 0.25;
    }
    if (halo.current) {
      const u = (m.t / 4) % 1;
      halo.current.scale.setScalar(1 + u * 1.2);
      (halo.current.material as THREE.MeshStandardMaterial).opacity = (1 - u) * (0.5 + m.hover * 0.4);
    }
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[0.15, -0.45, 0]} position={[0, -0.05, 0]} scale={1.3}>
        {/* stacked rings, alternating tone, each a rounded disc */}
        {[0.8, 0.6, 0.4].map((r, i) => (
          <mesh key={r} position={[0, 0, i * 0.06]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[r, r, 0.16, 64]} />
            <Shell finish={p.finish} tone={i % 2 ? 0.12 : 0} />
          </mesh>
        ))}
        {[0.8, 0.6, 0.4].map((r, i) => (
          <mesh key={`e${r}`} position={[0, 0, i * 0.06 + 0.08]}>
            <torusGeometry args={[r, 0.03, 16, 64]} />
            <Shell finish={p.finish} tone={0.05} />
          </mesh>
        ))}
        {/* glowing bullseye */}
        <mesh position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.08, 48]} />
          <meshStandardMaterial ref={eye} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
        <mesh ref={halo} position={[0, 0, 0.27]}>
          <torusGeometry args={[0.24, 0.015, 12, 64]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.5} transparent opacity={0.5} />
        </mesh>
        {/* dart, tip in the bullseye */}
        <group ref={dart} position={[0.02, 0.02, 0.42]} rotation={[0, 0.9, 0.5]}>
          <mesh position={[0, 0, 0.0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.012, 0.18, 20]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          <mesh position={[-0.33, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.05, 0.42, 8, 20]} />
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
          </mesh>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[-0.62, 0, 0]} rotation={[(k * Math.PI * 2) / 3, 0, 0]}>
              <boxGeometry args={[0.2, 0.18, 0.015]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.5} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
