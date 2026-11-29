import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Read-Aloud Pod',
  description:
    "Fathom's hero object: a glossy Y2K speaker pod with a PDF page standing in its top slot and a glowing waveform window. The waveform dances while it reads; hover and the page sinks in, click and it bounces.",
  tags: ['fathom', 'speaker', 'pdf', 'audio', 'hero', '3d'],
};

export const schema = z.object({
  material: select(['glossy', 'clay', 'metal', 'glass']).default('glossy'),
  body: color('Body').default('#1B7FA6'),
  glow: color('Waveform glow').default('#2EF2C4'),
  page: color('Page').default('#EEF8F5'),
  led: color('Status light').default('#FF7A59'),
  window: color('Window').default('#032230'),
  mood: select(['calm', 'lively'], 'Mood').default('lively'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glass: { material: 'glass', body: '#2EF2C4', window: '#021B26' },
  coral: { material: 'clay', body: '#FF7A59', glow: '#FFF1C9', led: '#2EF2C4', window: '#3A1208' },
  chrome: { material: 'metal', body: '#D5DCE3', glow: '#2EF2C4', window: '#0A1418' },
  lilac: { body: '#B9A8F2', glow: '#FF7EB6', led: '#2EC4B6', window: '#231942' },
  calm: { mood: 'calm', body: '#06303F', glow: '#2EF2C4' },
};

type P = z.infer<typeof schema>;

function Shell({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'clay':
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
    case 'metal':
      return <meshStandardMaterial color={c} metalness={1} roughness={0.36} envMapIntensity={1.4} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.85} thickness={1.4} ior={1.4} iridescence={0.3} attenuationColor={c} attenuationDistance={1.5} clearcoat={1} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.06} sheen={0.3} sheenColor="#ffffff" />;
  }
}

// Waveform bars: symmetric heights (the kit's page-to-wave motif), each with its own integer tempo.
const BARS = [0.32, 0.55, 0.8, 0.62, 1, 0.7, 0.88, 0.5, 0.3];
const RATES = [2, 3, 4, 2, 3, 4, 2, 3, 4];
const LINES = [0.26, 0.14, 0.02, -0.1];

