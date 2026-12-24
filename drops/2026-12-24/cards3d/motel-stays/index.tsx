import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Motel Stays',
  description: 'Project card for Vacancy’s motel and hotel bookings: a glossy reception bell on a glowing ring. It dings on click and sends out a ring of light.',
  tags: ['card', 'hotel', 'stays', 'reception bell', 'travel', 'project'],
};

export const schema = beamSchema({ name: 'Motel Stays' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'late-check-in': { name: 'Late Check-in' },
  'host-inbox': { name: 'Host Inbox' },
  'pool-light': { lightMode: 'custom', light: '#3FD0C2' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#F2F4F8" metalness={0.85} roughness={0.24} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.16} clearcoat={1} clearcoatRoughness={0.06} />;
}

export default function MotelStays(p: P) {
  const light = beamLight(p).color;
  const geo = useMemo(() => {
    const turn = (pts: [number, number][], n = 60) => {
      const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
      return new THREE.LatheGeometry(c.getPoints(n).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), 96);
    };
    return {
      // Bell dome, flared at the lip and closed at the crown.
      dome: turn([[0.9, -0.02], [0.97, 0], [0.96, 0.05], [0.88, 0.12], [0.83, 0.28], [0.72, 0.5], [0.52, 0.68], [0.26, 0.78], [0, 0.8]]),
      base: turn([[0, 0], [0.9, 0], [1.02, 0.03], [1.04, 0.1], [0.98, 0.17], [0.8, 0.2], [0, 0.2]]),
    };
  }, []);

  const dome = useRef<THREE.Group>(null);
  const plunger = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.Mesh>(null);

  // Idle: one ding per loop. The plunger dips, the dome shivers, and a ring of
  // light leaves the base. Hover keeps the ring bright; a click dings at once.
  useLoop((m) => {
    const u = cycle(m.t, 1);
    const dip = Math.exp(-(((u - 0.22) / 0.025) ** 2));
    const after = u > 0.23 ? Math.exp(-(u - 0.23) * 16) : 0;
    const press = pressBounce(m.pressAge);
    if (plunger.current) plunger.current.position.y = -0.07 * Math.min(1, dip + Math.abs(press) * 1.4);
    if (dome.current) dome.current.rotation.z = Math.sin(u * 190) * after * 0.045 + press * 0.12;
    if (ring.current) ring.current.emissiveIntensity = 1.4 + wave(m.t, 1, 0.1) * 0.25 + after * 1.8 + m.hover * 0.8 + Math.abs(press) * 2;
    if (halo.current) {
      const k = Number.isFinite(m.pressAge) && m.pressAge < 0.8 ? m.pressAge / 0.8 : u > 0.23 && u < 0.6 ? (u - 0.23) / 0.37 : 0;
      halo.current.visible = k > 0;
      halo.current.scale.setScalar(1 + k * 0.7);
      (halo.current.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.7;
    }
  });

  return (
    <IconMotion seed={64}>
      <group position={[0, -0.78, 0]} rotation={[0.02, 0, 0]} scale={1.08}>
        <mesh geometry={geo.base}>
          <Shell finish={p.finish} color="#E6E7EB" />
        </mesh>
        {/* Glowing collar between base and bell */}
        <mesh position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.94, 0.08, 24, 96]} />
          <meshStandardMaterial ref={ring} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
        </mesh>
        <mesh ref={halo} position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} visible={false}>
          <torusGeometry args={[1.08, 0.014, 12, 96]} />
          <meshBasicMaterial color={light} transparent opacity={0} />
        </mesh>
        <group ref={dome} position={[0, 0.4, 0]} scale={[0.92, 1, 0.92]}>
          <mesh geometry={geo.dome}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.13, 0.17, 0.08, 40]} />
            <Shell finish={p.finish} color="#E6E7EB" />
          </mesh>
          <group ref={plunger}>
            <mesh position={[0, 0.9, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.2, 24]} />
              <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
            </mesh>
            <mesh position={[0, 1.02, 0]} scale={[1, 0.62, 1]}>
              <sphereGeometry args={[0.15, 40, 32]} />
              <Shell finish={p.finish} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
