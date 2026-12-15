import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Version Tags',
  description: 'Project card for Burnish Version Tags: a glossy white luggage tag with a glowing eyelet, swinging on its string, lit by beams seeded from the project name.',
  tags: ['card', 'release', 'tag', 'semver', 'project'],
};

export const schema = beamSchema({ name: 'Version Tags' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  changelog: { name: 'Changelog' },
  'semver-bot': { name: 'Semver Bot' },
  electric: { lightMode: 'custom', light: '#3D5AFE' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.9} roughness={0.38} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.78} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F5F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.06} />;
}

export default function ReleaseTags(p: P) {
  const light = beamLight(p).color;
  const eye = useRef<THREE.MeshStandardMaterial>(null);
  const swing = useRef<THREE.Group>(null);

  // Tag body: a rounded rectangle with a pointed, clipped end and a hole, extruded with a soft bevel.
  const tag = useMemo(() => {
    const s = new THREE.Shape();
    const r = 0.12;
    s.moveTo(-0.5, -0.42 + r);
    s.lineTo(-0.5, 0.42 - r);
    s.quadraticCurveTo(-0.5, 0.42, -0.5 + r, 0.42);
    s.lineTo(0.55, 0.42);
    s.lineTo(0.92, 0.12);
    s.quadraticCurveTo(0.98, 0, 0.92, -0.12);
    s.lineTo(0.55, -0.42);
    s.lineTo(-0.5 + r, -0.42);
    s.quadraticCurveTo(-0.5, -0.42, -0.5, -0.42 + r);
    const h = new THREE.Path();
    h.absarc(0.66, 0, 0.1, 0, Math.PI * 2, true);
    s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 6, curveSegments: 24 });
    g.translate(-0.66, 0, -0.04); // pivot on the eyelet
    return g;
  }, []);

  // String loop from the eyelet up and over.
  const string = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, 0.02),
      new THREE.Vector3(0.12, 0.42, 0.08),
      new THREE.Vector3(-0.02, 0.72, 0.02),
      new THREE.Vector3(-0.16, 0.42, -0.06),
      new THREE.Vector3(0, -0.08, -0.02),
    ]);
    return new THREE.TubeGeometry(c, 64, 0.016, 8, false);
  }, []);

  // Idle: the tag swings gently and the eyelet breathes. Hover brightens it; a click sets it swinging.
  useLoop((m) => {
    if (swing.current) swing.current.rotation.z = -0.5 + wave(m.t, 1) * 0.08 + pressBounce(m.pressAge) * 0.5;
    if (eye.current) eye.current.emissiveIntensity = 1.4 + (wave(m.t, 2, 0.25) * 0.5 + 0.5) * 0.9 + m.hover * 1.2;
  });

  return (
    <IconMotion seed={66}>
      <group rotation={[0.18, -0.12, 0]} position={[-0.3, 0.5, 0]} scale={1.3}>
        <mesh geometry={string}>
          <meshStandardMaterial color="#C9CCD3" roughness={0.5} />
        </mesh>
        <group ref={swing} rotation={[0, 0, -0.5]}>
          <mesh geometry={tag} rotation={[0, 0, Math.PI]}>
            <Shell finish={p.finish} />
          </mesh>
          {/* glowing eyelet */}
          <mesh>
            <torusGeometry args={[0.125, 0.055, 16, 48]} />
            <meshStandardMaterial ref={eye} color={light} emissive={light} emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          {/* engraved lines on the face, like a version stamp */}
          {[0, 1].map((i) => (
            <mesh key={i} position={[0.78 + i * 0.06, 0.08 - i * 0.16, 0.096]} rotation={[0, 0, Math.PI]}>
              <planeGeometry args={[i ? 0.34 : 0.5, 0.06]} />
              <meshStandardMaterial color="#BCC2CC" roughness={0.5} />
            </mesh>
          ))}
        </group>
      </group>
    </IconMotion>
  );
}
