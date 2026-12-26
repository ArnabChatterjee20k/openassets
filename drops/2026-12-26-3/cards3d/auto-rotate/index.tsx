import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, ease, clamp, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Auto-Rotate',
  description: 'Project card for Crimp Auto-Rotate: a glossy key inside two glowing arrows. The arrows turn and the key flips over, new for old.',
  tags: ['card', 'key rotation', 'credentials', 'automation', 'project'],
};

export const schema = beamSchema({ name: 'Auto-Rotate' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'token-refresh': { name: 'Token Refresh' },
  'cert-renewal': { name: 'Certificate Renewal' },
  'crimp-red': { lightMode: 'custom', light: '#FF2F55' },
  chrome: { finish: 'chrome', name: 'Signing Keys' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E7ED" metalness={0.75} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const R = 0.98;
const ARC = 2.3; // radians covered by each arrow's shaft

export default function AutoRotate(p: P) {
  const light = beamLight(p).color;
  const ring = useRef<THREE.Group>(null);
  const key = useRef<THREE.Group>(null);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // One bevelled key: round bow with a hole, shaft and two teeth, all one piece.
  const keyGeo = useMemo(() => {
    const s = new THREE.Shape();
    const a = 0.3;
    s.absarc(0, 0.36, 0.34, -Math.PI / 2 + a, (Math.PI * 3) / 2 - a, false);
    s.lineTo(-0.1, -0.72);
    s.lineTo(0, -0.8);
    s.lineTo(0.1, -0.72);
    s.lineTo(0.1, -0.66);
    s.lineTo(0.31, -0.66);
    s.lineTo(0.31, -0.5);
    s.lineTo(0.1, -0.5);
    s.lineTo(0.1, -0.38);
    s.lineTo(0.25, -0.38);
    s.lineTo(0.25, -0.22);
    s.lineTo(0.1, -0.22);
    s.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0.42, 0.13, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.045, bevelSegments: 6, curveSegments: 48 });
    g.translate(0, 0.08, -0.065);
    return g;
  }, []);

  // Arrows make half a turn, so the loop closes; the key flips once and settles.
  useLoop((m) => {
    const u = cycle(m.t);
    const press = pressBounce(m.pressAge);
    if (ring.current) ring.current.rotation.z = -Math.PI * ease.inOut(u) - press * 0.6;
    if (key.current) key.current.rotation.y = Math.PI * 2 * ease.inOut(clamp((u - 0.25) / 0.5)) + press * 0.8;
    for (const mat of mats.current) if (mat) mat.emissiveIntensity = 0.65 + (0.5 + 0.5 * wave(m.t, 2)) * 0.3 + m.hover * 0.6 + Math.abs(press) * 1.5;
  });

  return (
    <IconMotion seed={58}>
      <group rotation={[0.06, -0.08, 0.08]} position={[0, 0.02, 0]} scale={1.14}>
        <group ref={ring}>
          {[0, Math.PI].map((turn, i) => (
            <group key={turn} rotation={[0, 0, turn + 0.35]}>
              <mesh>
                <torusGeometry args={[R, 0.062, 20, 80, ARC]} />
                <meshStandardMaterial ref={(el) => void (mats.current[i * 2] = el)} color={light} emissive={light} emissiveIntensity={0.7} roughness={0.35} />
              </mesh>
              {/* round tail */}
              <mesh position={[Math.cos(ARC) * R, Math.sin(ARC) * R, 0]}>
                <sphereGeometry args={[0.062, 24, 18]} />
                <meshStandardMaterial color={light} emissive={light} emissiveIntensity={0.7} roughness={0.35} />
              </mesh>
              {/* head, pointing clockwise */}
              <mesh position={[R * Math.cos(-0.1), R * Math.sin(-0.1), 0]} rotation={[0, 0, Math.PI - 0.1]}>
                <coneGeometry args={[0.17, 0.3, 40]} />
                <meshStandardMaterial ref={(el) => void (mats.current[i * 2 + 1] = el)} color={light} emissive={light} emissiveIntensity={0.7} roughness={0.35} />
              </mesh>
            </group>
          ))}
        </group>
        <group ref={key}>
          <mesh geometry={keyGeo} rotation={[0, 0, -0.42]} scale={0.94}>
            <Shell finish={p.finish} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
