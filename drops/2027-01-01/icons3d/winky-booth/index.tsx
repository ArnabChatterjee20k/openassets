import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, num, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Winky Booth 3D',
  description: 'A chunky photo booth that winks: the lens is an open eye, the shutter a shut one, and the print slot sticks a photo strip out like a tongue. Click it and the flash goes off.',
  tags: ['photo booth', 'camera', 'mascot', '3d', 'hero', 'wink', 'stickers'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'jelly'], 'Material').default('clay'),
  body: color('Booth').default('#FF8FC0'),
  face: color('Face panel').default('#FFF3F8'),
  trim: color('Roof and feet').default('#8A7BFF'),
  curtain: color('Curtain').default('#9F92FF'),
  lens: color('Lens').default('#3CCFC0'),
  ink: color('Eye and slot').default('#3A1F4A'),
  bulb: color('Lamps').default('#FFE08A'),
  shot1: color('Shot 1').default('#8A7BFF'),
  shot2: color('Shot 2').default('#FF6FAE'),
  shot3: color('Shot 3').default('#4FD1C5'),
  strip: num(0.3, 1, 0.05, 'Strip length').default(0.85),
  mood: select(['calm', 'cheeky'], 'Mood').default('cheeky'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#8A7BFF', trim: '#FF6FAE', curtain: '#FF8FC0', lens: '#FFD84D', shot1: '#FF6FAE', shot2: '#4FD1C5', shot3: '#FFD84D' },
  metal: { material: 'metal', body: '#D9D3E6', face: '#F4F0FA', trim: '#B79CE0', curtain: '#FF8FC0', lens: '#FF6FAE' },
  jelly: { material: 'jelly', body: '#FF7EB6', trim: '#8A7BFF', face: '#FFFFFF' },
  citrus: { body: '#FFB347', trim: '#FF5C8A', curtain: '#FF7FA3', face: '#FFF8E6', lens: '#2BB24C', ink: '#4A2412', shot1: '#2BB24C', shot2: '#FF7A00', shot3: '#FF5C8A' },
  calm: { mood: 'calm', body: '#8FDDD2', trim: '#3A6F8F', curtain: '#F7A8C8', lens: '#FF7EB6', face: '#F4FFFC', ink: '#1F3B4A', strip: 0.5 },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: P['material']; c: string }) {
  if (kind === 'glossy') return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.07} />;
  if (kind === 'metal') return <meshStandardMaterial color={c} roughness={0.34} metalness={0.92} envMapIntensity={1.25} />;
  if (kind === 'jelly') return <meshPhysicalMaterial color={c} roughness={0.1} transparent opacity={0.72} clearcoat={1} clearcoatRoughness={0.05} emissive={c} emissiveIntensity={0.14} />;
  return <meshPhysicalMaterial color={c} roughness={0.66} sheen={0.12} sheenRoughness={0.5} sheenColor="#ffffff" />;
}

const FRONT = 0.62;

/** Pleated curtain: a sheet whose depth follows a sine. Hangs on the booth's right side. */
function pleats(w: number, h: number) {
  const g = new THREE.PlaneGeometry(w, h, 72, 8);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) / w) * Math.PI * 2 * 5) * 0.028);
  g.computeVertexNormals();
  return g;
}

/** Photo strip that leaves the slot flat and curls toward the viewer at its end. */
const STRIP_W = 0.46;
const STRIP_L = 1.02;
function stripGeometry(w: number, from: number, to: number, lift: number) {
  const g = new THREE.PlaneGeometry(w, 1, 1, 24);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const s = from + (0.5 - pos.getY(i)) * (to - from); // distance along the strip
    const [y, z] = curl(s);
    const [y2, z2] = curl(s + 0.01);
    const n = Math.hypot(y2 - y, z2 - z);
    pos.setXYZ(i, pos.getX(i), y + (lift * (z2 - z)) / n, z - (lift * (y2 - y)) / n);
  }
  g.computeVertexNormals();
  return g;
}
function curl(s: number): [number, number] {
  const flat = 0.3;
  if (s < flat) return [-s * 0.96, s * 0.28];
  const R = 0.95;
  const a0 = 0.28;
  const a = a0 + (s - flat) / R;
  return [-flat * 0.96 - R * (Math.sin(a) - Math.sin(a0)), flat * 0.28 + R * (Math.cos(a0) - Math.cos(a))];
}

