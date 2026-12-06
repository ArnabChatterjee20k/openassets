import { useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Smart Alarms',
  description: 'Project card for Lull Smart Alarms: a glossy white twin-bell alarm clock with a glowing face ring, lit by beams seeded from the project name. The hammer ticks between the bells; a click rattles it awake.',
  tags: ['card', 'alarm', 'clock', 'wake', 'project', 'lull'],
};

export const schema = beamSchema({ name: 'Smart Alarms' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'sunrise-wake': { name: 'Sunrise Wake' },
  'snooze-rules': { name: 'Snooze Rules' },
  cherry: { lightMode: 'custom', light: '#E3173E', background: '#12040A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EFEE" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const DARK = '#2A1A1E';

export default function SmartAlarms(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const hammer = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const minute = useRef<THREE.Group>(null);

  // Idle: the face ring breathes, the hammer taps the bells twice a loop. Hover speeds it up; a click rattles.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const tap = Math.max(blink(m.t, 0.25, 0.05), blink(m.t, 0.75, 0.05));
    if (ring.current) ring.current.emissiveIntensity = 1.5 + (wave(m.t, 1) * 0.5 + 0.5) * 0.7 + tap * 0.8 + m.hover * 0.8;
    if (hammer.current) hammer.current.rotation.z = wave(m.t, 2 + Math.round(m.hover) * 2) * (0.2 + m.hover * 0.15) + press * 0.6;
    if (body.current) body.current.rotation.z = press * 0.12 + tap * 0.02 * Math.sin(m.t * 80);
    if (minute.current) minute.current.rotation.z = -wave(m.t, 1) * 0.05;
  });

  return (
    <IconMotion seed={23}>
      <group ref={body} position={[0, -0.18, 0]} rotation={[0.1, -0.18, 0]} scale={1.18}>
        {/* bells + bridge behind the body */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.48, 0.58, -0.05]} rotation={[0, 0, -s * 0.6]}>
            <mesh>
              <sphereGeometry args={[0.28, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <Shell finish={p.finish} />
            </mesh>
            <mesh position={[0, 0.3, 0]}>
              <sphereGeometry args={[0.05, 16, 16]} />
              <Shell finish={p.finish} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.72, -0.05]}>
          <torusGeometry args={[0.32, 0.04, 16, 40, Math.PI]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        {/* hammer pivots between the bells */}
        <group ref={hammer} position={[0, 0.58, 0.02]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.24, 10]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
        </group>
        {/* legs */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.42, -0.62, 0]} rotation={[0, 0, s * 0.55]}>
            <capsuleGeometry args={[0.05, 0.2, 6, 12]} />
            <Shell finish={p.finish} />
          </mesh>
        ))}
        {/* body: a short drum facing the camera */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.66, 0.66, 0.4, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0, 0.2]}>
          <torusGeometry args={[0.6, 0.06, 20, 64]} />
          <Shell finish={p.finish} />
        </mesh>
        {/* glowing face ring: the one accent */}
        <mesh position={[0, 0, 0.215]}>
          <torusGeometry args={[0.5, 0.028, 16, 72]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.8} roughness={0.3} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.205]}>
          <circleGeometry args={[0.5, 64]} />
          <meshPhysicalMaterial color="#FBF7F5" roughness={0.35} clearcoat={0.6} />
        </mesh>
        {/* hour ticks */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const big = i % 3 === 0;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.41, Math.cos(a) * 0.41, 0.21]} rotation={[0, 0, -a]}>
              <planeGeometry args={[big ? 0.035 : 0.018, big ? 0.09 : 0.05]} />
              <meshStandardMaterial color={DARK} />
            </mesh>
          );
        })}
        {/* hands at 6:45 */}
        <group position={[0, 0, 0.22]} rotation={[0, 0, -(6.75 / 12) * Math.PI * 2]}>
          <mesh position={[0, 0.11, 0]}>
            <planeGeometry args={[0.05, 0.24]} />
            <meshStandardMaterial color={DARK} />
          </mesh>
        </group>
        <group position={[0, 0, 0.225]}>
          <group ref={minute}>
            <mesh position={[-0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <planeGeometry args={[0.035, 0.36]} />
              <meshStandardMaterial color={DARK} />
            </mesh>
          </group>
          <mesh position={[0, 0, 0.003]}>
            <circleGeometry args={[0.04, 20]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
