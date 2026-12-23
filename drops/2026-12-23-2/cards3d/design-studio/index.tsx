import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Design Studio',
  description: 'Hiring-track card for the Pomelo Design Studio (4 open roles): a glossy fountain-pen nib with a glowing breather hole and slit, lit by beams seeded from the track name.',
  tags: ['card', 'design', 'pen', 'hiring', 'careers'],
};

export const schema = beamSchema({ name: 'Design Studio' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  brand: { name: 'Brand & Content' },
  research: { name: 'UX Research' },
  grapefruit: { lightMode: 'custom', light: '#FF3D7F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0EC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F4F0" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function DesignStudio(p: P) {
  const light = beamLight(p).color;
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const slit = useRef<THREE.MeshStandardMaterial>(null);
  const nib = useRef<THREE.Group>(null);

  // Nib silhouette: pointed tip, swelling shoulders, a flat collar at the top.
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.95);
    s.bezierCurveTo(0.12, -0.6, 0.48, -0.25, 0.46, 0.18);
    s.bezierCurveTo(0.45, 0.42, 0.36, 0.55, 0.34, 0.62);
    s.lineTo(-0.34, 0.62);
    s.bezierCurveTo(-0.36, 0.55, -0.45, 0.42, -0.46, 0.18);
    s.bezierCurveTo(-0.48, -0.25, -0.12, -0.6, 0, -0.95);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 6, curveSegments: 32 });
    g.translate(0, 0, -0.06);
    return g;
  }, []);

  // Idle: the nib rocks like it's writing, the hole glows; hover: brighter; click: a pen-stroke dip.
  useLoop((m) => {
    if (nib.current) {
      nib.current.rotation.z = -0.5 + wave(m.t, 2) * 0.06 + pressBounce(m.pressAge) * 0.25;
      nib.current.position.y = -0.05 + Math.abs(pressBounce(m.pressAge)) * -0.12;
    }
    const pulse = wave(m.t, 1) * 0.5 + 0.5;
    if (glow.current) glow.current.emissiveIntensity = 1.4 + pulse * 1 + m.hover * 0.8;
    if (slit.current) slit.current.emissiveIntensity = 0.8 + pulse * 0.8 + m.hover * 0.6;
  });

  return (
    <IconMotion seed={58}>
      <group ref={nib} rotation={[0.2, -0.3, -0.5]} position={[0, -0.05, 0]} scale={1.3}>
        <mesh geometry={shape}>
          <Shell finish={p.finish} />
        </mesh>
        {/* collar band */}
        <mesh position={[0, 0.7, 0]} scale={[1, 1, 0.42]}>
          <cylinderGeometry args={[0.4, 0.4, 0.14, 48]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        {/* breather hole */}
        <mesh position={[0, 0.08, 0.115]}>
          <circleGeometry args={[0.085, 40]} />
          <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.8} />
        </mesh>
        <mesh position={[0, 0.08, 0.112]}>
          <ringGeometry args={[0.085, 0.115, 40]} />
          <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
        </mesh>
        {/* slit to the tip */}
        <mesh position={[0, -0.42, 0.115]}>
          <planeGeometry args={[0.025, 0.86]} />
          <meshStandardMaterial ref={slit} color={light} emissive={light} emissiveIntensity={1.2} />
        </mesh>
      </group>
    </IconMotion>
  );
}