export default function WinkyBooth(p: P) {
  const eye = useRef<THREE.Group>(null);
  const wink = useRef<THREE.Group>(null);
  const tongue = useRef<THREE.Group>(null);
  const cloth = useRef<THREE.Mesh>(null);
  const flash = useRef<THREE.MeshStandardMaterial>(null);
  const bulbs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const cheeky = p.mood === 'cheeky';

  const curtain = useMemo(() => pleats(0.72, 1.2), []);
  const paper = useMemo(() => stripGeometry(STRIP_W, 0, STRIP_L, 0), []);
  const shots = useMemo(() => [0, 1, 2].map((i) => stripGeometry(STRIP_W - 0.1, 0.07 + i * 0.315, 0.07 + i * 0.315 + 0.27, 0.008)), []);
  const faces = useMemo(
    () =>
      [0, 1, 2].flatMap((i) =>
        [-0.07, 0.07].map((x) => {
          const s = 0.2 + i * 0.315;
          const [y, z] = curl(s);
          const [y2, z2] = curl(s + 0.01);
          const n = Math.hypot(y2 - y, z2 - z);
          // Sit just proud of the paper, tilted with it.
          return { x, y: y + (0.014 * (z2 - z)) / n, z: z - (0.014 * (y2 - y)) / n, rx: -Math.atan2(z2 - z, -(y2 - y)), shut: i === 1 };
        }),
      ),
    [],
  );
  const lid = useMemo(() => {
    // The shut eye: a smiling-up arc as one round tube.
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.2, -0.06, 0), new THREE.Vector3(0, 0.18, 0.02), new THREE.Vector3(0.2, -0.06, 0));
    return new THREE.TubeGeometry(c, 40, 0.042, 16, false);
  }, []);

  useLoop((m) => {
    const k = (cheeky ? 1 : 0.4) + m.hover * 0.5;
    const press = Math.abs(pressBounce(m.pressAge));
    const pop = Math.max(blink(m.t, 0.55, 0.05), press * 1.6);
    if (eye.current) {
      // The lens looks around, then squints at the flash.
      eye.current.position.x = wave(m.t, 1) * 0.034 * k;
      eye.current.position.y = wave(m.t, 2) * 0.025 * k;
      eye.current.scale.y = 1 - blink(m.t, 0.72, 0.035) * 0.84;
    }
    if (wink.current) wink.current.scale.set(1 + pop * 0.12, 1 + wave(m.t, 2) * 0.08 * k + pop * 0.3, 1);
    if (tongue.current) {
      // Feeds a little further out and back, like a tongue.
      tongue.current.scale.y = p.strip * (1 + (0.5 - 0.5 * Math.cos((m.t / 4) * Math.PI * 2)) * 0.14 * k);
      tongue.current.rotation.z = wave(m.t, 2) * 0.05 * k;
    }
    if (cloth.current) {
      cloth.current.scale.x = 1 - m.hover * 0.25 + wave(m.t, 2, 0.25) * 0.012;
      cloth.current.rotation.x = wave(m.t, 1) * 0.02;
    }
    if (flash.current) flash.current.emissiveIntensity = 0.35 + pop * 3.2;
    bulbs.current.forEach((b, i) => {
      if (b) b.emissiveIntensity = 0.35 + (0.5 + 0.5 * wave(m.t, 2, -i / 5)) * 0.9 * k + pop;
    });
  });

  return (
    <IconMotion seed={25} float={0.035} sway={0.08}>
      <group position={[0, -0.02, 0]} scale={1.13}>
        {/* Cabin */}
        <RoundedBox args={[1.72, 1.78, 1.2]} radius={0.24} smoothness={8} position={[0, -0.12, 0]} castShadow>
          <Surface kind={p.material} c={p.body} />
        </RoundedBox>
        {[-0.52, 0.52].map((x) => (
          <RoundedBox key={x} args={[0.38, 0.2, 0.9]} radius={0.09} smoothness={6} position={[x, -1.06, 0.02]}>
            <Surface kind={p.material} c={p.trim} />
          </RoundedBox>
        ))}

        {/* Roof sign with a flash panel and chasing lamps */}
        <RoundedBox args={[1.34, 0.46, 0.86]} radius={0.2} smoothness={8} position={[0, 0.93, 0]}>
          <Surface kind={p.material} c={p.trim} />
        </RoundedBox>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} position={[(i - 2) * 0.235, 0.94, 0.44]}>
            <sphereGeometry args={[0.072, 28, 20]} />
            <meshStandardMaterial ref={(el) => void (bulbs.current[i] = el)} color={p.bulb} emissive={p.bulb} emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
        ))}

        {/* Face */}
        <RoundedBox args={[1.42, 1.0, 0.14]} radius={0.065} smoothness={6} position={[0, 0.08, FRONT - 0.01]}>
          <Surface kind={p.material === 'jelly' || p.material === 'metal' ? 'glossy' : p.material} c={p.face} />
        </RoundedBox>

        {/* Open eye: ring, glass, pupil and catch-light */}
        <group position={[-0.35, 0.2, FRONT + 0.07]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.27, 0.29, 0.14, 56]} />
            <Surface kind={p.material === 'jelly' ? 'glossy' : p.material} c={p.ink} />
          </mesh>
          <group ref={eye} position={[0, 0, 0.07]}>
            <mesh scale={[1, 1, 0.42]}>
              <sphereGeometry args={[0.215, 48, 32]} />
              <meshPhysicalMaterial color={p.lens} roughness={0.08} clearcoat={1} clearcoatRoughness={0.03} />
            </mesh>
            <mesh position={[0, 0, 0.055]} scale={[1, 1, 0.42]}>
              <sphereGeometry args={[0.115, 40, 28]} />
              <meshPhysicalMaterial color={p.ink} roughness={0.1} clearcoat={1} />
            </mesh>
            <mesh position={[-0.055, 0.07, 0.1]}>
              <sphereGeometry args={[0.038, 20, 16]} />
              <meshBasicMaterial color="#FFFDF8" />
            </mesh>
          </group>
        </group>

        {/* Shut eye */}
        <group ref={wink} position={[0.36, 0.2, FRONT + 0.085]}>
          <mesh geometry={lid}>
            <Surface kind={p.material === 'jelly' || p.material === 'metal' ? 'glossy' : p.material} c={p.ink} />
          </mesh>
          {[-0.2, 0.2].map((x) => (
            <mesh key={x} position={[x, -0.06, 0]}>
              <sphereGeometry args={[0.042, 16, 12]} />
              <Surface kind={p.material === 'jelly' || p.material === 'metal' ? 'glossy' : p.material} c={p.ink} />
            </mesh>
          ))}
        </group>

        {/* Blush */}
        {[-0.55, 0.55].map((x) => (
          <mesh key={x} position={[x, -0.12, FRONT + 0.062]} scale={[1, 0.62, 0.12]}>
            <sphereGeometry args={[0.09, 28, 20]} />
            <meshStandardMaterial color={p.body} roughness={0.8} />
          </mesh>
        ))}

        {/* Mouth: the print slot, and the strip it is sticking out */}
        <RoundedBox args={[0.7, 0.13, 0.1]} radius={0.048} smoothness={6} position={[0, -0.2, FRONT + 0.07]}>
          <Surface kind={p.material === 'jelly' || p.material === 'metal' ? 'glossy' : p.material} c={p.ink} />
        </RoundedBox>
        <group ref={tongue} position={[0, -0.2, FRONT + 0.11]} scale={[1, p.strip, 1]}>
          <mesh geometry={paper} castShadow>
            <meshStandardMaterial color="#FFFDFB" roughness={0.45} side={THREE.DoubleSide} />
          </mesh>
          {shots.map((g, i) => (
            <mesh key={i} geometry={g}>
              <meshStandardMaterial color={[p.shot1, p.shot2, p.shot3][i]} roughness={0.35} side={THREE.DoubleSide} />
            </mesh>
          ))}
          {/* A tiny face in each shot; the middle one blinked */}
          {faces.map(({ x, y, z, rx, shut }, i) => (
            <mesh key={i} position={[x, y, z]} rotation={[rx, 0, 0]} scale={shut ? [1.7, 0.45, 1] : [1, 1.25, 1]}>
              <circleGeometry args={[0.024, 20]} />
              <meshBasicMaterial color={p.ink} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>

        {/* Flash tube under the roof */}
        <RoundedBox args={[1.0, 0.1, 0.08]} radius={0.04} smoothness={5} position={[0, 0.68, FRONT + 0.0]}>
          <meshStandardMaterial ref={flash} color="#FFFDF2" emissive="#FFF6D6" emissiveIntensity={0.35} roughness={0.3} />
        </RoundedBox>

        {/* Doorway and curtain on the side that faces the three-quarter camera */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.845, -0.14, -0.02]} rotation={[0, (side * Math.PI) / 2, 0]}>
            <RoundedBox args={[0.8, 1.34, 0.05]} radius={0.024} smoothness={4}>
              <meshStandardMaterial color={p.ink} roughness={0.7} />
            </RoundedBox>
            <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.6, 0.07]}>
              <capsuleGeometry args={[0.035, 0.78, 8, 20]} />
              <Surface kind={p.material === 'jelly' ? 'glossy' : p.material} c={p.trim} />
            </mesh>
            <mesh ref={side === 1 ? cloth : undefined} geometry={curtain} position={[0, -0.02, 0.062]}>
              <meshPhysicalMaterial color={p.curtain} roughness={0.8} sheen={0.3} sheenColor="#ffffff" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>
    </IconMotion>
  );
}
