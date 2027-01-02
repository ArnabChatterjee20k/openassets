import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Plain Files',
  description: 'Project card for local files: a glossy white folder that opens a little to show one glowing page between two ordinary ones.',
  tags: ['card', 'folder', 'files', 'markdown', 'local', 'feature'],
};

export const schema = beamSchema({ name: 'Plain Files' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'markdown-export': { name: 'Markdown Export' },
  'local-first': { name: 'Local First' },
  'yellow-dot': { lightMode: 'custom', light: '#FFDD00' },
  matte: { finish: 'matte', name: 'Archive' },
  chrome: { finish: 'chrome', name: 'Backup' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E6EAF1" metalness={0.72} roughness={0.38} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const bevel = { bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 5, curveSegments: 14 };

export default function PlainFiles(p: P) {
  const light = beamLight(p).color;
  const front = useRef<THREE.Group>(null);
  const page = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  const geo = useMemo(() => {
    const r = 0.12;
    const back = new THREE.Shape(); // with the tab on the left
    back.moveTo(-0.95 + r, 0);
    back.lineTo(0.95 - r, 0);
    back.quadraticCurveTo(0.95, 0, 0.95, r);
    back.lineTo(0.95, 1.2 - r);
    back.quadraticCurveTo(0.95, 1.2, 0.95 - r, 1.2);
    back.lineTo(-0.1, 1.2);
    back.lineTo(-0.26, 1.38);
    back.lineTo(-0.95 + r, 1.38);
    back.quadraticCurveTo(-0.95, 1.38, -0.95, 1.38 - r);
    back.lineTo(-0.95, r);
    back.quadraticCurveTo(-0.95, 0, -0.95 + r, 0);
    const lid = new THREE.Shape();
    lid.moveTo(-0.95 + r, 0);
    lid.lineTo(0.95 - r, 0);
    lid.quadraticCurveTo(0.95, 0, 0.95, r);
    lid.lineTo(0.95, 1.02 - r);
    lid.quadraticCurveTo(0.95, 1.02, 0.95 - r, 1.02);
    lid.lineTo(-0.95 + r, 1.02);
    lid.quadraticCurveTo(-0.95, 1.02, -0.95, 1.02 - r);
    lid.lineTo(-0.95, r);
    lid.quadraticCurveTo(-0.95, 0, -0.95 + r, 0);
    return { back: new THREE.ExtrudeGeometry(back, { depth: 0.05, ...bevel }), lid: new THREE.ExtrudeGeometry(lid, { depth: 0.06, ...bevel }) };
  }, []);

  // The flap breathes open and the glowing page rises with it.
  useLoop((m) => {
    const open = (wave(m.t, 1, -0.25) * 0.5 + 0.5) * 0.7 + m.hover * 0.5 + Math.max(0, pressBounce(m.pressAge)) * 0.8;
    if (front.current) front.current.rotation.x = 0.16 + open * 0.16;
    if (page.current) page.current.position.y = 0.82 + open * 0.15;
    if (glow.current) glow.current.emissiveIntensity = 0.7 + open * 0.8;
  });

  return (
    <IconMotion seed={88}>
      <group rotation={[0, -0.4, 0]} position={[0, -0.86, 0]} scale={1.08}>
        <mesh geometry={geo.back} position={[0, 0, -0.2]}><Shell finish={p.finish} /></mesh>
        <RoundedBox args={[1.6, 1.1, 0.03]} radius={0.014} smoothness={4} position={[0.03, 0.74, -0.06]} rotation={[0.03, 0, -0.02]}>
          <meshPhysicalMaterial color="#C9CDD6" roughness={0.5} />
        </RoundedBox>
        <group ref={page} position={[-0.02, 0.82, 0.01]} rotation={[0.08, 0, 0.03]}>
          <RoundedBox args={[1.52, 1.16, 0.035]} radius={0.016} smoothness={4}>
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.05} roughness={0.35} />
          </RoundedBox>
          {/* three lines of writing at the top of the page */}
          {[0.9, 0.56].map((w, i) => (
            <mesh key={w} position={[-0.62 + w / 2, 0.45 - i * 0.13, 0.021]}>
              <planeGeometry args={[w, 0.05]} />
              <meshStandardMaterial color="#14151A" roughness={0.7} />
            </mesh>
          ))}
        </group>
        <group ref={front} position={[0, 0, 0.1]} rotation={[0.3, 0, 0]}>
          <mesh geometry={geo.lid}><Shell finish={p.finish} /></mesh>
          {/* a small label plate */}
          <RoundedBox args={[0.56, 0.2, 0.03]} radius={0.014} smoothness={4} position={[-0.5, 0.24, 0.1]}>
            <meshPhysicalMaterial color="#AEB4C0" roughness={0.35} metalness={0.5} />
          </RoundedBox>
        </group>
      </group>
    </IconMotion>
  );
}
