import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Morning Brief',
  description: 'Project card for the summary waiting at breakfast: a coffee cup on its saucer, glowing coffee and two curls of steam, lit by beams seeded from the project name.',
  tags: ['card', 'coffee', 'morning', 'summary', 'ai assistant'],
};

export const schema = beamSchema({ name: 'Morning Brief', light: '#FFB627' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'weekly-recap': { name: 'Weekly Recap' },
  'team-digest': { name: 'Team Digest' },
  'gloam-amber': { lightMode: 'custom', light: '#FFB627' },
  chrome: { finish: 'chrome' },
  matte: { name: 'Day Planner', finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F3EFF4' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshPhysicalMaterial color="#DCE0E8" metalness={0.55} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} envMapIntensity={1.5} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96);

export default function MorningBrief(p: P) {
  const light = beamLight(p).color;
  const coffee = useRef<THREE.MeshStandardMaterial>(null);
  const surface = useRef<THREE.Group>(null);
  const steam = useRef<(THREE.Group | null)[]>([]);

  const cup = useMemo(
    () => lathe([[0, 0], [0.3, 0], [0.34, 0.03], [0.36, 0.08], [0.52, 0.2], [0.66, 0.42], [0.72, 0.7], [0.735, 0.86], [0.72, 0.885], [0.695, 0.875], [0.67, 0.7], [0.6, 0.44], [0.46, 0.24], [0.28, 0.14], [0, 0.12]]),
    [],
  );
  const saucer = useMemo(() => lathe([[0, -0.08], [0.5, -0.08], [0.56, -0.05], [0.9, 0.04], [1.08, 0.14], [1.1, 0.16], [1.08, 0.18], [0.88, 0.09], [0.5, 0.0], [0, 0.0]]), []);
  const handle = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.62, 0.72], [0.88, 0.78], [1.08, 0.64], [1.04, 0.42], [0.82, 0.28], [0.54, 0.27]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 60, 0.066, 18),
    [],
  );
  // An S of steam, thin at both ends.
  const curl = useMemo(() => {
    const path = new THREE.CatmullRomCurve3([[0, 0], [0.09, 0.14], [-0.02, 0.3], [-0.08, 0.44], [0.03, 0.6]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
    const g = new THREE.TubeGeometry(path, 48, 0.05, 14);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    const c = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i);
      path.getPointAt(Math.min(1, u), c);
      const k = 0.12 + 0.88 * Math.sin(Math.PI * u) ** 0.7;
      pos.setXYZ(i, c.x + (pos.getX(i) - c.x) * k, c.y + (pos.getY(i) - c.y) * k, c.z + (pos.getZ(i) - c.z) * k);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  useLoop((m) => {
    if (coffee.current) coffee.current.emissiveIntensity = 0.45 + (wave(m.t, 1) * 0.5 + 0.5) * 0.25 + m.hover * 0.3;
    if (surface.current) {
      surface.current.rotation.z = wave(m.t, 2) * 0.025 + pressBounce(m.pressAge) * 0.14;
      surface.current.rotation.x = wave(m.t, 2, 0.25) * 0.02;
    }
    // Curls stretch and sway out of step; hover sends them higher.
    steam.current.forEach((s, i) => {
      if (!s) return;
      s.scale.set(1 + wave(m.t, 2, i * 0.4) * 0.45, (i ? 0.8 : 1) * (1 + wave(m.t, 1, 0.1 + i * 0.5) * 0.16 + m.hover * 0.25), 1);
      s.position.x = (i ? 0.2 : -0.14) + wave(m.t, 1, i * 0.5) * 0.03;
    });
  });

  return (
    <IconMotion seed={83} float={0.03} sway={0.1}>
      <group position={[-0.06, -1.0, 0]} rotation={[0.04, -0.25, 0]} scale={1.22}>
        <mesh geometry={saucer}><Shell finish={p.finish} c="#D3CCD8" /></mesh>
        <group position={[0, 0.02, 0]}>
          <mesh geometry={cup}><Shell finish={p.finish} /></mesh>
          <mesh geometry={handle}><Shell finish={p.finish} /></mesh>
          <group ref={surface} position={[0, 0.78, 0]}>
            <mesh>
              <cylinderGeometry args={[0.68, 0.66, 0.02, 72]} />
              <meshStandardMaterial ref={coffee} color={light} emissive={light} emissiveIntensity={0.6} roughness={0.35} envMapIntensity={0.3} />
            </mesh>
          </group>
          {[0, 1].map((i) => (
            <group key={i} ref={(el) => void (steam.current[i] = el)} position={[i ? 0.2 : -0.14, 0.98, 0]} scale={[1, i ? 0.8 : 1, 1]}>
              <mesh geometry={curl}>
                <meshStandardMaterial color="#FFFFFF" emissive={light} emissiveIntensity={0.35} roughness={0.5} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