export default function ReadAloudPod(p: P) {
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  const page = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const cones = useRef<(THREE.Mesh | null)[]>([]);
  const reading = useRef<THREE.Mesh>(null);
  const lively = p.mood === 'lively';

  useLoop((m) => {
    const energy = (lively ? 1 : 0.45) + m.hover * 0.7;
    const kick = Math.abs(pressBounce(m.pressAge));
    bars.current.forEach((b, i) => {
      if (!b) return;
      const w = 0.5 + 0.5 * wave(m.t, RATES[i] * (lively ? 2 : 1), i * 0.17);
      b.scale.y = Math.max(0.12, BARS[i] * (0.55 + w * 0.6 * energy) + kick * 0.5);
    });
    if (page.current) {
      // The page bobs as it's "read", sinks into the slot on hover, pops up on click.
      page.current.position.y = 0.98 + wave(m.t, 2) * 0.03 - m.hover * 0.22 + pressBounce(m.pressAge) * -0.25;
      page.current.rotation.z = -0.06 + wave(m.t, 1, 0.3) * 0.025;
    }
    if (reading.current) {
      // One line per beat: 4 lines per loop, so the loop is seamless.
      const k = Math.floor(cycle(m.t, 1) * 4);
      reading.current.position.y = LINES[k];
      reading.current.scale.x = k === 3 ? 0.7 : 1;
      reading.current.position.x = k === 3 ? -0.18 : -0.06;
    }
    if (led.current) led.current.emissiveIntensity = 0.6 + blink(m.t, 0.25, 0.05) * 2 + blink(m.t, 0.75, 0.05) * 2 + kick * 3;
    cones.current.forEach((c, i) => {
      if (!c) return;
      const s = 1 + (0.5 + 0.5 * wave(m.t, 8, i * 0.5)) * 0.06 * energy;
      c.scale.set(s, s, 1);
    });
  });

  return (
    <IconMotion seed={29}>
      <group position={[0, -0.32, 0]} rotation={[0.08, -0.32, 0]}>
        {/* body */}
        <RoundedBox args={[2.3, 1.35, 1.0]} radius={0.42} smoothness={8}>
          <Shell kind={p.material} c={p.body} />
        </RoundedBox>
        {/* waveform window, inset on the front */}
        <RoundedBox args={[1.5, 0.62, 0.1]} radius={0.05} smoothness={4} position={[0, 0.18, 0.48]}>
          <meshPhysicalMaterial color={p.window} roughness={0.15} clearcoat={1} clearcoatRoughness={0.05} />
        </RoundedBox>
        {BARS.map((_, i) => (
          <mesh key={i} ref={(el) => void (bars.current[i] = el)} position={[(i - 4) * 0.15, 0.18, 0.54]}>
            <boxGeometry args={[0.075, 0.48, 0.02]} />
            <meshStandardMaterial color={p.glow} emissive={p.glow} emissiveIntensity={0.85} roughness={0.4} toneMapped={false} />
          </mesh>
        ))}
        {/* speaker grille: two small cones under the window */}
        {[-0.5, 0.5].map((x, i) => (
          <group key={x} position={[x, -0.34, 0.5]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.04, 40]} />
              <meshPhysicalMaterial color={p.window} roughness={0.5} />
            </mesh>
            <mesh ref={(el) => void (cones.current[i] = el)} position={[0, 0, 0.02]}>
              <torusGeometry args={[0.15, 0.035, 16, 40]} />
              <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.body} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <sphereGeometry args={[0.06, 24, 24]} />
              <meshPhysicalMaterial color={p.page} roughness={0.25} clearcoat={1} />
            </mesh>
          </group>
        ))}
        {/* play button between the cones */}
        <mesh position={[0, -0.34, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.06, 32]} />
          <meshPhysicalMaterial color={p.page} roughness={0.25} clearcoat={1} />
        </mesh>
        <mesh position={[0.01, -0.34, 0.54]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.05, 0.08, 3]} />
          <meshStandardMaterial color={p.led} emissive={p.led} emissiveIntensity={0.4} />
        </mesh>
        {/* top slot */}
        <RoundedBox args={[1.3, 0.08, 0.2]} radius={0.035} smoothness={4} position={[-0.15, 0.66, 0]}>
          <meshPhysicalMaterial color={p.window} roughness={0.4} />
        </RoundedBox>
        {/* the PDF page standing in the slot */}
        <group ref={page} position={[-0.15, 0.98, 0]} rotation={[0, 0, -0.06]}>
          <RoundedBox args={[1.1, 0.95, 0.03]} radius={0.012} smoothness={2}>
            <meshPhysicalMaterial color={p.page} roughness={0.55} sheen={0.3} sheenColor="#ffffff" />
          </RoundedBox>
          {/* text lines */}
          {LINES.map((y, i) => (
            <mesh key={y} position={[-0.06 - (i === 3 ? 0.12 : 0), y, 0.018]}>
              <planeGeometry args={[i === 3 ? 0.58 : 0.82, 0.045]} />
              <meshStandardMaterial color="#5B7A84" />
            </mesh>
          ))}
          {/* the line being read glows, stepping down the page */}
          <mesh ref={reading} position={[-0.06, LINES[0], 0.02]}>
            <planeGeometry args={[0.86, 0.075]} />
            <meshStandardMaterial color={p.glow} emissive={p.glow} emissiveIntensity={0.7} transparent opacity={0.85} toneMapped={false} />
          </mesh>
          {/* coral PDF tag */}
          <mesh position={[-0.34, 0.39, 0.018]}>
            <planeGeometry args={[0.28, 0.1]} />
            <meshStandardMaterial color={p.led} />
          </mesh>
        </group>
        {/* status LED */}
        <mesh position={[0.82, 0.66, 0.12]}>
          <sphereGeometry args={[0.06, 24, 24]} />
          <meshStandardMaterial ref={led} color={p.led} emissive={p.led} emissiveIntensity={0.8} toneMapped={false} />
        </mesh>
        {/* feet */}
        {[-0.78, 0.78].map((x) => (
          <RoundedBox key={x} args={[0.4, 0.1, 0.6]} radius={0.04} smoothness={4} position={[x, -0.7, 0]}>
            <meshPhysicalMaterial color={p.window} roughness={0.6} />
          </RoundedBox>
        ))}
      </group>
    </IconMotion>
  );
}
