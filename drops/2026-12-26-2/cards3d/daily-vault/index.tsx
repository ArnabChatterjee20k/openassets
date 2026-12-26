import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, clamp, cycle, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Daily Vault',
  description: 'Feature card for the Daily Vault: a small white safe with a three-spoke wheel and a glowing dial that clicks round. The light is seeded by the feature name.',
  tags: ['card', 'vault', 'safe', 'daily', 'game', 'feature'],
};

export const schema = beamSchema({ name: 'Daily Vault' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'level-packs': { name: 'Level Packs' },
  'no-ads-ever': { name: 'No Ads, Ever' },
  candlelight: { lightMode: 'custom', light: '#F0A33C' },
  chrome: { finish: 'chrome', name: 'Vault 40' },
  matte: { finish: 'matte', beams: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#DDE0E6" metalness={0.82} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const TAU = Math.PI * 2;

export default function DailyVault(p: P) {
  const light = beamLight(p).color;
  const wheel = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const door = useRef<THREE.Group>(null);

  const disc = useMemo(() => {
    const profile = [[0, -0.1], [0.68, -0.1], [0.68, -0.02], [0.66, 0.03], [0.6, 0.06], [0.53, 0.06], [0.5, 0.1], [0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(profile, 80);
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  // Idle: four clicks round per loop, a third of a turn each and one back. Hover pulls the door ajar.
  useLoop((m) => {
    if (wheel.current) {
      const u = cycle(m.t, 1);
      const turn = ease.inOut(clamp((u - 0.08) / 0.2)) + ease.inOut(clamp((u - 0.38) / 0.2)) + ease.inOut(clamp((u - 0.68) / 0.2));
      wheel.current.rotation.z = -turn * (TAU / 3) + pressBounce(m.pressAge) * 1.2;
    }
    if (ring.current) ring.current.emissiveIntensity = 1.1 + wave(m.t, 3) * 0.35 + m.hover * 0.9;
    if (door.current) door.current.rotation.y = -m.hover * 0.35;
  });

  return (
    <IconMotion seed={0}>
      <group position={[0, -0.08, 0]} rotation={[-0.04, -0.02, 0]} scale={1.08}>
        <RoundedBox args={[1.7, 1.6, 1.1]} radius={0.16} smoothness={8} position={[0, 0, -0.35]}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* Feet */}
        {[-0.58, 0.58].map((x) => (
          <RoundedBox key={x} args={[0.32, 0.16, 0.8]} radius={0.05} smoothness={5} position={[x, -0.85, -0.3]}>
            <meshStandardMaterial color="#2B2C33" roughness={0.45} />
          </RoundedBox>
        ))}
        {/* Dark recess the door sits in */}
        <mesh position={[0, 0, 0.205]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.735, 0.735, 0.02, 80]} />
          <meshStandardMaterial color="#25262C" roughness={0.6} />
        </mesh>
        <group ref={door} position={[-0.68, 0, 0.27]}>
          <group position={[0.68, 0, 0]}>
            <mesh geometry={disc}>
              <Shell finish={p.finish} color="#E9EAEE" />
            </mesh>
            {/* Dark dial plate, so the wheel and the ring stand out on the white door */}
            <mesh position={[0, 0, 0.104]}>
              <circleGeometry args={[0.44, 64]} />
              <meshStandardMaterial color="#17181C" roughness={0.6} />
            </mesh>
            {/* Glowing dial ring */}
            <mesh position={[0, 0, 0.1]}>
              <torusGeometry args={[0.44, 0.034, 20, 96]} />
              <meshStandardMaterial ref={ring} color="#050505" emissive={light} emissiveIntensity={1.1} roughness={0.3} />
            </mesh>
            {/* Bolts round the rim */}
            {Array.from({ length: 12 }, (_, i) => (
              <mesh key={i} position={[Math.cos((i / 12) * TAU) * 0.6, Math.sin((i / 12) * TAU) * 0.6, 0.06]} scale={[1, 1, 0.6]}>
                <sphereGeometry args={[0.032, 20, 14]} />
                <Shell finish={p.finish} color="#BFC2CA" />
              </mesh>
            ))}
            {/* Three-spoke wheel */}
            <group ref={wheel} position={[0, 0, 0.22]}>
              {[0, 1, 2].map((i) => (
                <group key={i} rotation={[0, 0, Math.PI / 2 + (i / 3) * TAU]}>
                  <mesh position={[0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.042, 0.052, 0.34, 24]} />
                    <Shell finish={p.finish} color="#D5D7DD" />
                  </mesh>
                  <mesh position={[0.35, 0, 0]}>
                    <sphereGeometry args={[0.075, 32, 24]} />
                    <Shell finish={p.finish} />
                  </mesh>
                </group>
              ))}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.11, 0.13, 0.16, 40]} />
                <Shell finish={p.finish} />
              </mesh>
            </group>
          </group>
        </group>
        {/* Hinges */}
        {[0.3, -0.3].map((y) => (
          <mesh key={y} position={[-0.76, y, 0.27]}>
            <capsuleGeometry args={[0.06, 0.16, 10, 24]} />
            <meshStandardMaterial color="#34353D" metalness={0.5} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
