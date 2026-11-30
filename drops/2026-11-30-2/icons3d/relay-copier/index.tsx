import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { z } from 'zod';
import { color, select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, blink, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon3d',
  name: 'Relay Copier',
  description:
    "Tonerpost's landing-page hero: a chunky office copier whose lid peeks open to spill orange scan light, feeds a page out of its tray and sends an envelope floating up. The lid opens wider on hover; a click launches the envelope.",
  tags: ['copier', 'scanner', 'printer', 'email', 'hero', '3d'],
};

export const schema = z.object({
  material: select(['clay', 'glossy', 'metal', 'glass']).default('clay'),
  body: color('Body').default('#FFE9D6'),
  trim: color('Lid & trim').default('#45293F'),
  light: color('Scan light').default('#FF8E5E'),
  envelope: color('Envelope').default('#E5487A'),
  status: color('Status LED').default('#FFD27F'),
  mood: select(['idle', 'busy'], 'Mood').default('busy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  glossy: { material: 'glossy', body: '#FF8E5E', trim: '#2B1B2E', light: '#FFD27F', envelope: '#FFE9D6' },
  metal: { material: 'metal', body: '#D9D4CF', trim: '#3B3A40', light: '#FF8E5E', envelope: '#E5487A' },
  glass: { material: 'glass', body: '#FFD9C4', trim: '#45293F' },
  midcentury: { body: '#F4E9D8', trim: '#2C7873', light: '#D96C3D', envelope: '#E9B44C', status: '#D96C3D' },
  idle: { mood: 'idle' },
};

type P = z.infer<typeof schema>;

function Surface({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'glossy':
      return <meshPhysicalMaterial color={c} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
    case 'metal':
      return <meshStandardMaterial color={c} roughness={0.3} metalness={1} />;
    case 'glass':
      return <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.9} thickness={1} ior={1.4} attenuationColor={c} attenuationDistance={1.6} />;
    default:
      return <meshPhysicalMaterial color={c} roughness={0.7} sheen={0.35} sheenRoughness={0.5} sheenColor="#ffffff" />;
  }
}

export default function RelayCopier(p: P) {
  const lid = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const scanBar = useRef<THREE.Mesh>(null);
  const sheet = useRef<THREE.Group>(null);
  const env = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const leak = useRef<THREE.MeshStandardMaterial>(null);
  const busy = p.mood === 'busy';

  // Envelope: a flat rounded slab plus a raised flap triangle.
  const flap = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.3, 0.19);
    s.lineTo(0.3, 0.19);
    s.lineTo(0, -0.03);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
    return g;
  }, []);

  // Rest pose at t = 0: lid slightly ajar, sheet tucked in, envelope hovering.
  useLoop((m) => {
    const energy = (busy ? 1 : 0.45) + m.hover * 0.6;
    const kick = Math.abs(pressBounce(m.pressAge));
    if (lid.current) {
      // The lid breathes open twice per loop; hover props it wider.
      const peek = (0.5 - 0.5 * Math.cos((cycle(m.t, busy ? 2 : 1) * Math.PI * 2))) * 0.18 * energy;
      lid.current.rotation.x = -(0.22 + peek + m.hover * 0.28);
    }
    if (scanBar.current) {
      // The scan bar sweeps front→back under the lid.
      scanBar.current.position.z = 0.42 - (0.5 - 0.5 * Math.cos(cycle(m.t, busy ? 2 : 1) * Math.PI * 2)) * 0.84;
    }
    if (glow.current) glow.current.emissiveIntensity = 0.45 + energy * 0.3 + kick * 1.5;
    if (leak.current) leak.current.emissiveIntensity = 0.8 + energy * 0.5 + kick * 1.5;
    if (sheet.current) {
      // A page slides out of the output slot and slips back once per loop.
      const u = busy ? 0.5 - 0.5 * Math.cos(cycle(m.t, 1) * Math.PI * 2) : 0;
      sheet.current.position.z = 0.56 + u * 0.3;
    }
    if (env.current) {
      env.current.position.y = 1.22 + wave(m.t, 2) * 0.05 + kick * 0.6;
      env.current.rotation.z = 0.18 + wave(m.t, 1, 0.25) * 0.08;
      env.current.rotation.y = -0.35 + wave(m.t, 1) * 0.15 + kick * 2.2;
    }
    if (led.current) led.current.emissiveIntensity = 0.25 + (busy ? 1 - blink(m.t, 0.3, 0.06) - blink(m.t, 0.8, 0.06) : 0.5) * 0.9;
  });

  return (
    <IconMotion seed={41}>
      <group position={[0, -0.32, 0]} rotation={[0.08, -0.5, 0]} scale={1.08}>
        {/* Main body */}
        <RoundedBox args={[1.9, 0.95, 1.3]} radius={0.16} smoothness={5} position={[0, 0, 0]}>
          <Surface kind={p.material} c={p.body} />
        </RoundedBox>
        {/* Base plinth / paper drawer */}
        <RoundedBox args={[1.96, 0.26, 1.36]} radius={0.1} smoothness={4} position={[0, -0.56, 0]}>
          <Surface kind={p.material === 'glass' ? 'clay' : p.material} c={p.trim} />
        </RoundedBox>
        {/* Drawer handle */}
        <RoundedBox args={[0.6, 0.06, 0.06]} radius={0.025} smoothness={3} position={[0, -0.56, 0.7]}>
          <meshStandardMaterial color={p.body} roughness={0.4} />
        </RoundedBox>
        {/* Output slot (dark) */}
        <RoundedBox args={[1.1, 0.08, 0.1]} radius={0.03} smoothness={3} position={[-0.15, 0.08, 0.62]}>
          <meshStandardMaterial color="#1a0f1a" roughness={0.8} />
        </RoundedBox>
        {/* Sheet of paper sliding out of the slot */}
        <group ref={sheet} position={[-0.15, 0.08, 0.56]}>
          <RoundedBox args={[0.82, 0.02, 0.55]} radius={0.008} smoothness={2} position={[0, 0, 0]}>
            <meshStandardMaterial color="#FFF8F0" roughness={0.6} />
          </RoundedBox>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[-0.1 + (i === 1 ? 0.06 : 0), 0.012, 0.0 + i * 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[i === 1 ? 0.52 : 0.4, 0.03]} />
              <meshStandardMaterial color="#B9A4A8" />
            </mesh>
          ))}
        </group>
        {/* Control panel with status LED */}
        <RoundedBox args={[0.3, 0.08, 0.4]} radius={0.035} smoothness={3} position={[0.72, 0.51, 0.3]} rotation={[0.3, 0, 0]}>
          <Surface kind={p.material === 'glass' ? 'clay' : p.material} c={p.trim} />
        </RoundedBox>
        <mesh position={[0.72, 0.565, 0.4]}>
          <sphereGeometry args={[0.045, 20, 20]} />
          <meshStandardMaterial ref={led} color={p.status} emissive={p.status} emissiveIntensity={1} toneMapped={false} />
        </mesh>
        {/* Light leaking out of the lid gap along the front edge */}
        <mesh position={[-0.2, 0.5, 0.5]}>
          <boxGeometry args={[1.2, 0.035, 0.04]} />
          <meshStandardMaterial ref={leak} color={p.light} emissive={p.light} emissiveIntensity={1} toneMapped={false} />
        </mesh>
        {/* Glass platen glow, under the lid */}
        <mesh position={[-0.2, 0.485, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.1, 0.92]} />
          <meshStandardMaterial ref={glow} color={p.light} emissive={p.light} emissiveIntensity={1} toneMapped={false} />
        </mesh>
        {/* The scan bar, sweeping */}
        <mesh ref={scanBar} position={[-0.2, 0.5, 0.42]}>
          <boxGeometry args={[1.12, 0.03, 0.06]} />
          <meshStandardMaterial color="#ffffff" emissive="#FFF4E0" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
        {/* Lid, hinged at the back edge */}
        <group ref={lid} position={[-0.2, 0.5, -0.56]} rotation={[-0.22, 0, 0]}>
          <RoundedBox args={[1.3, 0.12, 1.16]} radius={0.05} smoothness={4} position={[0, 0.06, 0.58]}>
            <Surface kind={p.material === 'glass' ? 'clay' : p.material} c={p.trim} />
          </RoundedBox>
        </group>
        {/* Floating envelope: the scan, sent */}
        <group ref={env} position={[0.35, 1.22, 0.2]} rotation={[0.2, -0.35, 0.18]}>
          <RoundedBox args={[0.62, 0.42, 0.06]} radius={0.04} smoothness={4}>
            <meshPhysicalMaterial color={p.envelope} roughness={0.3} clearcoat={0.8} />
          </RoundedBox>
          <mesh geometry={flap} position={[0, 0, 0.03]}>
            <meshPhysicalMaterial color={p.envelope} roughness={0.25} clearcoat={1} />
          </mesh>
          <mesh position={[0, -0.02, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.03, 24]} />
            <meshStandardMaterial color={p.status} emissive={p.status} emissiveIntensity={0.6} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
