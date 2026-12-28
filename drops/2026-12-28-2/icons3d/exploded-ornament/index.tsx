import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, LOOP_SECONDS, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Exploded Ornament',
  description: 'Hero object for the holiday landing page: a bauble drawn apart like an assembly plan, with a glowing star floating between its shells. Opens on hover, snaps shut on click.',
  tags: ['ornament', 'bauble', 'holiday', 'christmas', 'star', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['glossy', 'clay', 'metal', 'glass']).default('glossy'),
  shellColor: color('Shell').default('#1F63C6'),
  bandColor: color('Band').default('#F1F6FF'),
  insideColor: color('Inside').default('#6FAEF2'),
  starColor: color('Star').default('#FFC400'),
  capColor: color('Cap').default('#E4E9F2'),
  gap: num(0.2, 0.9, 0.05, 'Opening').default(0.65),
  glow: num(0, 1, 0.05, 'Star glow').default(0.5),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  cherry: { shellColor: '#C81E3A', bandColor: '#FFF1DC', insideColor: '#FFC9B8', starColor: '#FFC53D', capColor: '#E8C987' },
  'clay-spruce': { material: 'clay', shellColor: '#2F7A5A', bandColor: '#F6EBD6', insideColor: '#CDE6D2', starColor: '#FF9F43', capColor: '#D9B77E' },
  brass: { material: 'metal', shellColor: '#D9B061', bandColor: '#F3E3BC', insideColor: '#FFF0CC', starColor: '#FFFFFF', capColor: '#C89B4A' },
  frost: { material: 'glass', shellColor: '#BFDDFB', bandColor: '#FFFFFF', insideColor: '#EAF4FF', capColor: '#D5DEEA', gap: 0.55 },
  calm: { mood: 'calm', gap: 0.5, shellColor: '#EEF3FA', bandColor: '#2A6FD0', insideColor: '#8FC1F5' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" side={THREE.DoubleSide} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} side={THREE.DoubleSide} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.85} thickness={0.4} ior={1.3} attenuationColor={c} attenuationDistance={2.5} clearcoat={1} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
  }
}

const R = 0.92; // outer radius
const T = 0.085; // wall thickness
const STAR_Y = -0.1; // low in the gap, so the upper shell doesn't hide it from above
const EDGE = 0.13; // height of the straight-ish band at the opening

/** Outer skin of one half, from the pole to where the band starts. */
const skin = () => {
  const pts: THREE.Vector2[] = [];
  const a1 = Math.acos(EDGE / R);
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * a1;
    pts.push(new THREE.Vector2(Math.sin(a) * R, Math.cos(a) * R));
  }
  return new THREE.LatheGeometry(pts, 96);
};

/** The band round the opening: proud of the shell, with rounded lips and a thickness you can see. */
const band = () => {
  const o = R + 0.035;
  const i = R - T;
  const b = 0.03;
  const pts: THREE.Vector2[] = [];
  const corner = (cx: number, cy: number, a0: number) => {
    for (let k = 0; k <= 6; k++) {
      const a = a0 + (k / 6) * (Math.PI / 2);
      pts.push(new THREE.Vector2(cx + Math.cos(a) * b, cy + Math.sin(a) * b));
    }
  };
  corner(o - b, b, -Math.PI / 2);
  corner(o - b, EDGE + 0.03 - b, 0);
  corner(i + b, EDGE + 0.03 - b, Math.PI / 2);
  corner(i + b, b, Math.PI);
  pts.push(pts[0].clone());
  return new THREE.LatheGeometry(pts, 96);
};

/** Matte lining, so the opening reads as hollow. */
const lining = () => {
  const r = R - T + 0.02;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * (Math.PI / 2 - 0.06);
    pts.push(new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r));
  }
  return new THREE.LatheGeometry(pts, 72);
};

const starGeo = () => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? 0.19 : 0.4;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 8, curveSegments: 4 });
  g.center();
  return g;
};

