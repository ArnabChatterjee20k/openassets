import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Agent Stations',
  description: 'Project card for Millrun Agent Stations: a glossy white robot arm with a glowing gripper LED that dips to pick up work, lit by beams seeded from the project name.',
  tags: ['card', 'agents', 'robot arm', 'automation', 'project'],
};

export const schema = beamSchema({ name: 'Agent Stations' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'spec-writer': { name: 'Spec Writer' },
  'code-review': { name: 'Code Review' },
  tangerine: { lightMode: 'custom', light: '#FF7A00' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

function Joint({ r = 0.13, finish }: { r?: number; finish: P['finish'] }) {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[r, r, 0.26, 32]} />
      <meshStandardMaterial color="#2A2C33" roughness={0.4} metalness={finish === 'chrome' ? 0.8 : 0.3} />
    </mesh>
  );
}

export default function AgentStations(p: P) {
  const light = beamLight(p).color;
  const base = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const fore = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const fingers = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: the arm dips to "pick" once per loop, LED blinks as it grips; hover
  // swivels it toward you; a click makes it do a quick wave.
  useLoop((m) => {
    const dip = wave(m.t, 1, 0.75) * 0.5 + 0.5; // 0 at rest, 1 at the bottom of the pick
    const kick = pressBounce(m.pressAge);
    if (base.current) base.current.rotation.y = -0.5 + wave(m.t, 1) * 0.25 + m.hover * 0.3;
    if (upper.current) upper.current.rotation.z = 0.35 - dip * 0.2 + kick * 0.4;
    if (fore.current) fore.current.rotation.z = -2.1 + dip * 0.3 - kick * 0.6;
    const grip = blink(m.t, 0.5, 0.08);
    fingers.current.forEach((f, i) => {
      if (f) f.position.x = (i ? 1 : -1) * (0.075 - grip * 0.03);
    });
    if (led.current) led.current.emissiveIntensity = 1.4 + grip * 2 + m.hover * 0.8;
  });

  return (
    <IconMotion seed={23} float={0.04}>
      <group position={[-0.1, -1.0, 0]} scale={1.15}>
        {/* base plate + turntable */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.5, 0.56, 0.12, 48]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0.125, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.44, 0.022, 12, 64]} />
          <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} />
        </mesh>
        <group ref={base} position={[0, 0.12, 0]}>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.24, 0.3, 0.28, 40]} />
            <Shell finish={p.finish} />
          </mesh>
          {/* shoulder */}
          <group position={[0, 0.36, 0]}>
            <Joint r={0.15} finish={p.finish} />
            <group ref={upper} rotation={[0, 0, 0.35]}>
              <RoundedBox args={[0.26, 0.85, 0.26]} radius={0.12} smoothness={5} position={[0, 0.42, 0]}>
                <Shell finish={p.finish} />
              </RoundedBox>
              {/* elbow */}
              <group position={[0, 0.85, 0]}>
                <Joint r={0.12} finish={p.finish} />
                <group ref={fore} rotation={[0, 0, -2.1]}>
                  <RoundedBox args={[0.21, 0.7, 0.21]} radius={0.1} smoothness={5} position={[0, 0.35, 0]}>
                    <Shell finish={p.finish} />
                  </RoundedBox>
                  {/* wrist + gripper */}
                  <group position={[0, 0.72, 0]}>
                    <mesh>
                      <cylinderGeometry args={[0.1, 0.1, 0.1, 32]} />
                      <meshStandardMaterial color="#2A2C33" roughness={0.4} />
                    </mesh>
                    <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
                      <torusGeometry args={[0.1, 0.03, 16, 40]} />
                      <meshStandardMaterial ref={led} color={light} emissive={light} emissiveIntensity={1.6} toneMapped={false} />
                    </mesh>
                    {[0, 1].map((i) => (
                      <mesh key={i} ref={(el) => void (fingers.current[i] = el)} position={[(i ? 1 : -1) * 0.075, 0.18, 0]}>
                        <boxGeometry args={[0.05, 0.2, 0.12]} />
                        <Shell finish={p.finish} />
                      </mesh>
                    ))}
                  </group>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
