import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, clamp, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Play Bubble',
  description:
    "Reelway's hero object: a chunky chat bubble with a raised play button and a striped clapper stick hinged on top. The play button pulses, the REC light blinks and the clapper peeks open; hover lifts the clapper, a click snaps it shut.",
  tags: ['chat', 'video', 'clapperboard', 'play', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  bubbleColor: color('Bubble').default('#FFE9A8'),
  playColor: color('Play button').default('#FF7A00'),
  stickColor: color('Clapper stick').default('#1C2B1A'),
  stripeColor: color('Clapper stripes').default('#FFF8E1'),
  recColor: color('REC light').default('#FF3D7F'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', bubbleColor: '#FF7A00', playColor: '#FFF8E1', stripeColor: '#FF7A00' },
  metal: { material: 'metal', bubbleColor: '#D9DCE2', playColor: '#FF7A00', stickColor: '#2A2D33', stripeColor: '#E9C46A' },
  glass: { material: 'glass', bubbleColor: '#FFF3C4', playColor: '#FF7A00' },
  lime: { bubbleColor: '#B9EBA0', playColor: '#2BB24C', stickColor: '#1C2B1A', stripeColor: '#FFE9A8', recColor: '#FF7A00' },
  calm: { mood: 'calm', bubbleColor: '#FFF8E1' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={1} thickness={1.4} ior={1.4} iridescence={0.3} attenuationColor={c} attenuationDistance={1.6} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

/** Rounded speech bubble with a tail at the lower left, in the XY plane. */
function bubbleShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
  s.moveTo(x0 + r, y0);
  s.lineTo(x0 + w * 0.42, y0);
  s.quadraticCurveTo(x0 + w * 0.24, y0 - h * 0.08, x0 + w * 0.12, y0 - h * 0.3); // tail tip
  s.quadraticCurveTo(x0 + w * 0.2, y0 - h * 0.12, x0 + w * 0.18, y0);
  s.lineTo(x1 - r, y0);
  s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r);
  s.quadraticCurveTo(x1, y1, x1 - r, y1);
  s.lineTo(x0 + r, y1);
  s.quadraticCurveTo(x0, y1, x0, y1 - r);
  s.lineTo(x0, y0 + r);
  s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}

const W = 2.1;
const H = 1.42;
const D = 0.42;

export default function PlayBubble(p: P) {
  const lively = p.mood === 'lively';

  const body = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(bubbleShape(W, H, 0.42), { depth: D, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 8, curveSegments: 24 });
    g.translate(0, 0, -D / 2);
    return g;
  }, []);

  const tri = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.16, -0.24);
    s.lineTo(-0.16, 0.24);
    s.lineTo(0.26, 0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.04, bevelSegments: 5 });
    g.translate(0, 0, -0.03);
    return g;
  }, []);

  // A slanted stripe that fits exactly inside the stick's height.
  const stripe = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.14, -0.12);
    s.lineTo(0.02, -0.12);
    s.lineTo(0.14, 0.12);
    s.lineTo(-0.02, 0.12);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false });
  }, []);

  const hinge = useRef<THREE.Group>(null);
  const disc = useRef<THREE.Group>(null);
  const discMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const rec = useRef<THREE.MeshStandardMaterial>(null);
  const dots = useRef<(THREE.Mesh | null)[]>([]);

  // Idle: the play button breathes, the REC light blinks, the clapper peeks open.
  // Hover lifts the clapper and brightens the button; a click snaps it shut.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (hinge.current) {
      const peek = blink(m.t, 0.3, lively ? 0.12 : 0.08) * (lively ? 0.26 : 0.16) + (lively ? blink(m.t, 0.8, 0.07) * 0.18 : 0);
      const open = 0.08 + peek + m.hover * 0.3;
      const snap = clamp(Math.abs(press) * 3);
      hinge.current.rotation.z = open * (1 - snap);
    }
    if (disc.current) {
      const s = 1 + (wave(m.t, lively ? 2 : 1) * 0.5 + 0.5) * 0.05 + Math.max(0, press) * 0.25;
      disc.current.scale.set(s, s, 1);
    }
    if (discMat.current) discMat.current.emissiveIntensity = 0.12 + (wave(m.t, lively ? 2 : 1) * 0.5 + 0.5) * 0.25 + m.hover * 0.35 + Math.abs(press) * 0.8;
    if (rec.current) rec.current.emissiveIntensity = wave(m.t, lively ? 4 : 2) > 0 ? 2.2 : 0.25;
    dots.current.forEach((d, i) => {
      if (d) d.position.y = -0.46 + Math.max(0, wave(m.t, 2, -i * 0.12)) * 0.06;
    });
  });

  const stripeX = [-0.72, -0.3, 0.12, 0.54];

  return (
    <IconMotion seed={41}>
      <group position={[0, -0.12, 0]} rotation={[0.08, -0.32, 0]}>
        {/* bubble body */}
        <mesh geometry={body} castShadow>
          <Surface kind={p.material} c={p.bubbleColor} />
        </mesh>

        {/* play button: a raised disc with a cream triangle */}
        <group ref={disc} position={[-0.18, 0.04, D / 2 + 0.12]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.44, 0.46, 0.12, 64]} />
            <meshPhysicalMaterial ref={discMat} color={p.playColor} emissive={p.playColor} emissiveIntensity={0.2} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
          </mesh>
          <mesh geometry={tri} position={[-0.02, 0, 0.08]}>
            <meshPhysicalMaterial color={p.stripeColor} roughness={0.35} clearcoat={0.6} />
          </mesh>
        </group>

        {/* typing dots: the reply is still coming */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => void (dots.current[i] = el)} position={[0.48 + i * 0.17, -0.46, D / 2 + 0.1]}>
            <sphereGeometry args={[0.055, 24, 24]} />
            <meshPhysicalMaterial color={p.stickColor} roughness={0.4} clearcoat={0.5} />
          </mesh>
        ))}

        {/* REC light, top right of the bubble face */}
        <mesh position={[0.74, 0.38, D / 2 + 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.05, 32]} />
          <meshStandardMaterial ref={rec} color={p.recColor} emissive={p.recColor} emissiveIntensity={1.5} roughness={0.25} />
        </mesh>

        {/* clapper stick, hinged at the bubble's top-left corner */}
        <group ref={hinge} position={[-W / 2 - 0.02, H / 2 + 0.24, 0]}>
          <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, D + 0.2, 24]} />
            <meshStandardMaterial color="#B8BCC4" metalness={1} roughness={0.28} />
          </mesh>
          <group position={[W / 2 + 0.06, 0, 0]}>
            <RoundedBox args={[W + 0.12, 0.26, D + 0.12]} radius={0.07} smoothness={5} castShadow>
              <Surface kind={p.material === 'glass' ? 'glossy' : p.material} c={p.stickColor} />
            </RoundedBox>
            {stripeX.map((x) => (
              <mesh key={x} geometry={stripe} position={[x, 0, D / 2 + 0.058]}>
                <meshPhysicalMaterial color={p.stripeColor} roughness={0.4} clearcoat={0.5} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
