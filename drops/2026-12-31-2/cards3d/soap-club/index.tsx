import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Soap Club',
  description: 'Project card for the detergent refill plan: a white soap jug with a glowing cap and drop. It sloshes gently and lets bubbles go; click and the cap pops.',
  tags: ['card', 'detergent', 'refill', 'subscription', 'laundry', 'project'],
};

export const schema = beamSchema({ name: 'Soap Club', light: '#5CC8F2' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'refill-bar': { name: 'Refill Bar' },
  'sensitive-skin': { name: 'Sensitive Skin' },
  lavender: { lightMode: 'custom', light: '#9B7BFF' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.26} envMapIntensity={1.5} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SoapClub(p: P) {
  const light = beamLight(p).color;
  const jugRef = useRef<THREE.Group>(null);
  const cap = useRef<THREE.Group>(null);
  const capMat = useRef<THREE.MeshStandardMaterial>(null);
  const dropMat = useRef<THREE.MeshStandardMaterial>(null);
  const bubbles = useRef<(THREE.Mesh | null)[]>([]);

  const jug = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.5, -0.78);
    s.lineTo(0.5, -0.78);
    s.bezierCurveTo(0.66, -0.78, 0.68, -0.68, 0.68, -0.54);
    s.lineTo(0.66, 0.08);
    s.bezierCurveTo(0.65, 0.34, 0.52, 0.5, 0.26, 0.52);
    s.lineTo(-0.34, 0.52);
    s.bezierCurveTo(-0.56, 0.46, -0.66, 0.22, -0.67, 0.0);
    s.lineTo(-0.68, -0.54);
    s.bezierCurveTo(-0.68, -0.68, -0.66, -0.78, -0.5, -0.78);
    const hole = new THREE.Path();
    hole.absellipse(0.4, 0.14, 0.14, 0.28, 0, Math.PI * 2, true, 0.12);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.13, bevelSegments: 10, curveSegments: 40 });
    g.translate(0, 0, -0.18);
    return g;
  }, []);

  const drop = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.28);
    s.bezierCurveTo(0.06, 0.14, 0.2, 0.02, 0.2, -0.12);
    s.absarc(0, -0.12, 0.2, 0, -Math.PI, true);
    s.bezierCurveTo(-0.2, 0.02, -0.06, 0.14, 0, 0.28);
    return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.025, bevelSegments: 5, curveSegments: 28 });
  }, []);

  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    const pop = m.pressAge < 1 ? Math.sin(Math.PI * m.pressAge) : 0;
    if (jugRef.current) jugRef.current.rotation.z = 0.1 + wave(m.t, 2) * 0.06 * (1 + m.hover) + press * 0.25;
    if (cap.current) {
      cap.current.position.y = 0.8 + pop * 0.3;
      cap.current.rotation.y = wave(m.t, 1) * 0.6 + pop * 3;
    }
    // Kept under 1 so the light keeps its hue instead of bleaching to pastel.
    if (capMat.current) capMat.current.emissiveIntensity = 0.55 + wave(m.t, 2, 0.1) * 0.2 + m.hover * 0.4 + pop * 1.4;
    if (dropMat.current) dropMat.current.emissiveIntensity = 0.7 + wave(m.t, 2, 0.35) * 0.3 + m.hover * 0.4;
    bubbles.current.forEach((b, i) => {
      if (!b) return;
      const u = cycle(m.t, 1, 0.2 + i * 0.31);
      b.position.set(b.userData.x0 + wave(m.t, 2, i * 0.4) * 0.05, b.userData.y0 + u * 0.7, 0.1);
      b.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * u) ** 0.6));
    });
  });

  return (
    <IconMotion seed={71} float={0.03} sway={0.07}>
      <group position={[0, -0.2, 0]} rotation={[0.04, -0.1, 0]} scale={1.1}>
        <group ref={jugRef} rotation={[0, 0, 0.1]}>
          <mesh geometry={jug} castShadow>
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[-0.16, 0.63, 0]}>
            <cylinderGeometry args={[0.24, 0.27, 0.16, 48]} />
            <Shell finish={p.finish} c="#DDDDE6" />
          </mesh>
          {/* Ribbed cap */}
          <group ref={cap} position={[-0.16, 0.8, 0]}>
            <mesh>
              <cylinderGeometry args={[0.29, 0.31, 0.3, 48]} />
              <meshStandardMaterial ref={capMat} color={light} emissive={light} emissiveIntensity={1} roughness={0.3} />
            </mesh>
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.305, 0, Math.sin(a) * 0.305]}>
                  <cylinderGeometry args={[0.024, 0.024, 0.24, 10]} />
                  <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.35} roughness={0.4} />
                </mesh>
              );
            })}
          </group>
          <mesh geometry={drop} position={[-0.2, -0.26, 0.31]} scale={1.15}>
            <meshStandardMaterial ref={dropMat} color={light} emissive={light} emissiveIntensity={1.2} roughness={0.25} />
          </mesh>
        </group>
        {[[0.72, 0.35, 0.09], [0.95, 0.05, 0.06], [-0.85, 0.2, 0.07]].map(([x0, y0, r], i) => (
          <mesh key={i} ref={(el) => void (bubbles.current[i] = el)} position={[x0, y0 + 0.2, 0.1]} userData={{ x0, y0 }}>
            <sphereGeometry args={[r, 28, 20]} />
            <meshPhysicalMaterial color="#ffffff" transparent opacity={0.4} roughness={0.03} clearcoat={1} emissive={light} emissiveIntensity={0.25} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
