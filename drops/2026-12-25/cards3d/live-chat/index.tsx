import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Live Chat',
  description: 'Feature card for Unknot Live Chat: a glossy white headset with a glowing microphone that pulses as if someone is talking.',
  tags: ['card', 'support', 'headset', 'chat', 'agent', 'feature'],
};

export const schema = beamSchema({ name: 'Live Chat', light: '#FF6F91' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'phone-support': { name: 'Phone Support' },
  'agent-status': { name: 'Agent Status' },
  'cord-pink': { lightMode: 'custom', light: '#FF6F91' },
  chrome: { finish: 'chrome', name: 'Call Routing' },
  matte: { finish: 'matte', beams: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.34} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function LiveChatCard(p: P) {
  const light = beamLight(p).color;
  const mic = useRef<THREE.MeshStandardMaterial>(null);
  const rings = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const boom = useRef<THREE.Group>(null);

  const arm = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0.02, -0.26, 0.14], [-0.14, -0.46, 0.42], [-0.44, -0.52, 0.62]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    return new THREE.TubeGeometry(c, 48, 0.04, 16);
  }, []);

  // The mic pulses like speech, the ear rings breathe, the boom dips. Click flashes both.
  useLoop((m) => {
    const flash = Math.abs(pressBounce(m.pressAge)) * 2;
    const talk = Math.max(blink(m.t, 0.2, 0.07), blink(m.t, 0.36, 0.05), blink(m.t, 0.7, 0.09));
    if (mic.current) mic.current.emissiveIntensity = 0.5 + talk * 1.4 + m.hover * 0.3 + flash;
    rings.current.forEach((r, i) => r && (r.emissiveIntensity = 0.5 + wave(m.t, 1, i * 0.5) * 0.25 + m.hover * 0.3 + flash));
    if (boom.current) boom.current.rotation.x = Math.sin((m.t / 4) * Math.PI * 2) * 0.28 - m.hover * 0.12;
  });

  return (
    <IconMotion seed={12} sway={0.22}>
      <group position={[0, -0.12, 0]} rotation={[0.1, -0.2, 0]} scale={1.24}>
        {/* Headband: outer shell and a softer inner pad */}
        <mesh scale={[1, 1.06, 1]}>
          <torusGeometry args={[0.8, 0.085, 24, 80, Math.PI]} />
          <Shell finish={p.finish} />
        </mesh>
        <mesh position={[0, -0.015, 0]} rotation={[0, 0, Math.PI * 0.2]} scale={[1, 1.04, 1.5]}>
          <torusGeometry args={[0.725, 0.06, 20, 64, Math.PI * 0.6]} />
          <meshPhysicalMaterial color="#C9CBD3" roughness={0.7} />
        </mesh>
        {[-1, 1].map((s, i) => (
          <group key={s} position={[s * 0.8, -0.16, 0]}>
            {/* yoke, cup, cushion */}
            <RoundedBox args={[0.14, 0.4, 0.22]} radius={0.06} smoothness={5} position={[0, 0.12, 0]}>
              <Shell finish={p.finish} color="#E4E5EA" />
            </RoundedBox>
            <mesh rotation={[0, 0, Math.PI / 2]} position={[s * 0.06, -0.12, 0]} scale={[1.22, 1, 1]}>
              <cylinderGeometry args={[0.34, 0.37, 0.24, 48]} />
              <Shell finish={p.finish} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]} position={[s * -0.12, -0.12, 0]} scale={[1, 1.22, 1.3]}>
              <torusGeometry args={[0.25, 0.1, 20, 48]} />
              <meshPhysicalMaterial color="#B9BCC6" roughness={0.75} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]} position={[s * 0.185, -0.12, 0]} scale={[1, 1.22, 1]}>
              <torusGeometry args={[0.2, 0.03, 16, 48]} />
              <meshStandardMaterial ref={(el) => void (rings.current[i] = el)} color={light} emissive={light} emissiveIntensity={1.2} />
            </mesh>
          </group>
        ))}
        {/* Boom mic from the right cup, across the front */}
        <group ref={boom} position={[0.84, -0.36, 0.12]}>
          <mesh geometry={arm}>
            <Shell finish={p.finish} color="#DCDDE3" />
          </mesh>
          <mesh position={[-0.52, -0.53, 0.65]} rotation={[0, 0, Math.PI / 2 - 0.1]}>
            <capsuleGeometry args={[0.1, 0.14, 12, 32]} />
            <meshStandardMaterial ref={mic} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.35} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
