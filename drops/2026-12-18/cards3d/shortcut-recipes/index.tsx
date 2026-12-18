import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Shortcut Recipes',
  description: 'Project card for Sotto Shortcut Recipes: a fat glossy ⌘ keycap with a glowing underlight and engraved loop symbol, lit by beams seeded from the project name.',
  tags: ['card', 'shortcut', 'keycap', 'command', 'project'],
};

export const schema = beamSchema({ name: 'Shortcut Recipes' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'option-space': { name: 'Option Space' },
  macros: { name: 'Saved Macros' },
  mint: { lightMode: 'custom', light: '#2EC4B6' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F0F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F3F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function ShortcutRecipes(p: P) {
  const light = beamLight(p).color;
  const cap = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const symMat = useMemo(() => new THREE.MeshStandardMaterial({ color: light, emissive: light, emissiveIntensity: 0.7 }), [light]);

  // ⌘ symbol: four loops joined by a square, as one tube path.
  const cmd = useMemo(() => {
    const s = 0.16;
    const r = 0.1;
    const path = new THREE.CurvePath<THREE.Vector3>();
    const loops: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    loops.forEach(([sx, sy]) => {
      const c = new THREE.EllipseCurve(sx * (s + r), sy * (s + r), r, r, 0, Math.PI * 2, false, 0);
      const pts = c.getPoints(40).map((v) => new THREE.Vector3(v.x, v.y, 0));
      path.add(new THREE.CatmullRomCurve3(pts, true));
    });
    const sq = [[-s, -s], [s, -s], [s, s], [-s, s], [-s, -s]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    path.add(new THREE.CatmullRomCurve3(sq, false, 'catmullrom', 0));
    return path.curves.map((c) => new THREE.TubeGeometry(c as THREE.Curve<THREE.Vector3>, 64, 0.028, 10, false));
  }, []);

  // Idle: the key presses itself twice per loop and the underlight flares;
  // hover keeps it half-pressed and brighter, a click slams it down.
  useLoop((m) => {
    const tap = blink(m.t, 0.2, 0.05) + blink(m.t, 0.7, 0.05);
    const press = Math.abs(pressBounce(m.pressAge));
    if (cap.current) cap.current.position.y = 0.05 - tap * 0.12 - m.hover * 0.05 - press * 0.18 + wave(m.t, 1) * 0.01;
    if (glow.current) glow.current.emissiveIntensity = 1.2 + tap * 2.2 + m.hover * 1 + press * 2;
    symMat.emissiveIntensity = 0.6 + tap * 1.5;
  });

  return (
    <IconMotion seed={91}>
      <group rotation={[0.55, -0.6, 0]} position={[0, -0.2, 0]} scale={0.95}>
        {/* switch housing with the glowing gap between it and the cap */}
        <RoundedBox args={[1.25, 0.22, 1.25]} radius={0.06} smoothness={4} position={[0, -0.42, 0]}>
          <Shell finish={p.finish === 'chrome' ? 'glossy' : 'matte'} />
        </RoundedBox>
        <RoundedBox args={[1.12, 0.1, 1.12]} radius={0.04} smoothness={3} position={[0, -0.28, 0]}>
          <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
        </RoundedBox>
        <group ref={cap} position={[0, 0.05, 0]}>
          <RoundedBox args={[1.15, 0.5, 1.15]} radius={0.16} smoothness={6}>
            <Shell finish={p.finish} />
          </RoundedBox>
          {/* engraved ⌘ on the top face */}
          <group position={[0, 0.255, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            {cmd.map((g, i) => (
              <mesh key={i} geometry={g} material={symMat} />
            ))}
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
