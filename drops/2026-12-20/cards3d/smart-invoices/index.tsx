import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Smart Invoices',
  description: 'Project card for Tola Smart Invoices: a glossy white till receipt with a torn edge and a glowing total bar, lit by beams seeded from the project name.',
  tags: ['card', 'invoice', 'receipt', 'billing', 'project'],
};

export const schema = beamSchema({ name: 'Smart Invoices' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'payment-links': { name: 'Payment Links' },
  'expense-cards': { name: 'Expense Cards' },
  bubblegum: { lightMode: 'custom', light: '#FF7EB6' },
  matte: { finish: 'matte', glow: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D9DCE3" metalness={1} roughness={0.24} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F2F0F3" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F6F4F6" roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function SmartInvoices(p: P) {
  const light = beamLight(p).color;
  const bar = useRef<THREE.MeshStandardMaterial>(null);
  const paper = useRef<THREE.Group>(null);

  // Receipt outline: straight top, torn zigzag bottom, extruded with a soft bevel.
  const geo = useMemo(() => {
    const w = 0.62;
    const s = new THREE.Shape();
    s.moveTo(-w, 0.95);
    s.lineTo(w, 0.95);
    s.lineTo(w, -0.82);
    const teeth = 7;
    for (let i = 1; i <= teeth * 2; i++) s.lineTo(w - (i * 2 * w) / (teeth * 2), i % 2 ? -0.95 : -0.82);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 2 });
    g.translate(0, 0, -0.03);
    return g;
  }, []);

  // Idle: the total bar breathes and blinks like a fresh "paid"; the receipt sways
  // like it's hanging off the printer. Hover brightens; click flashes and flutters.
  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (bar.current) bar.current.emissiveIntensity = 0.45 + (wave(m.t, 1) * 0.5 + 0.5) * 0.35 + blink(m.t, 0.75, 0.05) * 0.9 + m.hover * 0.5 + Math.abs(press) * 1.5;
    if (paper.current) paper.current.rotation.x = wave(m.t, 1, 0.1) * 0.06 + press * 0.25;
  });

  const rows = [0.5, 0.32, 0.14, -0.04];
  return (
    <IconMotion seed={23}>
      <group rotation={[0.1, -0.28, 0.14]} position={[0, -0.05, 0]} scale={1.12}>
        <group ref={paper}>
          <mesh geometry={geo}>
            <Shell finish={p.finish} />
          </mesh>
          {/* line items */}
          {rows.map((y, i) => (
            <group key={y}>
              <mesh position={[-0.16 + (i % 2) * 0.03, y, 0.065]}>
                <boxGeometry args={[0.6 - (i % 2) * 0.14, 0.06, 0.01]} />
                <meshStandardMaterial color="#C9C6CF" roughness={0.6} />
              </mesh>
              <mesh position={[0.4, y, 0.065]}>
                <boxGeometry args={[0.16, 0.06, 0.01]} />
                <meshStandardMaterial color="#C9C6CF" roughness={0.6} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.76, 0.065]}>
            <boxGeometry args={[0.6, 0.1, 0.01]} />
            <meshStandardMaterial color="#B8B4BE" roughness={0.6} />
          </mesh>
          {/* the glowing total */}
          <mesh position={[0, -0.36, 0.07]}>
            <boxGeometry args={[1.0, 0.16, 0.03]} />
            <meshStandardMaterial ref={bar} color={light} emissive={light} emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
