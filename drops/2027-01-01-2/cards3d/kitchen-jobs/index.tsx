import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Kitchen Jobs',
  description: 'Project card for Dab Hand\'s kitchen job pack: a glossy white teapot with a glowing knob and steam rings. The light is seeded by the project name.',
  tags: ['card', 'kitchen', 'teapot', 'job pack', 'project'],
};

export const schema = beamSchema({ name: 'Kitchen Jobs', light: '#D4FF3A' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'pour-the-tea': { name: 'Pour the Tea' },
  'breakfast-shift': { name: 'Breakfast Shift' },
  chartreuse: { lightMode: 'custom', light: '#D4FF3A' },
  chrome: { name: 'Canteen Pilot', finish: 'chrome' },
  matte: { name: 'Care Home Kitchen', finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F5F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Tube along a curve whose radius follows `r(t)`. */
function taperTube(points: [number, number, number][], r: (t: number) => number) {
  const curve = new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)));
  const N = 48, M = 28;
  const g = new THREE.TubeGeometry(curve, N, 1, M, false);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    curve.getPointAt(i / N, c);
    for (let j = 0; j <= M; j++) {
      const k = i * (M + 1) + j;
      v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r(i / N)).add(c);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}

export default function KitchenJobs(p: P) {
  const light = beamLight(p).color;
  const knob = useRef<THREE.MeshStandardMaterial>(null);
  const seam = useRef<THREE.MeshStandardMaterial>(null);
  const lid = useRef<THREE.Group>(null);
  const puffs = useRef<(THREE.Mesh | null)[]>([]);

  const body = useMemo(() => {
    const pts = [[0.0001, -0.56], [0.4, -0.56], [0.46, -0.53], [0.5, -0.47], [0.66, -0.34], [0.78, -0.12], [0.8, 0.08], [0.72, 0.28], [0.56, 0.42], [0.43, 0.48], [0.4, 0.5]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(80), 96);
  }, []);
  const lidGeo = useMemo(() => {
    const pts = [[0.42, 0], [0.43, 0.03], [0.38, 0.09], [0.26, 0.16], [0.1, 0.2], [0.0001, 0.205]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(40), 96);
  }, []);
  const spout = useMemo(() => taperTube([[0.6, -0.2, 0], [0.92, -0.1, 0], [1.05, 0.2, 0], [1.3, 0.42, 0]], (t) => 0.2 - 0.115 * t), []);
  const handle = useMemo(() => taperTube([[-0.6, 0.3, 0], [-0.98, 0.38, 0], [-1.2, 0.1, 0], [-1.05, -0.22, 0], [-0.7, -0.28, 0]], () => 0.085), []);

  // Idle: the lid rattles and puffs leave the spout. Hover boils harder; a click pops the lid.
  useLoop((m) => {
    const pop = Math.abs(pressBounce(m.pressAge));
    if (lid.current) {
      const rattle = Math.max(0, wave(m.t, 1)) * wave(m.t, 16);
      lid.current.position.y = 0.5 + Math.abs(rattle) * 0.025 + pop * 0.35;
      lid.current.rotation.z = rattle * 0.03 + pop * 0.2;
    }
    const g = 1.3 + wave(m.t, 2) * 0.5 + m.hover * 0.8 + pop;
    if (knob.current) knob.current.emissiveIntensity = g;
    if (seam.current) seam.current.emissiveIntensity = g;
    puffs.current.forEach((q, i) => {
      if (!q) return;
      const u = cycle(m.t, 2, i / 3 + 0.2);
      q.position.set(1.36 + u * 0.16 + Math.sin(u * 6) * 0.05, 0.56 + u * 0.55, 0);
      q.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * u) * (0.6 + u * 0.7)));
    });
  });

  return (
    <IconMotion seed={23}>
      <group position={[-0.05, -0.12, 0]} rotation={[0.14, -0.28, 0]} scale={1.32}>
        <mesh geometry={body}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh geometry={spout}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh geometry={handle}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.41, 0.028, 16, 96]} />
          <meshStandardMaterial ref={seam} color={light} emissive={light} emissiveIntensity={1.3} roughness={0.3} />
        </mesh>
        <group ref={lid} position={[0, 0.5, 0]}>
          <mesh geometry={lidGeo}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.29, 0]}>
            <sphereGeometry args={[0.115, 40, 40]} />
            <meshStandardMaterial ref={knob} color={light} emissive={light} emissiveIntensity={1.3} roughness={0.3} />
          </mesh>
        </group>
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => void (puffs.current[i] = el)}>
            <sphereGeometry args={[0.075, 24, 24]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.8} roughness={0.4} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
