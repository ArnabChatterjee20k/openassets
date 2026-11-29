import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Audio API',
  description: 'Project card for the Fathom Audio API (POST /v1/speak): a glossy white audio jack plug with a glowing tip ring and pulses running along its cable, lit by beams seeded from the project name.',
  tags: ['fathom', 'card', 'api', 'plug', 'developer', 'project'],
};

export const schema = beamSchema({ name: 'Audio API' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'streaming-sdk': { name: 'Streaming SDK' },
  webhooks: { name: 'Webhooks' },
  biolume: { lightMode: 'custom', light: '#2EF2C4', background: '#021B26' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function AudioApi(p: P) {
  const light = beamLight(p).color;
  const tip = useRef<THREE.MeshStandardMaterial>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const plug = useRef<THREE.Group>(null);

  // Idle: a request pulse travels up the cable and lights the tip; hover speeds it; click jabs the plug forward.
  useLoop((m) => {
    const u = cycle(m.t, m.hover > 0.5 ? 4 : 2);
    if (pulse.current) {
      pulse.current.position.y = -1.0 + u * 0.75;
      pulse.current.scale.setScalar(Math.sin(Math.PI * u) * 1 + 0.001);
    }
    if (tip.current) tip.current.emissiveIntensity = 1.2 + Math.max(0, wave(m.t, m.hover > 0.5 ? 4 : 2, 0.5)) * 1.2 + m.hover * 0.6;
    if (plug.current) plug.current.position.y = pressBounce(m.pressAge) * 0.18;
  });

  return (
    <IconMotion seed={83}>
      <group position={[0, 0.05, 0]} rotation={[0.2, -0.3, -0.32]} scale={1.45}>
        <group ref={plug}>
          {/* cable */}
          <mesh position={[0, -0.82, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.6, 20]} />
            <meshPhysicalMaterial color="#E9ECEF" roughness={0.5} />
          </mesh>
          <mesh ref={pulse} position={[0, -0.8, 0]}>
            <sphereGeometry args={[0.105, 20, 20]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={2} transparent opacity={0.85} toneMapped={false} />
          </mesh>
          {/* strain relief + body */}
          <mesh position={[0, -0.42, 0]}>
            <cylinderGeometry args={[0.13, 0.18, 0.3, 32]} />
            <Shell finish={p.finish} />
          </mesh>
          <RoundedBox args={[0.42, 0.62, 0.42]} radius={0.16} smoothness={8} position={[0, 0.02, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* glowing band around the body */}
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.225, 0.225, 0.06, 40]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
          {/* metal sleeve + tip */}
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.36, 28]} />
            <meshStandardMaterial color="#C7CCD4" metalness={1} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.69, 0]}>
            <cylinderGeometry args={[0.078, 0.078, 0.04, 28]} />
            <meshStandardMaterial ref={tip} color={light} emissive={light} emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.78, 0]}>
            <cylinderGeometry args={[0.07, 0.075, 0.14, 28]} />
            <meshStandardMaterial color="#C7CCD4" metalness={1} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.87, 0]}>
            <sphereGeometry args={[0.07, 24, 16]} />
            <meshStandardMaterial color="#C7CCD4" metalness={1} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
