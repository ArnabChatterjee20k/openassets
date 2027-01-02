import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Chore Wheel',
  description: 'Project card for a whose-turn-is-it app: a glossy prize wheel with pegs, one glowing slice and a pointer that ticks past each peg. The light is seeded by the app name.',
  tags: ['card', 'wheel', 'chores', 'random', 'small apps', 'project'],
};

export const schema = beamSchema({ name: 'Chore Wheel', light: '#C8553D' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'pick-a-film': { name: 'Pick a Film' },
  'who-cooks': { name: 'Who Cooks' },
  clay: { lightMode: 'custom', light: '#FF6B45' },
  chrome: { name: 'Lunch Draw', finish: 'chrome' },
  matte: { name: 'Team Order', finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F6F3EF' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6E2DC" metalness={0.72} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const N = 8;
const STEP = (Math.PI * 2) / N;

export default function ChoreWheel(p: P) {
  const light = beamLight(p).color;
  const wheel = useRef<THREE.Group>(null);
  const pointer = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const gap = 0.025;
    s.moveTo(Math.cos(STEP / 2) * 0.1, Math.sin(STEP / 2) * 0.1);
    s.lineTo(Math.cos(gap) * 0.76, Math.sin(gap) * 0.76); // absarc alone would drop the inner point
    s.absarc(0, 0, 0.76, gap, STEP - gap, false);
    s.closePath();
    const slice = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 20 });
    const t = new THREE.Shape();
    t.moveTo(-0.15, 0.14);
    t.quadraticCurveTo(0, 0.2, 0.15, 0.14);
    t.lineTo(0.03, -0.2);
    t.quadraticCurveTo(0, -0.24, -0.03, -0.2);
    t.closePath();
    const arrow = new THREE.ExtrudeGeometry(t, { depth: 0.08, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 5 });
    return { slice, arrow };
  }, []);

  // One full turn per loop, easing like a real spin. The pointer kicks on each peg.
  useLoop((m) => {
    const u = (m.t / 4) % 1;
    const spin = (u - Math.sin(u * Math.PI * 2) / (Math.PI * 2)) * Math.PI * 2 + pressBounce(m.pressAge) * 0.5;
    if (wheel.current) wheel.current.rotation.z = Math.PI / 2 - STEP / 2 - spin;
    const phase = (((spin + STEP / 2) % STEP) + STEP) % STEP / STEP;
    const speed = (1 - Math.cos(u * Math.PI * 2)) / 2;
    if (pointer.current) pointer.current.rotation.z = Math.exp(-phase * 5) * 0.42 * speed;
    if (glow.current) glow.current.emissiveIntensity = 1.1 + wave(m.t, 2) * 0.25 + m.hover * 0.9 + Math.abs(pressBounce(m.pressAge)) * 2;
  });

  return (
    <IconMotion seed={58} sway={0.07}>
      <group position={[0, 0.02, 0]} rotation={[0, 0.2, 0]} scale={1.22}>
        <group ref={wheel} rotation={[0, 0, Math.PI / 2 - STEP / 2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.05]}>
            <cylinderGeometry args={[0.86, 0.86, 0.1, 80]} />
            <Shell finish={p.finish} color="#CFC6BB" />
          </mesh>
          <mesh>
            <torusGeometry args={[0.86, 0.085, 24, 96]} />
            <Shell finish={p.finish} />
          </mesh>
          {Array.from({ length: N }, (_, i) => (
            <mesh key={i} geometry={geo.slice} rotation={[0, 0, i * STEP]} position={[0, 0, i === 0 ? 0.05 : 0.01]}>
              {i === 0 ? (
                <meshStandardMaterial ref={glow} color="#120C0A" emissive={light} emissiveIntensity={1.1} roughness={0.35} />
              ) : (
                <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} color={i % 2 ? '#F6F3EF' : '#4A423C'} />
              )}
            </mesh>
          ))}
          {Array.from({ length: N }, (_, i) => (
            <mesh key={i} position={[Math.cos(i * STEP) * 0.86, Math.sin(i * STEP) * 0.86, 0.1]}>
              <sphereGeometry args={[0.045, 20, 20]} />
              <meshStandardMaterial color="#B9AFA3" metalness={0.8} roughness={0.25} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.1]} scale={[1, 1, 0.6]}>
            <sphereGeometry args={[0.18, 40, 28]} />
            <Shell finish={p.finish} />
          </mesh>
        </group>
        {/* Pointer on its bracket */}
        <group ref={pointer} position={[0, 0.98, 0.14]}>
          <mesh geometry={geo.arrow}>
            <Shell finish={p.finish} />
          </mesh>
        </group>
        {/* Stand */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.27, -0.62, -0.2]} rotation={[0, 0, s * 0.36]}>
            <capsuleGeometry args={[0.065, 1.0, 10, 20]} />
            <Shell finish={p.finish} color="#E4DDD3" />
          </mesh>
        ))}
        <RoundedBox args={[1.16, 0.13, 0.56]} radius={0.06} smoothness={5} position={[0, -1.14, -0.12]}>
          <Shell finish={p.finish} />
        </RoundedBox>
      </group>
    </IconMotion>
  );
}
