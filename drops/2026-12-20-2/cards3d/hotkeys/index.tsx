import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, cycle, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Hotkeys',
  description: 'Project card for Mynah Hotkeys, the shortcut that summons the avatar: a glossy white mechanical keycap with a glowing LED strip that pulses when pressed, lit by beams seeded from the project name.',
  tags: ['card', 'keyboard', 'shortcut', 'hotkey', 'project'],
};

export const schema = beamSchema({ name: 'Hotkeys' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  shortcuts: { name: 'Shortcuts' },
  'push-to-talk': { name: 'Push to Talk' },
  'swiss-red': { lightMode: 'custom', light: '#E3000F' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, tone = '#F4F4F1' }: { finish: P['finish']; tone?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={1} roughness={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={tone} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={tone} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function Hotkeys(p: P) {
  const light = beamLight(p).color;
  const cap = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);

  // Idle: the key is pressed once a loop and the LED flares; hover glows; click = a real press.
  useLoop((m) => {
    const u = cycle(m.t, 1, 0.5);
    const down = u < 0.1 ? Math.sin((u / 0.1) * Math.PI) : 0;
    const press = Math.abs(pressBounce(m.pressAge));
    if (cap.current) cap.current.position.y = 0.12 - (down + press) * 0.11;
    if (led.current) led.current.emissiveIntensity = 1.1 + (wave(m.t, 2) * 0.5 + 0.5) * 0.5 + down * 2 + press * 2 + m.hover * 0.8;
  });

  return (
    <IconMotion seed={91}>
      <group position={[0, -0.22, 0]} rotation={[0.45, -0.55, 0]} scale={1.3}>
        {/* switch housing plate */}
        <RoundedBox args={[1.5, 0.2, 1.5]} radius={0.08} smoothness={4} position={[0, -0.3, 0]}>
          <Shell finish={p.finish} tone="#DCDCD8" />
        </RoundedBox>
        {/* LED strip under the cap: the one accent */}
        <mesh position={[0, -0.18, 0.62]}>
          <boxGeometry args={[0.9, 0.05, 0.06]} />
          <meshStandardMaterial ref={led} color={light} emissive={light} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        {/* keycap: a skirt plus a slightly inset, dished top */}
        <group ref={cap}>
          <RoundedBox args={[1.2, 0.42, 1.2]} radius={0.14} smoothness={6} position={[0, 0, 0]}>
            <Shell finish={p.finish} />
          </RoundedBox>
          <RoundedBox args={[0.92, 0.12, 0.92]} radius={0.06} smoothness={5} position={[0, 0.2, -0.03]}>
            <Shell finish={p.finish} />
          </RoundedBox>
        </group>
      </group>
    </IconMotion>
  );
}
