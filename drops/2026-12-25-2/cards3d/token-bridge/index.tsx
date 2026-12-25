import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Token Bridge',
  description: 'Project card for moving tokens between chains: a white arched bridge between two towers with one glowing token rolling across it.',
  tags: ['card', 'bridge', 'cross-chain', 'transfer', 'project'],
};

export const schema = beamSchema({ name: 'Token Bridge' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'instant-swap': { name: 'Instant Swap' },
  payouts: { name: 'Payouts' },
  blue: { lightMode: 'custom', light: '#3F7CFF' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', beams: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshPhysicalMaterial color="#C9CED8" metalness={0.72} roughness={0.3} clearcoat={1} clearcoatRoughness={0.12} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const SPAN = 0.92;
const RISE = 0.24;
/** Deck height at x. */
const deckY = (x: number) => 0.02 + RISE * (1 - (x / SPAN) ** 2);

export default function TokenBridge(p: P) {
  const light = beamLight(p).color;
  const deck = useMemo(() => {
    const s = new THREE.Shape();
    const n = 28;
    for (let i = 0; i <= n; i++) {
      const x = -SPAN + (i / n) * SPAN * 2;
      if (i) s.lineTo(x, deckY(x));
      else s.moveTo(x, deckY(x));
    }
    s.lineTo(SPAN, -0.62);
    s.lineTo(0.66, -0.62);
    s.absarc(0, -0.62, 0.66, 0, Math.PI, false);
    s.lineTo(-SPAN, -0.62);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 5, curveSegments: 48 });
    g.translate(0, 0, -0.25);
    return g;
  }, []);
  const rail = useMemo(() => {
    const line = Array.from({ length: 15 }, (_, i) => -0.92 + (i / 14) * 1.84).map((x) => new THREE.Vector3(x, deckY(x) + 0.05, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 64, 0.045, 16);
  }, []);
  const coin = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  // The token rolls from one side to the other and back; it rests mid-span at t = 0.
  useLoop((m) => {
    const x = wave(m.t, 1) * 0.54;
    const r = 0.25;
    if (coin.current) {
      const hop = Math.abs(pressBounce(m.pressAge)) * 0.6;
      coin.current.position.set(x, deckY(x) + r + 0.03 + hop, 0);
    }
    if (spin.current) spin.current.rotation.z = -x / r;
    if (glow.current) glow.current.emissiveIntensity = 1.3 + wave(m.t, 2) * 0.3 + m.hover * 0.9;
  });

  return (
    <IconMotion seed={58} float={0.04}>
      <group position={[0, -0.22, 0]} rotation={[0.12, -0.2, 0]} scale={1.12}>
        <mesh geometry={deck}><Shell finish={p.finish} /></mesh>
        {/* kerbs */}
        {[-0.23, 0.23].map((z) => (
          <mesh key={z} geometry={rail} position={[0, 0, z]}><Shell finish={p.finish} color="#C9CCD3" /></mesh>
        ))}
        {/* towers */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 1.08, 0, 0]}>
            <RoundedBox args={[0.34, 0.98, 0.66]} radius={0.06} smoothness={6} position={[0, -0.16, 0]}><Shell finish={p.finish} color="#E6E7EB" /></RoundedBox>
            <RoundedBox args={[0.42, 0.1, 0.74]} radius={0.04} smoothness={5} position={[0, 0.36, 0]}><Shell finish={p.finish} /></RoundedBox>
            {s < 0
              ? <mesh position={[0, 0.41, 0]}><sphereGeometry args={[0.19, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2]} /><Shell finish={p.finish} /></mesh>
              : <RoundedBox args={[0.27, 0.2, 0.34]} radius={0.04} smoothness={5} position={[0, 0.5, 0]}><Shell finish={p.finish} /></RoundedBox>}
            <mesh position={[0, -0.1, 0.335]}><circleGeometry args={[0.075, 32]} /><meshStandardMaterial color="#34363D" roughness={0.4} /></mesh>
          </group>
        ))}
        {/* the token */}
        <group ref={coin} position={[0, deckY(0) + 0.28, 0]}>
          <group ref={spin}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.25, 0.25, 0.11, 64]} />
              <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
            </mesh>
            {[1, -1].map((s) => (
              <group key={s} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
                <mesh position={[0, 0, 0.058]}><circleGeometry args={[0.2, 40, Math.PI * 0.25, Math.PI]} /><meshStandardMaterial color="#ffffff" roughness={0.3} /></mesh>
                <mesh position={[0.068, -0.068, 0.058]}><circleGeometry args={[0.055, 32]} /><meshStandardMaterial color="#ffffff" roughness={0.3} /></mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
