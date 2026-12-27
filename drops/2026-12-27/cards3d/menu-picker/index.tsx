import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Menu Picker',
  description: 'Feature card for menu and dietary choices: a three-tier white wedding cake piped with pearls, topped with a glowing heart that turns.',
  tags: ['wedding', 'cake', 'menu', 'catering', 'card', 'project'],
};

export const schema = beamSchema({ name: 'Menu Picker', light: '#FFD27F' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'cake-tasting': { name: 'Cake Tasting' },
  'dietary-notes': { name: 'Dietary Notes' },
  candlelight: { lightMode: 'custom', light: '#FFB454' },
  matte: { finish: 'matte', name: 'Bar Tab' },
  chrome: { finish: 'chrome', name: 'Vendor Payments' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.75} roughness={0.32} emissive="#8E97AB" emissiveIntensity={0.18} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** A disc with rounded top and bottom edges, base at y = 0. */
function tier(r: number, h: number, e: number) {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r - e + Math.cos(a) * e, e + Math.sin(a) * e));
  }
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r - e + Math.cos(a) * e, h - e + Math.sin(a) * e));
  }
  pts.push(new THREE.Vector2(0, h));
  return new THREE.LatheGeometry(pts, 96);
}

const TIERS = [
  { r: 0.84, h: 0.46, y: 0, n: 30 },
  { r: 0.58, h: 0.42, y: 0.46, n: 21 },
  { r: 0.35, h: 0.38, y: 0.88, n: 13 },
];

export default function MenuPicker(p: P) {
  const light = beamLight(p).color;
  const groups = useRef<(THREE.Group | null)[]>([]);
  const heart = useRef<THREE.Group>(null);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const { cakes, plate, heartGeo } = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const x = ((16 * Math.sin(a) ** 3) / 17) * 0.24;
      const y = ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17) * 0.24;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    const heartGeo = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.06, bevelSegments: 6, curveSegments: 24 });
    heartGeo.translate(0, 0, -0.035);
    return { cakes: TIERS.map((t) => tier(t.r, t.h, 0.07)), plate: tier(1.04, 0.07, 0.034), heartGeo };
  }, []);

  useLoop((m) => {
    // Tiers wobble a beat apart; a click sends a jelly bounce up the cake.
    groups.current.forEach((g, i) => {
      if (!g) return;
      const b = pressBounce(Math.max(0, m.pressAge - i * 0.07)) * 0.16;
      g.position.y = TIERS[i].y * (1 - b) + i * m.hover * 0.035;
      g.scale.set(1 + b * 0.6, 1 - b, 1 + b * 0.6);
      g.rotation.z = wave(m.t, 2, i * 0.12) * 0.012 * (i + 1);
    });
    if (heart.current) {
      heart.current.rotation.y = 0.42 + (m.t / 4) * Math.PI * 2;
      heart.current.position.y = 1.66 + wave(m.t, 2) * 0.03 + m.hover * 0.1 + Math.abs(pressBounce(m.pressAge)) * 0.3;
    }
    mats.current.forEach((mat, i) => mat && (mat.emissiveIntensity = 0.65 + wave(m.t, 2, -0.12 * i) * 0.3 + m.hover * 0.5));
  });

  const glow = (i: number) => <meshStandardMaterial ref={(el) => void (mats.current[i] = el)} color={light} emissive={light} emissiveIntensity={0.65} roughness={0.3} />;

  return (
    <IconMotion seed={34} sway={0.06}>
      <group position={[0, -1.12, 0]} rotation={[0.1, -0.2, 0]} scale={1.14}>
        {/* stand */}
        <mesh geometry={plate} position={[0, -0.07, 0]}>
          <Shell finish={p.finish} c="#D9DCE3" />
        </mesh>
        {TIERS.map((t, i) => (
          <group key={i} ref={(el) => void (groups.current[i] = el)} position={[0, t.y, 0]}>
            <mesh geometry={cakes[i]}>
              <Shell finish={p.finish} c="#FAFAFC" />
            </mesh>
            {/* piped pearls round the foot */}
            {Array.from({ length: t.n }, (_, k) => {
              const a = (k / t.n) * Math.PI * 2;
              return (
                <mesh key={k} position={[Math.cos(a) * (t.r + 0.025), 0.055, Math.sin(a) * (t.r + 0.025)]}>
                  <sphereGeometry args={[0.058, 20, 16]} />
                  <Shell finish={p.finish} c="#FFFFFF" />
                </mesh>
              );
            })}
            {/* one lit ribbon, round the middle tier */}
            {i === 1 && (
              <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[t.r + 0.008, t.r + 0.008, 0.085, 96, 1, true]} />
                {glow(1)}
              </mesh>
            )}
          </group>
        ))}
        <group ref={heart} position={[0, 1.66, 0]} rotation={[0, 0.42, 0]}>
          <mesh geometry={heartGeo}>{glow(0)}</mesh>
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.22, 12]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
