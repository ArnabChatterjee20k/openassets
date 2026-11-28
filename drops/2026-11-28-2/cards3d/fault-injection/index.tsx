import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, flicker, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Fault Injection',
  description: 'Project card for Coldrun Fault Injection: a glass cartridge fuse with white end caps and a glowing zig-zag filament that flickers like a fault being injected.',
  tags: ['card', 'fault', 'chaos', 'fuse', 'project'],
};

export const schema = beamSchema({ name: 'Fault Injection' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'network-faults': { name: 'Network Faults' },
  'clock-skew': { name: 'Clock Skew' },
  ember: { lightMode: 'custom', light: '#E4572E' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1F3F5" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F4F6F8" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const LEN = 1.9;

export default function FaultInjection(p: P) {
  const light = beamLight(p).color;
  const wire = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.MeshBasicMaterial>(null);

  // A zig-zag filament inside the tube.
  const filament = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const x = -LEN * 0.36 + (i / n) * LEN * 0.72;
      pts.push(new THREE.Vector3(x, i % 2 ? 0.1 : -0.1, 0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 120, 0.022, 10, false);
  }, []);

  // Idle: the filament hums and double-flickers once a loop (a fault fires). Hover: hotter. Click: a big surge.
  useLoop((m) => {
    const f = flicker(m.t, 0.55);
    const surge = Math.abs(pressBounce(m.pressAge)) * 3;
    const v = 1.3 + (wave(m.t, 4) * 0.5 + 0.5) * 0.4 + f * 2.5 + m.hover * 1 + surge;
    if (wire.current) wire.current.emissiveIntensity = v;
    if (halo.current) halo.current.opacity = Math.min(0.5, 0.12 + f * 0.25 + m.hover * 0.1 + surge * 0.08);
  });

  return (
    <IconMotion seed={61}>
      <group rotation={[0.3, -0.22, 0.22]} position={[0, -0.1, 0]} scale={1.3}>
        {/* end caps with contact tips */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * LEN * 0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.36, 0.36, 0.34, 48]} />
              <Shell finish={p.finish} />
            </mesh>
            <mesh position={[0, s * -0.2, 0]}>
              <torusGeometry args={[0.33, 0.035, 16, 48]} />
              <Shell finish={p.finish} />
            </mesh>
            <mesh position={[0, s * -0.24, 0]}>
              <cylinderGeometry args={[0.14, 0.18, 0.12, 32]} />
              <meshStandardMaterial color="#DDE2E8" metalness={0.35} roughness={0.35} />
            </mesh>
          </group>
        ))}
        {/* glass tube */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, LEN * 0.66, 48, 1, true]} />
          <meshPhysicalMaterial color="#EEF6FA" roughness={0.03} clearcoat={1} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} envMapIntensity={1.6} />
        </mesh>
        {/* glow inside the glass */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, LEN * 0.64, 32]} />
          <meshBasicMaterial ref={halo} color={light} transparent opacity={0.15} depthWrite={false} />
        </mesh>
        <mesh geometry={filament}>
          <meshStandardMaterial ref={wire} color={light} emissive={light} emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      </group>
    </IconMotion>
  );
}
