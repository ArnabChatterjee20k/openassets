import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Laundry Jobs',
  description: 'Project card for Dab Hand\'s laundry job pack: a glossy white iron with a glowing heat dial and hot edge. The light is seeded by the project name.',
  tags: ['card', 'laundry', 'iron', 'job pack', 'project'],
};

export const schema = beamSchema({ name: 'Laundry Jobs', light: '#FF5A36' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'towel-stack': { name: 'Towel Stack' },
  'night-linen': { name: 'Night Linen' },
  signal: { lightMode: 'custom', light: '#FF5A36' },
  chrome: { name: 'Sock Pairing', finish: 'chrome' },
  matte: { name: 'Shirt Service', finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F5F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Half width of the iron's footprint at length position u (0 heel, 1 tip). */
const half = (u: number) => 0.52 * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.18) / 0.82) ** 2.1)) * Math.min(1, 0.82 + u);

/** Footprint ring at height y, scaled and shifted: a loft of these makes the body. */
function loft(sections: { y: number; k: number; x0: number; x1: number }[]) {
  const N = 72;
  const ring = (s: { y: number; k: number; x0: number; x1: number }) => {
    const out: number[][] = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      // Superellipse-ish walk round heel and tip.
      const u = 0.5 + 0.5 * Math.cos(a);
      const side = Math.sign(Math.sin(a)) || 0;
      const heel = Math.min(1, u / 0.07) ** 0.5;
      out.push([s.x0 + (s.x1 - s.x0) * u, s.y, side * half(u) * s.k * heel]);
    }
    return out;
  };
  const verts: number[] = [];
  const idx: number[] = [];
  sections.forEach((s) => ring(s).forEach((v) => verts.push(...v)));
  for (let r = 0; r < sections.length - 1; r++)
    for (let i = 0; i < N; i++) {
      const a = r * N + i, b = r * N + ((i + 1) % N), c = a + N, d = b + N;
      idx.push(a, c, b, b, c, d);
    }
  const cap = (r: number, flip: boolean) => {
    const s = sections[r];
    const c = verts.length / 3;
    verts.push((s.x0 + s.x1) / 2, s.y, 0);
    for (let i = 0; i < N; i++) {
      const a = r * N + i, b = r * N + ((i + 1) % N);
      idx.push(...(flip ? [c, a, b] : [c, b, a]));
    }
  };
  cap(0, true);
  cap(sections.length - 1, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export default function LaundryJobs(p: P) {
  const light = beamLight(p).color;
  const edge = useRef<THREE.MeshStandardMaterial>(null);
  const dial = useRef<THREE.MeshStandardMaterial>(null);
  const needle = useRef<THREE.Group>(null);
  const iron = useRef<THREE.Group>(null);

  const sole = useMemo(() => loft([{ y: 0, k: 0.97, x0: -0.98, x1: 1.2 }, { y: 0.02, k: 1, x0: -1, x1: 1.23 }, { y: 0.07, k: 1, x0: -1, x1: 1.23 }, { y: 0.09, k: 0.97, x0: -0.98, x1: 1.2 }]), []);
  const hot = useMemo(() => loft([{ y: 0.09, k: 0.95, x0: -0.96, x1: 1.17 }, { y: 0.16, k: 0.95, x0: -0.96, x1: 1.17 }]), []);
  const body = useMemo(
    () =>
      loft(
        Array.from({ length: 22 }, (_, i) => {
          const t = i / 21;
          const e = Math.sqrt(Math.max(0, 1 - t ** 2.6));
          return { y: 0.16 + t * 0.46, k: 0.2 + 0.74 * e, x0: -0.95 + 0.26 * t, x1: 1.15 - 0.72 * t ** 1.25 - 0.1 * (1 - e) };
        }),
      ),
    [],
  );
  const handle = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([[-0.64, 0.5], [-0.76, 0.86], [-0.5, 1.06], [0.02, 1.07], [0.34, 0.95], [0.4, 0.5]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
    return new THREE.TubeGeometry(c, 72, 0.105, 28, false);
  }, []);

  // Idle: the iron glides to and fro and the hot edge breathes. Hover heats it; a click slams it down.
  useLoop((m) => {
    const hit = pressBounce(m.pressAge);
    if (iron.current) {
      iron.current.position.x = -0.04 + wave(m.t, 1) * 0.1;
      iron.current.rotation.z = wave(m.t, 1, 0.25) * 0.035 - hit * 0.12;
    }
    const g = 1.3 + wave(m.t, 2) * 0.5 + m.hover * 0.9 + Math.abs(hit);
    if (edge.current) edge.current.emissiveIntensity = g;
    if (dial.current) dial.current.emissiveIntensity = g;
    if (needle.current) needle.current.rotation.y = wave(m.t, 1) * 0.8 - m.hover * 0.8;
  });

  return (
    <IconMotion seed={61} float={0.04}>
      <group rotation={[0.2, -0.3, 0.12]} position={[-0.05, -0.78, 0]} scale={1.34}>
        <group ref={iron}>
          <mesh geometry={sole}>
            <meshStandardMaterial color="#C9CDD2" metalness={1} roughness={0.25} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={hot}>
            <meshStandardMaterial ref={edge} color={light} emissive={light} emissiveIntensity={1.3} roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={body}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh geometry={handle}>
            <Shell finish={p.finish} />
          </mesh>
          {/* heat dial under the handle */}
          <group position={[-0.12, 0.66, 0]} ref={needle}>
            <mesh>
              <cylinderGeometry args={[0.2, 0.22, 0.1, 48]} />
              <meshStandardMaterial ref={dial} color={light} emissive={light} emissiveIntensity={1.3} roughness={0.3} />
            </mesh>
            <mesh position={[0.11, 0.06, 0]}>
              <boxGeometry args={[0.12, 0.02, 0.035]} />
              <meshStandardMaterial color="#F5F5F2" />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
