import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Save the Dates',
  description: 'Feature card for save-the-dates: a white desk calendar with one day lit up as a glowing heart. The other days ripple out from it.',
  tags: ['wedding', 'calendar', 'save the date', 'countdown', 'card', 'project'],
};

export const schema = beamSchema({ name: 'Save the Dates', light: '#FF7A59' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
  day: num(1, 20, 1, 'Lit day').default(12),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'day-of-timeline': { name: 'Day-of Timeline', day: 8 },
  'hen-and-stag': { name: 'Hen & Stag', day: 5 },
  coral: { lightMode: 'custom', light: '#FF7A59' },
  matte: { finish: 'matte', name: 'Anniversaries', day: 14 },
  chrome: { finish: 'chrome', name: 'Venue Holds', day: 18 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  // Flat faces mirror the dark room, so the chrome is brushed and slightly lifted.
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.72} roughness={0.36} emissive="#8E97AB" emissiveIntensity={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const COLS = 5;
const at = (i: number): [number, number] => [-0.64 + (i % COLS) * 0.32, 0.17 - Math.floor(i / COLS) * 0.245];

export default function SaveTheDates(p: P) {
  const light = beamLight(p).color;
  const pads = useRef<(THREE.Group | null)[]>([]);
  const heartMat = useRef<THREE.MeshStandardMaterial>(null);
  const heart = useRef<THREE.Mesh>(null);
  const lit = Math.round(p.day) - 1;
  const [lx, ly] = at(lit);

  const heartGeo = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const x = ((16 * Math.sin(a) ** 3) / 17) * 0.215;
      const y = ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17) * 0.215;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 5, curveSegments: 24 });
  }, []);

  useLoop((m) => {
    // A heartbeat on the lit day sends a ring of raised days outward.
    const beat = Math.max(blink(m.t, 0.12, 0.05), blink(m.t, 0.22, 0.05) * 0.7, blink(m.t, 0.62, 0.05), blink(m.t, 0.72, 0.05) * 0.7) + Math.abs(pressBounce(m.pressAge)) * 1.6;
    if (heart.current) heart.current.scale.setScalar(1 + beat * 0.22 + m.hover * 0.12);
    if (heartMat.current) heartMat.current.emissiveIntensity = 0.62 + beat * 0.9 + wave(m.t, 1) * 0.15 + m.hover * 0.5;
    const front = cycle(m.t, 2, -0.24) * 2.2;
    pads.current.forEach((g, i) => {
      if (!g || i === lit) return;
      const [x, y] = at(i);
      const d = Math.hypot(x - lx, y - ly);
      const near = Math.max(0, 1 - Math.abs(d - front) / 0.3);
      g.position.z = 0.075 + near * 0.09 * (1 + m.hover);
    });
  });

  return (
    <IconMotion seed={58}>
      <group position={[0, -0.14, 0]} rotation={[0.02, 0.02, 0]} scale={1.22}>
        <group rotation={[-0.2, 0, 0]}>
          {/* backing board and page block */}
          <RoundedBox args={[1.92, 1.62, 0.09]} radius={0.045} smoothness={5} position={[0, -0.02, -0.06]}>
            <Shell finish={p.finish} c="#DADCE2" />
          </RoundedBox>
          <RoundedBox args={[1.8, 1.48, 0.1]} radius={0.045} smoothness={5} position={[0, -0.04, 0]}>
            {p.finish === 'chrome' ? <Shell finish="chrome" /> : <meshStandardMaterial color="#FFFFFF" roughness={0.5} emissive="#FFFFFF" emissiveIntensity={0.16} />}
          </RoundedBox>
          {/* month band */}
          <RoundedBox args={[1.8, 0.3, 0.13]} radius={0.05} smoothness={5} position={[0, 0.55, 0.005]}>
            <Shell finish={p.finish} c="#C9CDD6" />
          </RoundedBox>
          {/* binding */}
          {[-0.62, -0.31, 0, 0.31, 0.62].map((x) => (
            <mesh key={x} position={[x, 0.75, -0.02]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.11, 0.026, 16, 40]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.22} />
            </mesh>
          ))}
          {Array.from({ length: 20 }, (_, i) => {
            const [x, y] = at(i);
            if (i === lit) return null;
            return (
              <group key={i} ref={(el) => void (pads.current[i] = el)} position={[x, y, 0.075]}>
                <RoundedBox args={[0.2, 0.15, 0.06]} radius={0.028} smoothness={4}>
                  <meshStandardMaterial color="#AEB4C2" roughness={p.finish === 'matte' ? 0.8 : 0.3} />
                </RoundedBox>
              </group>
            );
          })}
          <mesh ref={heart} geometry={heartGeo} position={[lx, ly, 0.11]}>
            <meshStandardMaterial ref={heartMat} color={light} emissive={light} emissiveIntensity={0.62} roughness={0.3} />
          </mesh>
        </group>
        {/* easel leg */}
        <group rotation={[0.3, 0, 0]} position={[0, -0.05, -0.36]}>
          <RoundedBox args={[1.7, 1.56, 0.07]} radius={0.034} smoothness={4}>
            <Shell finish={p.finish} c="#C4C8D2" />
          </RoundedBox>
        </group>
      </group>
    </IconMotion>
  );
}
