import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Night Log',
  description: 'Project card for the record book: a white field journal with a glowing moon set into the cover, an elastic strap and a ribbon.',
  tags: ['card', 'journal', 'notebook', 'records', 'moon', 'project'],
};

export const schema = beamSchema({ name: 'Night Log', light: '#FFD27F' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'county-records': { name: 'County Records' },
  'members-digest': { name: 'Members’ Digest' },
  moonlight: { lightMode: 'custom', light: '#FFE1A0' },
  chrome: { finish: 'chrome', name: 'Open Data' },
  matte: { finish: 'matte', beams: 0.6 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EE" metalness={0.75} roughness={0.3} envMapIntensity={1.7} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const W = 1.28;
const H = 1.74;
const D = 0.3;

function moonGeometry() {
  const R = 0.31;
  const s = new THREE.Shape();
  s.absarc(0, 0, R, 0.75, Math.PI * 2 - 0.75, false);
  // Back along a tighter circle through the same two tips.
  const tip = new THREE.Vector2(Math.cos(0.75) * R, Math.sin(0.75) * R);
  const cx = 0.17;
  const r = Math.hypot(tip.x - cx, tip.y);
  const a = Math.atan2(tip.y, tip.x - cx);
  s.absarc(cx, 0, r, Math.PI * 2 - a, a, true);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 4, curveSegments: 48 });
  g.translate(-0.05, 0, 0);
  return g;
}

export default function NightLog(p: P) {
  const light = beamLight(p).color;
  const moon = useMemo(moonGeometry, []);
  const ribbon = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.055, 0);
    s.lineTo(0.055, 0);
    s.lineTo(0.055, -0.4);
    s.lineTo(0, -0.33);
    s.lineTo(-0.055, -0.4);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
  }, []);
  const cover = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const page = useRef<THREE.MeshStandardMaterial>(null);

  // The cover lifts a little and lets light out from between the pages.
  useLoop((m) => {
    const open = 0.16 + 0.13 * (0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 2)) * 2 + m.hover * 0.22 + Math.abs(pressBounce(m.pressAge)) * 0.4;
    if (cover.current) cover.current.rotation.y = -open;
    if (page.current) page.current.emissiveIntensity = 0.35 + open * 1.5;
    if (glow.current) glow.current.emissiveIntensity = 1.4 + 0.45 * wave(m.t, 1) + m.hover * 0.7;
    if (tail.current) tail.current.rotation.z = 0.1 * wave(m.t, 2);
  });

  return (
    <IconMotion seed={12}>
      <group position={[0, -0.02, 0]} rotation={[0.02, 0.42, -0.1]} scale={0.98}>
        <RoundedBox args={[W, H, 0.07]} radius={0.034} smoothness={5} position={[0, 0, -D / 2]}><Shell finish={p.finish} /></RoundedBox>
        {/* Spine */}
        <RoundedBox args={[0.09, H, D + 0.06]} radius={0.04} smoothness={5} position={[-W / 2 + 0.02, 0, 0]}><Shell finish={p.finish} /></RoundedBox>
        {/* Pages: a block with fine leaf lines on its edges, lit on top. */}
        <mesh position={[0.01, 0, -0.01]}>
          <boxGeometry args={[W - 0.12, H - 0.12, D - 0.09]} />
          <meshStandardMaterial color="#D9DAD6" roughness={0.9} />
        </mesh>
        {[-0.07, -0.035, 0, 0.035, 0.07].map((z) => (
          <mesh key={z} position={[0.01, 0, z - 0.01]}>
            <boxGeometry args={[W - 0.114, H - 0.114, 0.006]} />
            <meshStandardMaterial color="#8D918C" roughness={1} />
          </mesh>
        ))}
        <mesh position={[0.01, 0, D / 2 - 0.05]}>
          <planeGeometry args={[W - 0.14, H - 0.14]} />
          <meshStandardMaterial ref={page} color="#E9E9E4" emissive={light} emissiveIntensity={0.6} roughness={1} />
        </mesh>
        <group ref={tail} position={[0.22, -H / 2 + 0.08, 0.02]}>
          <mesh geometry={ribbon}><meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.7} side={THREE.DoubleSide} /></mesh>
        </group>

        <group ref={cover} position={[-W / 2 + 0.02, 0, D / 2]} rotation={[0, -0.16, 0]}>
          <group position={[W / 2 - 0.02, 0, 0]}>
            <RoundedBox args={[W, H, 0.07]} radius={0.034} smoothness={5} castShadow><Shell finish={p.finish} /></RoundedBox>
            {/* Recess with the moon in it, and three stars */}
            <mesh position={[-0.03, 0.2, 0.034]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.45, 0.45, 0.01, 64]} />
              <meshStandardMaterial color="#141A18" roughness={0.5} />
            </mesh>
            <mesh geometry={moon} position={[-0.05, 0.2, 0.05]} rotation={[0, 0, 0.5]}>
              <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.5} roughness={0.3} />
            </mesh>
            {[[0.16, 0.34, 0.032], [0.24, 0.16, 0.022], [0.1, 0.12, 0.018]].map(([x, y, r]) => (
              <mesh key={x} position={[x, y, 0.05]}>
                <octahedronGeometry args={[r * 1.4, 0]} />
                <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} />
              </mesh>
            ))}
            {/* Title plate and strap */}
            <RoundedBox args={[0.56, 0.055, 0.02]} radius={0.01} smoothness={3} position={[-0.03, -0.46, 0.038]}><meshStandardMaterial color="#9EA5A1" roughness={0.6} /></RoundedBox>
            <RoundedBox args={[0.34, 0.045, 0.02]} radius={0.01} smoothness={3} position={[-0.03, -0.58, 0.038]}><meshStandardMaterial color="#9EA5A1" roughness={0.6} /></RoundedBox>
            <RoundedBox args={[0.07, H + 0.02, 0.09]} radius={0.012} smoothness={3} position={[W / 2 - 0.16, 0, 0]}><meshStandardMaterial color="#1D2522" roughness={0.7} /></RoundedBox>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
