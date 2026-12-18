import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Voice Laptop',
  description:
    'Sotto’s landing-page hero: a soft mini laptop listening to you, with a live waveform on screen and a floating cursor that clicks by itself. Bars breathe, the cursor taps, the LED blinks; hover leans in, click fires a click ring.',
  tags: ['laptop', 'mac', 'voice', 'cursor', 'agent', 'hero', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  body: color('Laptop body').default('#D6CCEC'),
  screen: color('Screen').default('#231942'),
  wave: color('Waveform').default('#8E7BFF'),
  cursor: color('Cursor').default('#F49CBB'),
  led: color('Status light').default('#2EC4B6'),
  mood: select(['calm', 'busy'], 'Mood').default('busy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#F4F1FB', cursor: '#5E4AE3', wave: '#F49CBB' },
  metal: { material: 'metal', body: '#C9CDD6', screen: '#141320', wave: '#B7A8FF', cursor: '#F2C9D8' },
  glass: { material: 'glass', body: '#E6DEFA', cursor: '#5E4AE3' },
  sorbet: { body: '#FFD3C2', screen: '#3D0E2A', wave: '#FFB627', cursor: '#FF4F6D', led: '#7B2CBF' },
  calm: { mood: 'calm', body: '#DCE3CC', screen: '#1E2A1A', wave: '#C9E27A', cursor: '#E85D3F', led: '#C9A227' },
};

type P = z.infer<typeof schema>;

function Shell({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.06} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} envMapIntensity={1.1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.9} thickness={0.6} ior={1.4} iridescence={0.3} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

const BAR_H = [0.22, 0.42, 0.66, 0.5, 0.78, 0.46, 0.3, 0.56, 0.24];

