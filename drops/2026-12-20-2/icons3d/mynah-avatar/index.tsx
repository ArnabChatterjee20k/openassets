import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Mynah Avatar',
  description:
    'The hero for the Mynah landing page: a glossy round talking bird with pixel eyes. It blinks, chatters as it talks; it looks at your cursor on hover and hops with a flash when clicked.',
  tags: ['avatar', 'mascot', 'voice', 'assistant', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('glossy'),
  body: color('Body').default('#E3000F'),
  beak: color('Beak').default('#FFC21A'),
  eyes: color('Eye whites').default('#F5F5F0'),
  ink: color('Pupils & crest').default('#0A0A0A'),
  mood: select(['calm', 'chatty'], 'Mood').default('chatty'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  clay: { material: 'clay' },
  chrome: { material: 'metal', body: '#ECECEC', beak: '#E3000F' },
  glass: { material: 'glass', body: '#FF8A90' },
  blueprint: { body: '#1D4E9E', beak: '#F2B90F' },
  calm: { mood: 'calm', material: 'clay', body: '#0A0A0A', eyes: '#F5F5F0', ink: '#E3000F' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c, emissiveRef }: { kind: string; c: string; emissiveRef?: React.Ref<THREE.MeshPhysicalMaterial> }) {
  switch (kind) {
    case 'metal':
      return <meshPhysicalMaterial ref={emissiveRef} color={c} roughness={0.38} metalness={1} emissive={c} emissiveIntensity={0} />;
    case 'glass':
      return <meshPhysicalMaterial ref={emissiveRef} color={c} roughness={0.06} transmission={1} thickness={1.4} ior={1.4} attenuationColor={c} attenuationDistance={1.2} emissive={c} emissiveIntensity={0} />;
    case 'clay':
      return <meshPhysicalMaterial ref={emissiveRef} color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" emissive={c} emissiveIntensity={0} />;
    default:
      return <meshPhysicalMaterial ref={emissiveRef} color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} emissive={c} emissiveIntensity={0} />;
  }
}

const R = 0.92; // body radius

/** Point on the body surface at (yaw, pitch), pushed out by `out`, plus the matching rotation. */
function onBody(yaw: number, pitch: number, out = 0): { pos: [number, number, number]; rot: [number, number, number] } {
  const r = R + out;
  return {
    pos: [Math.sin(yaw) * Math.cos(pitch) * r, Math.sin(pitch) * r, Math.cos(yaw) * Math.cos(pitch) * r],
    rot: [-pitch, yaw, 0],
  };
}

export default function MynahAvatar(p: P) {
  const chatty = p.mood === 'chatty';
  const bodyMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const eyeL = useRef<THREE.Group>(null);
  const eyeR = useRef<THREE.Group>(null);
  const jaw = useRef<THREE.Group>(null);
  const crest = useRef<THREE.Group>(null);

  // Two crest feathers as curved tubes.
  const feathers = useMemo(
    () =>
      [
        [[0, 0, 0], [-0.06, 0.22, 0.02], [-0.2, 0.36, 0.04]],
        [[0.08, 0, 0], [0.12, 0.26, 0], [0.26, 0.38, -0.02]],
      ].map((pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z))), 24, 0.045, 12, false)),
    [],
  );

  const eyeA = onBody(-0.3, 0.3, -0.02);
  const eyeB = onBody(0.3, 0.3, -0.02);
  const beakAt = onBody(0, -0.08, -0.06);

  useLoop((m) => {
    const t = m.t;
    const press = pressBounce(m.pressAge);
    const pressK = Math.abs(press);
    // Blink twice a loop; hover widens the eyes.
    const b = Math.max(blink(t, 0.3, 0.03), blink(t, 0.82, 0.03));
    const open = 1 + m.hover * 0.12;
    for (const e of [eyeL.current, eyeR.current]) if (e) e.scale.set(open, Math.max(0.08, (1 - b) * open), 1);
    // Talking: the lower beak chatters (4 syllables a loop, or 2 when calm); a click opens it wide.
    const speed = chatty ? 8 : 4;
    const talk = Math.max(0, wave(t, speed)) * (chatty ? 0.32 : 0.18) * (1 + m.hover * 0.6);
    if (jaw.current) jaw.current.rotation.x = 0.04 + talk + pressK * 0.5;
    // Crest sways with the talking.
    if (crest.current) crest.current.rotation.z = wave(t, 2, 0.1) * 0.08 + press * 0.3;
    if (bodyMat.current) bodyMat.current.emissiveIntensity = pressK * 0.9 + m.hover * 0.05;
  });

  return (
    <IconMotion seed={41} float={0.06}>
      <group position={[0, -0.05, 0]} rotation={[0.08, -0.26, 0]}>
        {/* body: one smooth sphere, slightly squat */}
        <mesh scale={[1, 0.97, 0.94]} castShadow>
          <sphereGeometry args={[R, 96, 96]} />
          <Surface kind={p.material} c={p.body} emissiveRef={bodyMat} />
        </mesh>

        {/* crest */}
        <group ref={crest} position={[-0.06, R * 0.94, 0.05]}>
          {feathers.map((g, i) => (
            <mesh key={i} geometry={g}>
              <meshPhysicalMaterial color={p.ink} roughness={0.35} clearcoat={0.6} />
            </mesh>
          ))}
        </group>

        {/* pixel eyes: rounded squares with square pupils */}
        {[eyeA, eyeB].map((e, i) => (
          <group key={i} position={e.pos} rotation={e.rot}>
            <group ref={i ? eyeR : eyeL}>
              <RoundedBox args={[0.34, 0.34, 0.14]} radius={0.06} smoothness={5}>
                <meshPhysicalMaterial color={p.eyes} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />
              </RoundedBox>
              <RoundedBox args={[0.12, 0.15, 0.06]} radius={0.02} smoothness={3} position={[0.03, -0.01, 0.07]}>
                <meshPhysicalMaterial color={p.ink} roughness={0.2} clearcoat={1} />
              </RoundedBox>
            </group>
          </group>
        ))}

        {/* beak: upper is fixed, lower is a hinged jaw */}
        <group position={beakAt.pos} rotation={beakAt.rot}>
          <mesh position={[0, 0.06, 0.22]} rotation={[Math.PI / 2, 0, 0]} scale={[1.25, 1, 0.75]}>
            <coneGeometry args={[0.17, 0.46, 48]} />
            <meshPhysicalMaterial color={p.beak} roughness={0.28} clearcoat={1} clearcoatRoughness={0.1} />
          </mesh>
          <group ref={jaw} position={[0, -0.02, 0.02]}>
            <mesh position={[0, -0.04, 0.17]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 1, 0.55]}>
              <coneGeometry args={[0.13, 0.32, 48]} />
              <meshPhysicalMaterial color={p.beak} roughness={0.32} clearcoat={0.8} />
            </mesh>
          </group>
        </group>

        {/* stubby feet */}
        {[-0.28, 0.24].map((x, i) => (
          <mesh key={i} position={[x, -R * 0.95, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.07, 0.16, 8, 16]} />
            <meshPhysicalMaterial color={p.beak} roughness={0.35} clearcoat={0.6} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
