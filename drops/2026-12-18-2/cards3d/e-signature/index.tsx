import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'E-Signature',
  description: 'Project card for Sigil E-Signature: a glossy white fountain pen with a glowing nib and band, lit by beams seeded from the project name.',
  tags: ['card', 'signature', 'pen', 'e-sign', 'project'],
};

export const schema = beamSchema({ name: 'E-Signature' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'sign-flows': { name: 'Sign Flows' },
  'bulk-send': { name: 'Bulk Send' },
  chartreuse: { lightMode: 'custom', light: '#D4FF3A' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EE" metalness={0.9} roughness={0.32} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F3F2" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F6F5" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ESignature(p: P) {
  const light = beamLight(p).color;
  const nibMat = useRef<THREE.MeshStandardMaterial>(null);
  const bandMat = useRef<THREE.MeshStandardMaterial>(null);
  const pen = useRef<THREE.Group>(null);

  // Pen along +y: cap end at the top, nib at the bottom.
  const geo = useMemo(() => {
    const barrel = new THREE.LatheGeometry(
      [[0.001, 1.0], [0.1, 0.99], [0.15, 0.95], [0.165, 0.85], [0.165, 0.05], [0.15, 0.0], [0.13, -0.08], [0.11, -0.3], [0.1, -0.34]].map(
        ([x, y]) => new THREE.Vector2(x, y),
      ),
      64,
    );
    // Nib: a pointed shield shape, extruded and bevelled.
    const s = new THREE.Shape();
    s.moveTo(-0.1, 0);
    s.quadraticCurveTo(-0.11, -0.22, 0, -0.42);
    s.quadraticCurveTo(0.11, -0.22, 0.1, 0);
    s.closePath();
    const nib = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
    nib.translate(0, 0, -0.015);
    return { barrel, nib };
  }, []);

  // Idle: the nib "writes" a little (tilts and glows), the band breathes. Hover brightens; click flicks the pen.
  useLoop((m) => {
    const stroke = blink(m.t, 0.4, 0.12) + blink(m.t, 0.7, 0.08) * 0.6;
    if (nibMat.current) nibMat.current.emissiveIntensity = 1.1 + stroke * 1.6 + m.hover * 0.8;
    if (bandMat.current) bandMat.current.emissiveIntensity = 0.9 + (wave(m.t, 1) * 0.5 + 0.5) * 0.7 + m.hover * 0.6;
    if (pen.current) pen.current.rotation.z = -0.6 + stroke * 0.06 + pressBounce(m.pressAge) * 0.35;
  });

  return (
    <IconMotion seed={41}>
      <group position={[0.05, -0.28, 0]} scale={1.4}>
        <group ref={pen} rotation={[0.35, 0.25, -0.6]}>
          <mesh geometry={geo.barrel} position={[0, 0.0, 0]}>
            <Shell finish={p.finish} />
          </mesh>
          {/* clip */}
          <mesh position={[0, 0.62, 0.19]}>
            <boxGeometry args={[0.06, 0.5, 0.03]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          {/* glowing band between cap and grip */}
          <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.168, 0.026, 16, 64]} />
            <meshStandardMaterial ref={bandMat} color={light} emissive={light} emissiveIntensity={1.2} roughness={0.3} />
          </mesh>
          {/* nib with a glowing slit */}
          <mesh geometry={geo.nib} position={[0, -0.32, 0]}>
            <meshPhysicalMaterial color="#E9ECEF" metalness={0.35} roughness={0.25} clearcoat={1} />
          </mesh>
          <mesh position={[0, -0.52, 0.03]}>
            <boxGeometry args={[0.018, 0.2, 0.01]} />
            <meshStandardMaterial ref={nibMat} color={light} emissive={light} emissiveIntensity={1.4} />
          </mesh>
          <mesh position={[0, -0.42, 0.03]}>
            <circleGeometry args={[0.024, 24]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