export default function VoiceLaptop(p: P) {
  const busy = p.mood === 'busy';
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  const cursor = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const lid = useRef<THREE.Group>(null);

  // Classic pointer arrow, extruded with a soft bevel.
  const arrow = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0, -0.62);
    s.lineTo(0.15, -0.48);
    s.lineTo(0.26, -0.72);
    s.lineTo(0.36, -0.67);
    s.lineTo(0.25, -0.44);
    s.lineTo(0.45, -0.44);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 5 });
    g.translate(0, 0, -0.045);
    return g;
  }, []);

  useLoop((m) => {
    const energy = (busy ? 1 : 0.45) + m.hover * 0.7;
    bars.current.forEach((b, i) => {
      if (!b) return;
      const k = 0.55 + 0.45 * Math.abs(wave(m.t, busy ? 4 : 2, i * 0.13));
      b.scale.y = Math.max(0.15, BAR_H[i] * (0.4 + k * energy));
    });
    // The cursor drifts toward its button, then taps twice per loop.
    const tapU = cycle(m.t, busy ? 2 : 1);
    const tap = Math.max(0, Math.sin(Math.min(1, tapU / 0.12) * Math.PI)) * (tapU < 0.12 ? 1 : 0);
    const press = pressBounce(m.pressAge);
    if (cursor.current) {
      cursor.current.position.x = 0.55 + wave(m.t, 1, 0.1) * 0.05 - m.hover * 0.04;
      cursor.current.position.y = 1.1 + wave(m.t, 1, 0.35) * 0.04;
      cursor.current.position.z = 0.55 - tap * 0.16 - Math.abs(press) * 0.25 - m.hover * 0.08;
      cursor.current.rotation.z = 0.32 + wave(m.t, 1) * 0.05;
    }
    if (ring.current) {
      const r = Math.max(tapU < 0.5 ? tapU / 0.5 : 0, Number.isFinite(m.pressAge) && m.pressAge < 0.6 ? m.pressAge / 0.6 : 0);
      ring.current.scale.setScalar(0.2 + r * 1.3);
      (ring.current.material as THREE.MeshStandardMaterial).opacity = r > 0 && r < 1 ? (1 - r) * 0.9 : 0;
    }
    if (led.current) led.current.emissiveIntensity = 0.6 + blink(m.t, 0.3, 0.05) * 2.5 + blink(m.t, 0.8, 0.05) * 2.5 * (busy ? 1 : 0);
    if (lid.current) lid.current.rotation.x = -0.18 - m.hover * 0.08 + Math.abs(press) * 0.05;
  });

  return (
    <IconMotion seed={41} sway={0.06}>
      <group rotation={[0.32, -0.42, 0]} position={[0, -0.18, 0]} scale={0.92}>
        {/* Base deck */}
        <group position={[0, -0.72, 0.2]}>
          <RoundedBox args={[2.5, 0.12, 1.6]} radius={0.055} smoothness={5}>
            <Shell kind={p.material} c={p.body} />
          </RoundedBox>
          {/* keyboard well and trackpad */}
          <RoundedBox args={[2.1, 0.02, 0.72]} radius={0.01} smoothness={2} position={[0, 0.06, -0.3]}>
            <meshStandardMaterial color={new THREE.Color(p.body).multiplyScalar(0.82)} roughness={0.8} />
          </RoundedBox>
          {Array.from({ length: 3 }).flatMap((_, r) =>
            Array.from({ length: 11 }, (_, c) => (
              <RoundedBox key={`${r}-${c}`} args={[0.15, 0.035, 0.17]} radius={0.012} smoothness={2} position={[-0.95 + c * 0.19, 0.08, -0.52 + r * 0.22]}>
                <Shell kind={p.material === 'glass' ? 'clay' : p.material} c={p.body} />
              </RoundedBox>
            )),
          )}
          <RoundedBox args={[0.8, 0.02, 0.42]} radius={0.01} smoothness={2} position={[0, 0.065, 0.42]}>
            <meshStandardMaterial color={new THREE.Color(p.body).multiplyScalar(0.9)} roughness={0.5} />
          </RoundedBox>
          {/* status LED */}
          <mesh position={[1.05, 0.065, 0.62]}>
            <sphereGeometry args={[0.04, 20, 20]} />
            <meshStandardMaterial ref={led} color={p.led} emissive={p.led} emissiveIntensity={0.8} />
          </mesh>
        </group>

        {/* Lid hinged at the back edge of the deck */}
        <group ref={lid} position={[0, -0.66, -0.58]} rotation={[-0.18, 0, 0]}>
          <RoundedBox args={[2.5, 1.62, 0.08]} radius={0.04} smoothness={5} position={[0, 0.81, 0]}>
            <Shell kind={p.material} c={p.body} />
          </RoundedBox>
          <RoundedBox args={[2.3, 1.42, 0.02]} radius={0.03} smoothness={3} position={[0, 0.83, 0.042]}>
            <meshPhysicalMaterial color={p.screen} roughness={0.25} clearcoat={1} clearcoatRoughness={0.05} />
          </RoundedBox>
          {/* voice pill + waveform on the screen */}
          <RoundedBox args={[1.34, 0.48, 0.012]} radius={0.06} smoothness={3} position={[-0.3, 0.62, 0.055]}>
            <meshStandardMaterial color={p.wave} emissive={p.wave} emissiveIntensity={0.18} transparent opacity={0.28} />
          </RoundedBox>
          {BAR_H.map((h, i) => (
            <mesh key={i} ref={(el) => void (bars.current[i] = el)} position={[-0.84 + i * 0.135, 0.62, 0.065]} scale={[1, h, 1]}>
              <boxGeometry args={[0.065, 0.5, 0.02]} />
              <meshStandardMaterial color={p.wave} emissive={p.wave} emissiveIntensity={1.4} toneMapped={false} />
            </mesh>
          ))}
          {/* a "Run" button the cursor aims for */}
          <RoundedBox args={[0.42, 0.2, 0.012]} radius={0.05} smoothness={3} position={[0.68, 1.18, 0.055]}>
            <meshStandardMaterial color={p.cursor} emissive={p.cursor} emissiveIntensity={0.55} />
          </RoundedBox>
          {/* top-bar dots */}
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[-0.98 + i * 0.1, 1.42, 0.055]}>
              <circleGeometry args={[0.03, 16]} />
              <meshStandardMaterial color={p.body} emissive={p.body} emissiveIntensity={0.3} />
            </mesh>
          ))}
          {/* click ring */}
          <mesh ref={ring} position={[0.56, 1.11, 0.07]}>
            <torusGeometry args={[0.18, 0.014, 12, 48]} />
            <meshStandardMaterial color={p.cursor} emissive={p.cursor} emissiveIntensity={1.5} transparent opacity={0} toneMapped={false} />
          </mesh>
          {/* floating cursor */}
          {/* tip at the group origin, resting on the button's lower-left corner */}
          <group ref={cursor} position={[0.55, 1.1, 0.55]} rotation={[0, 0, 0.32]} scale={0.85}>
            <mesh geometry={arrow}>
              <meshPhysicalMaterial color={p.cursor} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
