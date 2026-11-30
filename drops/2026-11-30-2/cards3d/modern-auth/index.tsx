import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Modern Auth',
  description: "Project card for Tonerpost's OAuth bridge: a glossy white shield with a glowing keyhole, lit by beams seeded from the project name.",
  tags: ['card', 'security', 'oauth', 'shield', 'auth', 'project'],
};

export const schema = beamSchema({ name: 'Modern Auth' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'token-vault': { name: 'Token Vault' },
  'conditional-access': { name: 'Conditional Access' },
  rose: { lightMode: 'custom', light: '#E5487A', background: '#140B15' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEEC" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Classic heater-shield outline. */
function shieldShape(scale: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.62 * scale);
  s.bezierCurveTo(0.22 * scale, 0.5 * scale, 0.42 * scale, 0.5 * scale, 0.56 * scale, 0.48 * scale);
  s.bezierCurveTo(0.58 * scale, 0.0, 0.46 * scale, -0.42 * scale, 0, -0.7 * scale);
  s.bezierCurveTo(-0.46 * scale, -0.42 * scale, -0.58 * scale, 0.0, -0.56 * scale, 0.48 * scale);
  s.bezierCurveTo(-0.42 * scale, 0.5 * scale, -0.22 * scale, 0.5 * scale, 0, 0.62 * scale);
  return s;
}

export default function ModernAuth(p: P) {
  const light = beamLight(p).color;
  const hole = useRef<THREE.MeshStandardMaterial>(null);
  const spin = useRef<THREE.Group>(null);

  const [shield, rim, keyhole] = useMemo(() => {
    const outer = new THREE.ExtrudeGeometry(shieldShape(1), { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 6, curveSegments: 32 });
    outer.translate(0, 0, -0.09);
    const inner = new THREE.ExtrudeGeometry(shieldShape(0.78), { depth: 0.04, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 32 });
    inner.translate(0, -0.02, 0.15);
    const k = new THREE.Shape();
    k.absarc(0, 0.1, 0.12, 0, Math.PI * 2, false);
    const slot = new THREE.Shape();
    slot.moveTo(-0.06, 0.04);
    slot.lineTo(0.06, 0.04);
    slot.lineTo(0.09, -0.26);
    slot.lineTo(-0.09, -0.26);
    slot.closePath();
    const kg = new THREE.ExtrudeGeometry([k, slot], { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
    kg.translate(0, 0, 0.22);
    return [outer, inner, kg];
  }, []);

  // Idle: the keyhole breathes and blinks once like a token refresh; hover turns the shield
  // toward you; click spins it a full turn.
  useLoop((m) => {
    if (hole.current) hole.current.emissiveIntensity = 1.2 + (wave(m.t, 1) * 0.5 + 0.5) * 0.8 + blink(m.t, 0.7, 0.04) * 1.5 + m.hover * 0.8;
    if (spin.current) {
      const age = m.pressAge;
      const turn = Number.isFinite(age) && age < 0.9 ? (1 - Math.pow(1 - age / 0.9, 3)) * Math.PI * 2 : 0;
      spin.current.rotation.y = turn + pressBounce(age) * 0.1;
    }
  });

  return (
    <IconMotion seed={57}>
      <group rotation={[0.08, -0.35, 0]} position={[0, -0.05, 0]} scale={1.32}>
        <group ref={spin}>
          <mesh geometry={shield}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh geometry={rim}>
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} />
          </mesh>
          <mesh geometry={keyhole}>
            <meshStandardMaterial ref={hole} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
