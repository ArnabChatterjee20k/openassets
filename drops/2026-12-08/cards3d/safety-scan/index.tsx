import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Safety Scan',
  description: 'Project card for Kerf Safety Scan: a glossy white shield with a glowing check and a scan ring sweeping down it, lit by beams seeded from the project name.',
  tags: ['card', 'security', 'shield', 'scan', 'project'],
};

export const schema = beamSchema({ name: 'Safety Scan' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'phish-guard': { name: 'Phish Guard' },
  'link-audit': { name: 'Link Audit' },
  safety: { lightMode: 'custom', light: '#FFDD00' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.5, background: '#081A3D' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#EEF1F6" metalness={0.85} roughness={0.32} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F2F6" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SafetyScan(p: P) {
  const light = beamLight(p).color;

  const shield = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.78);
    s.bezierCurveTo(0.26, 0.64, 0.5, 0.64, 0.64, 0.64);
    s.lineTo(0.64, 0.05);
    s.bezierCurveTo(0.64, -0.42, 0.3, -0.68, 0, -0.84);
    s.bezierCurveTo(-0.3, -0.68, -0.64, -0.42, -0.64, 0.05);
    s.lineTo(-0.64, 0.64);
    s.bezierCurveTo(-0.5, 0.64, -0.26, 0.64, 0, 0.78);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 8, curveSegments: 32 });
    g.translate(0, 0, -0.11);
    return g;
  }, []);

  const check = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.34, 0.04);
    s.lineTo(-0.1, -0.22);
    s.lineTo(0.36, 0.26);
    s.lineTo(0.25, 0.37);
    s.lineTo(-0.1, 0.01);
    s.lineTo(-0.23, 0.15);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 });
    g.translate(0, 0, 0.16);
    return g;
  }, []);

  const checkMat = useRef<THREE.MeshStandardMaterial>(null);
  const scan = useRef<THREE.Mesh>(null);
  const scanMat = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: a scan bar sweeps top-to-bottom twice per loop, the check breathes.
  // Hover brightens; click flashes the check.
  useLoop((m) => {
    const u = cycle(m.t, 2);
    if (scan.current) scan.current.position.y = 0.6 - u * 1.25;
    if (scanMat.current) scanMat.current.opacity = Math.sin(Math.PI * u) * (0.75 + m.hover * 0.25);
    if (checkMat.current) checkMat.current.emissiveIntensity = 0.4 + (wave(m.t, 1) * 0.5 + 0.5) * 0.4 + m.hover * 0.6 + Math.abs(pressBounce(m.pressAge)) * 2;
  });

  return (
    <IconMotion seed={23}>
      <group rotation={[0.08, -0.42, 0.04]} position={[0, -0.05, 0]} scale={1.2}>
        <mesh geometry={shield}>
          <Shell finish={p.finish} />
        </mesh>
        <mesh geometry={check}>
          <meshStandardMaterial ref={checkMat} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
        </mesh>
        {/* scan bar: a thin glowing slab passing in front of the face */}
        <mesh ref={scan} position={[0, 0.3, 0.2]}>
          <boxGeometry args={[1.3, 0.035, 0.02]} />
          <meshStandardMaterial ref={scanMat} color={light} emissive={light} emissiveIntensity={2} transparent opacity={0.6} />
        </mesh>
      </group>
    </IconMotion>
  );
}
