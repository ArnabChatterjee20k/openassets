import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Pocket Desktop',
  description:
    "Farside's hero: a little CRT desktop streams to an iPad over a glowing link cable. The cursor wanders and clicks, a scanline rolls and the power light breathes; hover brightens both screens and a click pops a window open.",
  tags: ['remote desktop', 'tablet', 'ipad', 'computer', '3d', 'hero'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  body: color('Device body').default('#F5C6AA'),
  screen: color('Screen').default('#3F1019'),
  link: color('Link cable').default('#E3173E'),
  cursor: color('Cursor').default('#F7B32B'),
  window: color('Window').default('#FFE8E0'),
  mood: select(['calm', 'busy'], 'Mood').default('busy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#FFE8E0' },
  'space-gray': { material: 'metal', body: '#9A9AA2', screen: '#140A0D' },
  glass: { material: 'glass', body: '#FFE8E0', link: '#F7B32B' },
  blueprint: { body: '#EAF2FF', screen: '#0F3B8C', link: '#7FB2FF', cursor: '#FFDD00', window: '#FFFFFF' },
  calm: { mood: 'calm', material: 'glossy' },
};

type P = z.infer<typeof schema>;

function Shell({ kind, c }: { kind: P['material']; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.08} transmission={0.9} thickness={0.6} ior={1.4} attenuationColor={c} attenuationDistance={1.5} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.68} sheen={0.4} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

/** Glowing screen surface: unlit-looking but still tone-mapped. */
const Glow = ({ c, k = 0.6, refm }: { c: string; k?: number; refm?: React.Ref<THREE.MeshStandardMaterial> }) => (
  <meshStandardMaterial ref={refm} color={c} emissive={c} emissiveIntensity={k} roughness={0.4} toneMapped />
);

// iPad geometry (local units)
const TW = 1.36; // tablet width
const TH = 1.78; // tablet height
const SW = 1.2; // screen width
const SH = 1.6;

