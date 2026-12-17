import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Sealed Letter',
  description: 'Dovecote’s hero object: a plump envelope with its flap open, a fresh issue peeking out and a glowing wax heart seal. The letter breathes up and down; hover lifts it, click pops it out.',
  tags: ['newsletter', 'envelope', 'letter', 'hero', '3d', 'email'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  envelope: color('Envelope').default('#FFD9BF'),
  letter: color('Letter paper').default('#FFF6EC'),
  seal: color('Wax seal').default('#E5487A'),
  masthead: color('Masthead stripe').default('#FF8E5E'),
  lines: color('Text lines').default('#45293F'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', envelope: '#FF8E5E', masthead: '#E5487A', seal: '#FFD27F' },
  metal: { material: 'metal', envelope: '#E8C9A0', seal: '#B0303F', masthead: '#C9A45C' },
  glass: { material: 'glass', envelope: '#FFD3E2', seal: '#E5487A' },
  airmail: { envelope: '#DCE9F5', seal: '#E5487A', masthead: '#2F5FA8', lines: '#1F2A6B' },
  calm: { mood: 'calm', envelope: '#45293F', letter: '#FFE9D6', masthead: '#FFD27F', seal: '#FF8E5E' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.32} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={0.9} thickness={0.6} ior={1.4} attenuationColor={c} attenuationDistance={1.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.72} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

const W = 2.3; // envelope width
const H = 1.46; // envelope height

export default function SealedLetter(p: P) {
  const lively = p.mood === 'lively';

  // Front pocket: a rectangle with a V cut into the top, extruded and bevelled.
  const pocket = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-W / 2, -H / 2);
    s.lineTo(W / 2, -H / 2);
    s.lineTo(W / 2, H * 0.36);
    s.lineTo(0, -H * 0.06);
    s.lineTo(-W / 2, H * 0.36);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 5, curveSegments: 4 });
  }, []);

  // Open flap: a triangle hinged on the top edge, tipped back.
  const flap = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-W / 2, 0);
    s.lineTo(W / 2, 0);
    s.lineTo(0, 0.82);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.03, bevelSegments: 4 });
  }, []);

  const heart = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.1);
    s.bezierCurveTo(-0.02, -0.08, -0.14, -0.02, -0.12, 0.05);
    s.bezierCurveTo(-0.1, 0.11, -0.03, 0.11, 0, 0.06);
    s.bezierCurveTo(0.03, 0.11, 0.1, 0.11, 0.12, 0.05);
    s.bezierCurveTo(0.14, -0.02, 0.02, -0.08, 0, -0.1);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 });
    g.center();
    return g;
  }, []);

  const letter = useRef<THREE.Group>(null);
  const flapRef = useRef<THREE.Group>(null);
  const sealGlow = useRef<THREE.MeshStandardMaterial>(null);
  const sealRef = useRef<THREE.Group>(null);

  // Idle: the letter breathes in its pocket and the wax seal glows like an ember.
  // Hover: the flap opens wider and the letter rises; click: the letter pops out and the seal pulses.
  useLoop((m) => {
    const pop = Math.max(0, -pressBounce(m.pressAge)) + Math.abs(pressBounce(m.pressAge)) * 0.6;
    if (letter.current) {
      // 0 at t = 0 so the rest pose is the low, tidy position.
      const breathe = (0.5 - wave(m.t, lively ? 2 : 1, 0.25) * 0.5) * (lively ? 0.18 : 0.08);
      letter.current.position.y = 0.42 + breathe + m.hover * 0.22 + pop * 0.35;
      letter.current.rotation.z = wave(m.t, 1) * 0.04;
    }
    if (flapRef.current) flapRef.current.rotation.x = -0.42 - m.hover * 0.3 - (0.5 - wave(m.t, 1, 0.25) * 0.5) * 0.12;
    if (sealGlow.current) sealGlow.current.emissiveIntensity = 0.35 + (wave(m.t, lively ? 2 : 1) * 0.5 + 0.5) * 0.5 + blink(m.t, 0.7, 0.05) * 0.8 + m.hover * 0.5 + pop * 1.5;
    if (sealRef.current) sealRef.current.scale.setScalar(1 + pop * 0.2 + blink(m.t, 0.7, 0.05) * 0.06);
  });

  return (
    <IconMotion seed={41}>
      <group rotation={[0.12, -0.28, 0.04]} position={[0, -0.12, 0]} scale={0.92}>
        {/* back panel */}
        <RoundedBox args={[W, H, 0.08]} radius={0.04} smoothness={4} position={[0, 0, -0.1]}>
          <Surface kind={p.material} c={p.envelope} />
        </RoundedBox>
        {/* open flap hinged at the top edge */}
        <group ref={flapRef} position={[0, H / 2 - 0.02, -0.16]} rotation={[-0.42, 0, 0]}>
          <mesh geometry={flap} position={[0, 0, -0.03]}>
            <Surface kind={p.material} c={new THREE.Color(p.envelope).multiplyScalar(0.92).getStyle()} />
          </mesh>
        </group>

        {/* the issue, peeking out */}
        <group ref={letter} position={[0, 0.42, -0.02]}>
          <RoundedBox args={[W * 0.86, H * 0.92, 0.03]} radius={0.015} smoothness={3}>
            <meshPhysicalMaterial color={p.letter} roughness={0.6} sheen={0.3} />
          </RoundedBox>
          {/* masthead stripe + text lines */}
          <mesh position={[-0.28, H * 0.33, 0.017]}>
            <planeGeometry args={[W * 0.48, 0.1]} />
            <meshStandardMaterial color={p.masthead} roughness={0.5} />
          </mesh>
          {[0.17, 0.07, -0.03].map((y, i) => (
            <mesh key={i} position={[-0.12 - i * 0.06, H * 0.08 + y, 0.017]}>
              <planeGeometry args={[W * (0.62 - i * 0.1), 0.035]} />
              <meshStandardMaterial color={p.lines} roughness={0.7} />
            </mesh>
          ))}
          {/* tiny postage stamp in the corner */}
          <RoundedBox args={[0.24, 0.3, 0.02]} radius={0.01} smoothness={2} position={[W * 0.33, H * 0.3, 0.02]}>
            <meshStandardMaterial color={p.seal} roughness={0.5} />
          </RoundedBox>
        </group>

        {/* front pocket */}
        <mesh geometry={pocket} position={[0, 0, 0.04]}>
          <Surface kind={p.material} c={p.envelope} />
        </mesh>
        {/* lower fold creases */}
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * W * 0.27, -H * 0.31, 0.15]} rotation={[0, 0, sx * 0.62]}>
            <boxGeometry args={[0.9, 0.018, 0.01]} />
            <meshStandardMaterial color={new THREE.Color(p.envelope).multiplyScalar(0.8).getStyle()} roughness={0.8} />
          </mesh>
        ))}

        {/* wax seal on the V point */}
        <group ref={sealRef} position={[0, -H * 0.06, 0.17]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.27, 0.08, 40]} />
            <meshStandardMaterial ref={sealGlow} color={p.seal} emissive={p.seal} emissiveIntensity={0.5} roughness={0.35} />
          </mesh>
          <mesh rotation={[0, 0, 0]} position={[0, 0, 0.04]}>
            <torusGeometry args={[0.2, 0.025, 12, 40]} />
            <meshPhysicalMaterial color={p.seal} roughness={0.3} clearcoat={1} />
          </mesh>
          <mesh geometry={heart} position={[0, 0.005, 0.06]} scale={1.15}>
            <meshPhysicalMaterial color={new THREE.Color(p.seal).multiplyScalar(0.7).getStyle()} roughness={0.3} clearcoat={1} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
