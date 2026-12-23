import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Heart Zones',
  description: 'Project card for Fjell Heart Zones: a glossy white heart with a glowing pulse band that beats, lit by beams seeded from the project name.',
  tags: ['card', 'heart rate', 'health', 'fitness', 'project'],
};

export const schema = beamSchema({ name: 'Heart Zones' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
  bpm: select(['resting', 'workout'], 'Pulse').default('resting'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  recovery: { name: 'Recovery Score' },
  'vo2-max': { name: 'VO2 Max' },
  ember: { lightMode: 'custom', light: '#E4572E' },
  workout: { bpm: 'workout' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F2F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F7" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function HeartZones(p: P) {
  const light = beamLight(p).color;
  const heart = useRef<THREE.Group>(null);
  const band = useRef<THREE.MeshStandardMaterial>(null);

  const geo = useMemo(() => {
    const s = new THREE.Shape();
    // classic heart from two cubic lobes, point down
    s.moveTo(0, -0.62);
    s.bezierCurveTo(-0.15, -0.45, -0.72, -0.1, -0.68, 0.22);
    s.bezierCurveTo(-0.64, 0.55, -0.22, 0.66, 0, 0.36);
    s.bezierCurveTo(0.22, 0.66, 0.64, 0.55, 0.68, 0.22);
    s.bezierCurveTo(0.72, -0.1, 0.15, -0.45, 0, -0.62);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.14, bevelSegments: 8, curveSegments: 32 });
    g.center();
    return g;
  }, []);

  // A pulse line across the heart's face.
  const pulse = useMemo(() => {
    const pts = [[-0.62, 0.02], [-0.26, 0.02], [-0.16, 0.2], [-0.04, -0.2], [0.08, 0.3], [0.18, 0.02], [0.62, 0.02]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 80, 0.035, 10, false);
  }, []);

  // Heartbeat: a double "lub-dub" pump; workout beats twice as often. Hover quickens the glow; click = big beat.
  useLoop((m) => {
    const n = p.bpm === 'workout' ? 4 : 2;
    const u = ((m.t / 4) * n) % 1;
    const beat = Math.exp(-((u - 0.1) ** 2) / 0.002) + 0.6 * Math.exp(-((u - 0.24) ** 2) / 0.002);
    const press = pressBounce(m.pressAge);
    if (heart.current) heart.current.scale.setScalar(1 + beat * 0.05 + Math.abs(press) * 0.12);
    if (band.current) band.current.emissiveIntensity = 1.2 + beat * 1.6 + m.hover * 0.8 + wave(m.t, 1) * 0.15 + Math.abs(press) * 2;
  });

  return (
    <IconMotion seed={31}>
      <group ref={heart} rotation={[0.1, -0.35, 0.08]} position={[0, -0.12, 0]} scale={1.25}>
        <mesh geometry={geo}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh geometry={pulse} position={[0, 0.02, 0.27]}>
          <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} toneMapped={false} />
        </mesh>
      </group>
    </IconMotion>
  );
}