export default function PocketDesktop(p: P) {
  const busy = p.mood === 'busy';

  // Pointer arrow shape, extruded.
  const arrow = useMemo(() => {
    const s = new THREE.Shape();
    const pts: [number, number][] = [[0, 0], [0, -0.22], [0.055, -0.17], [0.095, -0.25], [0.125, -0.235], [0.088, -0.16], [0.16, -0.155]];
    s.moveTo(...pts[0]);
    pts.slice(1).forEach((q) => s.lineTo(...q));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
    return g;
  }, []);

  // The link cable: from the back of the CRT, sagging down and up into the iPad's side.
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3([new THREE.Vector3(-0.72, -0.4, -0.2), new THREE.Vector3(-0.62, -0.92, 0.05), new THREE.Vector3(-0.05, -1.02, 0.35), new THREE.Vector3(0.3, -0.68, 0.32)]),
    [],
  );
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 48, 0.035, 12, false), [curve]);

  const pointer = useRef<THREE.Group>(null);
  const win = useRef<THREE.Group>(null);
  const scan = useRef<THREE.Mesh>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const tabScreen = useRef<THREE.MeshStandardMaterial>(null);
  const crtScreen = useRef<THREE.MeshStandardMaterial>(null);
  const cableMat = useRef<THREE.MeshStandardMaterial>(null);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const cursorBlock = useRef<THREE.MeshStandardMaterial>(null);

  useLoop((m) => {
    const press = Math.abs(pressBounce(m.pressAge));
    // Cursor wanders a loop over the screen and returns to rest at t = 0.
    if (pointer.current) {
      const a = busy ? 2 : 1;
      pointer.current.position.x = 0.18 + wave(m.t, 1) * 0.22 + wave(m.t, a, 0.1) * 0.06;
      pointer.current.position.y = -0.12 + wave(m.t, 1, 0.25) * 0.18 - 0.18 * 0 + (wave(m.t, a, 0.25) - 1) * 0.04;
      const click = blink(m.t, 0.5, 0.04);
      pointer.current.scale.setScalar(1 - click * 0.18);
    }
    // A window pops on the click mid-loop and on a real click.
    if (win.current) {
      const pop = Math.max(blink(m.t, 0.52, 0.05) * (busy ? 0.08 : 0.04), press * 0.25);
      win.current.scale.setScalar(1 + pop);
    }
    if (scan.current) {
      const u = cycle(m.t, busy ? 2 : 1);
      scan.current.position.y = SH / 2 - u * SH;
      (scan.current.material as THREE.MeshBasicMaterial).opacity = 0.12 * Math.sin(Math.PI * u);
    }
    if (led.current) led.current.emissiveIntensity = 0.8 + (wave(m.t, 2) * 0.5 + 0.5) * 1.6;
    if (tabScreen.current) tabScreen.current.emissiveIntensity = 0.35 + m.hover * 0.35 + press * 0.6;
    if (crtScreen.current) crtScreen.current.emissiveIntensity = 0.7 + m.hover * 0.4 + wave(m.t, 4) * 0.04;
    if (cableMat.current) cableMat.current.emissiveIntensity = 0.5 + m.hover * 0.5 + press * 1.5;
    if (cursorBlock.current) cursorBlock.current.emissiveIntensity = blink(m.t, 0.25, 0.12) > 0.5 || blink(m.t, 0.75, 0.12) > 0.5 ? 0.15 : 1.6;
    pulses.current.forEach((s, i) => {
      if (!s) return;
      const u = cycle(m.t, busy ? 2 : 1, i / 3);
      s.position.copy(curve.getPointAt(u));
      s.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * u)) * (1 + m.hover * 0.4));
    });
  });

  return (
    <IconMotion seed={41}>
      <group position={[0, 0.1, 0]} scale={1.05}>
        {/* ── CRT desktop, back left ── */}
        <group position={[-0.9, 0.12, -0.55]} rotation={[0, 0.5, 0]}>
          <RoundedBox args={[1.05, 0.9, 0.85]} radius={0.12} smoothness={5}>
            <Shell kind={p.material} c={p.body} />
          </RoundedBox>
          {/* screen bezel inset + glowing glass */}
          <RoundedBox args={[0.82, 0.62, 0.05]} radius={0.05} smoothness={4} position={[0, 0.06, 0.42]}>
            <meshStandardMaterial color="#1A0508" roughness={0.6} />
          </RoundedBox>
          <mesh position={[0, 0.06, 0.448]}>
            <planeGeometry args={[0.72, 0.52]} />
            <Glow c={p.screen} k={0.7} refm={crtScreen} />
          </mesh>
          {/* mirrored window on the CRT */}
          <mesh position={[-0.06, 0.1, 0.452]}>
            <planeGeometry args={[0.38, 0.26]} />
            <Glow c={p.window} k={0.5} />
          </mesh>
          <mesh position={[-0.06, 0.205, 0.454]}>
            <planeGeometry args={[0.38, 0.05]} />
            <Glow c={p.link} k={0.7} />
          </mesh>
          {/* power LED + vent */}
          <mesh position={[0.36, -0.33, 0.43]}>
            <sphereGeometry args={[0.03, 16, 16]} />
            <meshStandardMaterial ref={led} color={p.cursor} emissive={p.cursor} emissiveIntensity={1.5} />
          </mesh>
          {[-0.3, -0.2, -0.1].map((x) => (
            <mesh key={x} position={[x, -0.33, 0.43]}>
              <boxGeometry args={[0.06, 0.015, 0.01]} />
              <meshStandardMaterial color="#5A1420" />
            </mesh>
          ))}
          {/* foot */}
          <RoundedBox args={[0.7, 0.12, 0.6]} radius={0.05} smoothness={4} position={[0, -0.5, 0]}>
            <Shell kind={p.material} c={p.body} />
          </RoundedBox>
        </group>

        {/* ── Link cable with pulses travelling to the iPad ── */}
        <mesh geometry={tube}>
          <meshStandardMaterial ref={cableMat} color={p.link} emissive={p.link} emissiveIntensity={0.6} roughness={0.35} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => void (pulses.current[i] = el)}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial color="#FFE8E0" emissive={p.link} emissiveIntensity={2.2} />
          </mesh>
        ))}

        {/* ── iPad, front right, leaning back on a stand ── */}
        <group position={[0.5, 0.08, 0.25]} rotation={[-0.12, -0.28, 0]} scale={0.84}>
          <RoundedBox args={[TW, TH, 0.1]} radius={0.05} smoothness={5}>
            <Shell kind={p.material} c={p.body} />
          </RoundedBox>
          {/* black glass */}
          <RoundedBox args={[TW - 0.06, TH - 0.06, 0.02]} radius={0.04} smoothness={4} position={[0, 0, 0.05]}>
            <meshPhysicalMaterial color="#120406" roughness={0.15} clearcoat={1} />
          </RoundedBox>
          <group position={[0, 0, 0.062]}>
            <mesh>
              <planeGeometry args={[SW, SH]} />
              <Glow c={p.screen} k={0.35} refm={tabScreen} />
            </mesh>
            {/* desktop icons column */}
            {[0.6, 0.42, 0.24].map((y, i) => (
              <mesh key={y} position={[-0.47, y, 0.003]}>
                <planeGeometry args={[0.12, 0.12]} />
                <Glow c={i === 0 ? p.cursor : p.window} k={0.45} />
              </mesh>
            ))}
            {/* main window */}
            <group ref={win} position={[0.06, 0.2, 0.004]}>
              <mesh>
                <planeGeometry args={[0.86, 0.66]} />
                <Glow c={p.window} k={0.45} />
              </mesh>
              <mesh position={[0, 0.3, 0.002]}>
                <planeGeometry args={[0.86, 0.08]} />
                <Glow c={p.link} k={0.8} />
              </mesh>
              {[0.14, 0.04, -0.06, -0.16].map((y, i) => (
                <mesh key={y} position={[-0.1 + (i % 2) * -0.06, y, 0.002]}>
                  <planeGeometry args={[i % 2 ? 0.44 : 0.56, 0.035]} />
                  <meshStandardMaterial color={p.screen} />
                </mesh>
              ))}
              {/* amber block cursor at the end of the prompt line */}
              <mesh position={[0.25, -0.16, 0.003]}>
                <planeGeometry args={[0.05, 0.07]} />
                <meshStandardMaterial ref={cursorBlock} color={p.cursor} emissive={p.cursor} emissiveIntensity={1.6} />
              </mesh>
            </group>
            {/* dock */}
            <RoundedBox args={[0.7, 0.13, 0.02]} radius={0.04} smoothness={3} position={[0, -0.66, 0.01]}>
              <meshStandardMaterial color={p.window} transparent opacity={0.25} />
            </RoundedBox>
            {[-0.24, -0.08, 0.08, 0.24].map((x, i) => (
              <mesh key={x} position={[x, -0.66, 0.025]}>
                <circleGeometry args={[0.042, 20]} />
                <Glow c={[p.link, p.cursor, p.window, p.body][i]} k={0.6} />
              </mesh>
            ))}
            {/* rolling scanline */}
            <mesh ref={scan} position={[0, 0, 0.03]}>
              <planeGeometry args={[SW, 0.12]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.1} depthWrite={false} />
            </mesh>
            {/* pointer */}
            <group ref={pointer} position={[0.18, -0.12, 0.035]}>
              <mesh geometry={arrow}>
                <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} clearcoat={1} />
              </mesh>
            </group>
          </group>
          {/* stand */}
          <mesh position={[0, -0.55, -0.32]} rotation={[0.55, 0, 0]}>
            <boxGeometry args={[0.5, 0.9, 0.06]} />
            <Shell kind={p.material === 'glass' ? 'glossy' : p.material} c={p.body} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
