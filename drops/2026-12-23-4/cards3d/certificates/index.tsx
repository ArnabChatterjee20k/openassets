import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, clamp, ease, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Certificates',
  description: 'Feature card for course certificates: a scalloped award rosette with ribbon tails and a glowing star at its heart.',
  tags: ['card', 'certificate', 'award', 'rosette', 'completion', 'course'],
};

export const schema = beamSchema({ name: 'Certificates' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'student-showcase': { name: 'Student Showcase' },
  scholarships: { name: 'Scholarships' },
  honey: { lightMode: 'custom', light: '#FFB020' },
  chrome: { name: 'Alumni Badge', finish: 'chrome' },
  matte: { name: 'Top of Class', finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8F0" metalness={0.66} roughness={0.2} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const puffed = (s: THREE.Shape, depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 8, curveSegments: 32 });
  g.translate(0, 0, -depth / 2);
  return g;
};

export default function Certificates(p: P) {
  const light = beamLight(p).color;
  const head = useRef<THREE.Group>(null);
  const star = useRef<THREE.MeshStandardMaterial>(null);
  const tails = useRef<(THREE.Group | null)[]>([]);

  const geo = useMemo(() => {
    // Scalloped rim: 14 soft lobes.
    const lobes = new THREE.Shape();
    const N = 280;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const r = 0.63 + 0.05 * Math.sqrt(Math.abs(Math.cos(a * 7))) * 1.3;
      if (i) lobes.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else lobes.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const s = new THREE.Shape();
    // Star with rounded points, built from quadratic corners.
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? 0.155 : 0.29;
      return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
    });
    const mid = (a: THREE.Vector2, b: THREE.Vector2) => a.clone().lerp(b, 0.5);
    const first = mid(pts[9], pts[0]);
    s.moveTo(first.x, first.y);
    pts.forEach((pt, i) => {
      const next = mid(pt, pts[(i + 1) % 10]);
      s.quadraticCurveTo(pt.x, pt.y, next.x, next.y);
    });
    const tail = new THREE.Shape();
    tail.moveTo(-0.19, 0);
    tail.lineTo(0.19, 0);
    tail.lineTo(0.21, -1.0);
    tail.lineTo(0, -0.82);
    tail.lineTo(-0.21, -1.0);
    tail.closePath();
    return { lobes: puffed(lobes, 0.1, 0.05), star: puffed(s, 0.05, 0.045), tail: puffed(tail, 0.03, 0.025) };
  }, []);

  // Idle: the rosette rocks, the ribbons follow, the star glints once a loop.
  // Hover brightens it; a click spins the rosette one full turn.
  useLoop((m) => {
    const spin = Number.isFinite(m.pressAge) && m.pressAge < 1.3 ? ease.out(clamp(m.pressAge / 1.3)) * Math.PI * 2 : 0;
    if (head.current) {
      head.current.rotation.y = wave(m.t, 1) * 0.26 + spin;
      head.current.rotation.z = wave(m.t, 1, 0.25) * 0.05;
    }
    tails.current.forEach((g, i) => {
      if (!g) return;
      const side = i ? 1 : -1;
      g.rotation.z = side * 0.27 + wave(m.t, 2, i * 0.18) * 0.07 + pressBounce(m.pressAge) * 0.4 * side;
      g.rotation.x = wave(m.t, 1, 0.1 + i * 0.2) * 0.08;
    });
    if (star.current) star.current.emissiveIntensity = 1.15 + wave(m.t, 1, -0.25) * 0.25 + blink(m.t, 0.55, 0.06) * 1.3 + m.hover * 0.8;
  });

  return (
    <IconMotion seed={8}>
      <group position={[0, 0.16, 0]} rotation={[0.04, 0.1, 0]} scale={1.08}>
        {[-1, 1].map((side, i) => (
          <group key={side} ref={(el) => void (tails.current[i] = el)} position={[side * 0.17, -0.34, -0.1]} rotation={[0, 0, side * 0.27]}>
            <mesh geometry={geo.tail}>
              <Shell finish={p.finish} c="#DDE1E9" />
            </mesh>
            {/* woven stripe */}
            <mesh position={[0, -0.42, 0.043]}>
              <boxGeometry args={[0.07, 0.78, 0.008]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.45} roughness={0.5} />
            </mesh>
          </group>
        ))}
        <group ref={head}>
          <mesh geometry={geo.lobes}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0, 0.1]}>
            <torusGeometry args={[0.48, 0.045, 20, 96]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0, 0.085]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.46, 0.46, 0.05, 80]} />
            <meshStandardMaterial color="#2A2E3A" roughness={0.4} metalness={0.4} />
          </mesh>
          <mesh geometry={geo.star} position={[0, 0, 0.16]}>
            <meshStandardMaterial ref={star} color={light} emissive={light} emissiveIntensity={1.2} roughness={0.3} />
          </mesh>
          {/* back of the rosette, seen while it spins */}
          <mesh position={[0, 0, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.44, 0.44, 0.05, 80]} />
            <Shell finish={p.finish} c="#DDE1E9" />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