export default function ExplodedOrnament(p: P) {
  const geo = useMemo(() => ({ skin: skin(), band: band(), lining: lining(), star: starGeo() }), []);
  const top = useRef<THREE.Group>(null);
  const bottom = useRef<THREE.Group>(null);
  const cap = useRef<THREE.Group>(null);
  const star = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const mats = useRef<THREE.MeshPhysicalMaterial>(null);
  const lively = p.mood === 'lively' ? 1 : 0.4;

  // Idle: the shells breathe apart and the star turns from side to side.
  // Hover opens it wider; a click snaps the halves shut and lets them spring back.
  useLoop((m) => {
    const breathe = (0.5 - 0.5 * Math.cos((m.t / LOOP_SECONDS) * Math.PI * 2)) * 0.2 * lively;
    const shut = Number.isFinite(m.pressAge) ? Math.exp(-m.pressAge * 5) : 0;
    const open = (p.gap + breathe + m.hover * 0.14) * (1 - shut) + pressBounce(m.pressAge) * 0.05;
    if (top.current) top.current.position.y = open * 0.62;
    if (bottom.current) bottom.current.position.y = -open * 0.62;
    if (cap.current) cap.current.position.y = open * 0.42;
    if (star.current) {
      star.current.rotation.y = 0.2 + wave(m.t, 1) * 0.75 * lively + pressBounce(m.pressAge) * 1.5;
      star.current.position.y = STAR_Y + wave(m.t, 2) * 0.035 * lively;
      star.current.scale.setScalar(1 + shut * 0.25);
    }
    const g = p.glow * (1 + wave(m.t, 2, 0.1) * 0.2 * lively + m.hover * 0.5 + shut * 1.5);
    if (mats.current) mats.current.emissiveIntensity = g * 0.35;
    if (lamp.current) lamp.current.intensity = g * 5;
  });

  const half = (
    <>
      <mesh geometry={geo.skin} castShadow>
        <Surface kind={p.material} c={p.shellColor} />
      </mesh>
      <mesh geometry={geo.lining}>
        <meshStandardMaterial color={p.insideColor} roughness={0.8} side={THREE.DoubleSide} transparent={p.material === 'glass'} opacity={p.material === 'glass' ? 0.25 : 1} />
      </mesh>
      <mesh geometry={geo.band} castShadow>
        <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.bandColor} />
      </mesh>
    </>
  );

  return (
    <IconMotion seed={25} float={0.05}>
      <group position={[0, -0.27, 0]} rotation={[0.04, 0, -0.16]} scale={0.84}>
        <group ref={top} position={[0, p.gap * 0.62, 0]}>
          {half}
          {/* Cap, crown ridges and hanging ring float off the top. */}
          <group ref={cap} position={[0, p.gap * 0.42, 0]}>
            <mesh position={[0, R + 0.02, 0]}>
              <cylinderGeometry args={[0.2, 0.22, 0.17, 48]} />
              <meshStandardMaterial color={p.capColor} metalness={0.9} roughness={0.28} />
            </mesh>
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.212, R + 0.02, Math.sin(a) * 0.212]}>
                  <capsuleGeometry args={[0.024, 0.12, 6, 12]} />
                  <meshStandardMaterial color={p.capColor} metalness={0.9} roughness={0.28} />
                </mesh>
              );
            })}
            <mesh position={[0, R + 0.24, 0]}>
              <torusGeometry args={[0.13, 0.032, 20, 48]} />
              <meshStandardMaterial color={p.capColor} metalness={0.9} roughness={0.24} />
            </mesh>
          </group>
        </group>
        <group ref={bottom} position={[0, -p.gap * 0.62, 0]} rotation={[Math.PI, 0, 0]}>
          {half}
        </group>
        <group ref={star} rotation={[0, 0.2, 0]} position={[0, STAR_Y, 0.12]}>
          <mesh geometry={geo.star}>
            <meshPhysicalMaterial ref={mats} color={p.starColor} roughness={0.3} clearcoat={0.8} emissive={p.starColor} emissiveIntensity={p.glow * 0.35} />
          </mesh>
        </group>
        <pointLight ref={lamp} color={p.starColor} intensity={p.glow * 5} distance={2.4} decay={1.6} />
      </group>
    </IconMotion>
  );
}
