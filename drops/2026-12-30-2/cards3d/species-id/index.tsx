import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Species ID',
  description: 'Project card for photo identification: a white magnifying glass with a glowing rim, and a small moth beating its wings inside the lens.',
  tags: ['card', 'magnifier', 'identify', 'search', 'moth', 'ai', 'project'],
};

export const schema = beamSchema({ name: 'Species ID', light: '#B9E35A' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ask-an-expert': { name: 'Ask an Expert' },
  'wing-atlas': { name: 'Wing Atlas' },
  lichen: { lightMode: 'custom', light: '#B9E35A' },
  chrome: { finish: 'chrome', name: 'Caterpillar ID' },
  matte: { finish: 'matte', glow: 0.5 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E8EE" metalness={0.75} roughness={0.3} envMapIntensity={1.7} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F1F4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F4F6" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

/** Right-hand half of a small moth, both wings in one bevelled piece. */
function wingGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0.02, 0.06);
  s.bezierCurveTo(0.12, 0.22, 0.26, 0.33, 0.44, 0.34);
  s.bezierCurveTo(0.5, 0.24, 0.46, 0.08, 0.36, 0);
  s.bezierCurveTo(0.4, -0.12, 0.34, -0.26, 0.2, -0.3);
  s.bezierCurveTo(0.1, -0.24, 0.04, -0.12, 0.02, -0.04);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 5, curveSegments: 24 });
}

export default function SpeciesId(p: P) {
  const light = beamLight(p).color;
  const wing = useMemo(wingGeometry, []);
  const rim = useRef<THREE.MeshStandardMaterial>(null);
  const right = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const moth = useRef<THREE.Group>(null);

  // The moth beats its wings behind the glass, the rim glows as if it had just found a match.
  useLoop((m) => {
    const beat = 0.42 + 0.4 * wave(m.t, 2, -0.25) + m.hover * 0.25 * wave(m.t, 8) + Math.abs(pressBounce(m.pressAge)) * 0.8;
    if (right.current && left.current) {
      right.current.rotation.y = -Math.max(0.02, beat);
      left.current.rotation.y = Math.max(0.02, beat);
    }
    if (moth.current) moth.current.position.y = 0.025 * wave(m.t, 2);
    if (rim.current) rim.current.emissiveIntensity = 1.5 + 0.5 * wave(m.t, 1) + m.hover * 0.8 + Math.abs(pressBounce(m.pressAge)) * 2;
  });

  return (
    <IconMotion seed={64}>
      <group position={[-0.16, 0.18, 0]} rotation={[0.04, -0.16, 0.06]} scale={1.02}>
        <mesh castShadow>
          <torusGeometry args={[0.7, 0.105, 32, 96]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <torusGeometry args={[0.575, 0.034, 20, 96]} />
          <meshStandardMaterial ref={rim} color={light} emissive={light} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
        {/* Lens, with a highlight sliding over the top. */}
        <mesh scale={[1, 1, 0.16]} position={[0, 0, 0.06]}>
          <sphereGeometry args={[0.58, 48, 32]} />
          <meshPhysicalMaterial color="#ffffff" transparent opacity={0.1} roughness={0.02} clearcoat={1} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, -0.1]}>
          <circleGeometry args={[0.6, 64]} />
          <meshStandardMaterial color="#0B0F0E" emissive={light} emissiveIntensity={0.16} roughness={0.6} />
        </mesh>

        <group ref={moth} rotation={[0, 0, -0.14]} scale={0.88}>
          <group ref={right} position={[0.015, 0, 0]} rotation={[0, -0.3, 0]}>
            <mesh geometry={wing}><Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} /></mesh>
            <mesh position={[0.3, 0.17, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.02, 28]} />
              <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.1} />
            </mesh>
          </group>
          <group ref={left} position={[-0.015, 0, 0]} rotation={[0, 0.3, 0]}>
            <group scale={[-1, 1, 1]}>
              <mesh geometry={wing}><meshPhysicalMaterial color="#F4F4F6" roughness={p.finish === 'matte' ? 0.75 : 0.2} clearcoat={p.finish === 'matte' ? 0 : 1} side={THREE.DoubleSide} /></mesh>
              <mesh position={[0.3, 0.17, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.02, 28]} />
                <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.1} side={THREE.DoubleSide} />
              </mesh>
            </group>
          </group>
          <mesh position={[0, -0.03, 0.05]}>
            <capsuleGeometry args={[0.042, 0.32, 10, 24]} />
            <meshPhysicalMaterial color="#3A4240" roughness={0.6} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.075, 0.24, 0.06]} rotation={[0, 0, s * -0.55]}>
              <capsuleGeometry args={[0.011, 0.16, 6, 12]} />
              <meshPhysicalMaterial color="#DDE2E0" roughness={0.5} />
            </mesh>
          ))}
        </group>

        {/* Collar and handle, running down to the right. */}
        <group rotation={[0, 0, 0.76]}>
          <mesh position={[0, -0.86, 0]}>
            <cylinderGeometry args={[0.075, 0.085, 0.16, 32]} />
            <meshStandardMaterial color="#C9CCD3" metalness={1} roughness={0.25} />
          </mesh>
          <mesh position={[0, -1.24, 0]} castShadow>
            <capsuleGeometry args={[0.125, 0.5, 16, 40]} />
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, -1.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.122, 0.016, 12, 48]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
