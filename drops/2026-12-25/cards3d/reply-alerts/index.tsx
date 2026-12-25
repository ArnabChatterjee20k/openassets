import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Reply Alerts',
  description: 'Feature card for Unknot Reply Alerts: a glossy white desk bell with a glowing button that rings when a ticket has waited too long.',
  tags: ['card', 'support', 'bell', 'sla', 'alerts', 'feature'],
};

export const schema = beamSchema({ name: 'Reply Alerts', light: '#FFC93C' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'overdue-tickets': { name: 'Overdue Tickets' },
  'vip-queue': { name: 'VIP Queue' },
  'solved-yellow': { lightMode: 'custom', light: '#FFC93C' },
  chrome: { finish: 'chrome', name: 'Front Desk' },
  matte: { finish: 'matte', beams: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.85} roughness={0.34} side={THREE.DoubleSide} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" side={THREE.DoubleSide} />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
}

const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96);

export default function ReplyAlertsCard(p: P) {
  const light = beamLight(p).color;
  const bell = useRef<THREE.Group>(null);
  const button = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const waves = useRef<(THREE.Mesh | null)[]>([]);

  const dome = useMemo(() => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * (Math.PI / 2);
      pts.push([Math.max(0.001, Math.sin(a) * 0.84), Math.cos(a) * 0.72]);
    }
    return lathe([...pts, [0.9, -0.03], [0.93, -0.07], [0.9, -0.1], [0.82, -0.08]]);
  }, []);
  const base = useMemo(() => lathe([[0.001, 0], [0.9, 0], [0.97, 0.03], [1, 0.09], [0.97, 0.15], [0.88, 0.18], [0.001, 0.18]]), []);

  // Rings twice per loop: the button drops, the dome shivers, sound rings spread.
  useLoop((m) => {
    const hits = [0.18, 0.3].map((at) => blink(m.t, at, 0.035));
    const push = Math.min(1, Math.max(...hits, Math.abs(pressBounce(m.pressAge)) * 1.6));
    const since = Math.min(m.pressAge, m.t % 4 >= 0.72 ? (m.t % 4) - 0.72 : Infinity);
    const shiver = Number.isFinite(since) ? Math.exp(-since * 3.2) * Math.sin(since * 46) : 0;
    if (button.current) button.current.position.y = 0.72 - push * 0.09;
    if (bell.current) bell.current.rotation.z = shiver * 0.055;
    if (glow.current) glow.current.emissiveIntensity = 0.55 + push * 1.8 + m.hover * 0.4;
    if (band.current) band.current.emissiveIntensity = 0.65 + push * 1.4 + m.hover * 0.4 + Math.sin(m.t * Math.PI) * 0.25;
    waves.current.forEach((w, i) => {
      if (!w) return;
      const u = Number.isFinite(since) ? (since - i * 0.22) / 1.1 : -1;
      const on = u > 0 && u < 1;
      w.visible = on;
      if (!on) return;
      w.scale.setScalar(1 + u * 0.75);
      (w.material as THREE.MeshStandardMaterial).opacity = (1 - u) * 0.8;
    });
  });

  return (
    <IconMotion seed={33} float={0.04} sway={0.14}>
      <group position={[0, -0.72, 0]} rotation={[0.12, 0, 0]} scale={1.16}>
        <mesh geometry={base}>
          <Shell finish={p.finish} color="#E8E9ED" />
        </mesh>
        <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.985, 0.05, 20, 96]} />
          <meshStandardMaterial ref={band} color={light} emissive={light} emissiveIntensity={1.1} />
        </mesh>
        <group ref={bell} position={[0, 0.34, 0]}>
          <mesh geometry={dome}>
            <Shell finish={p.finish} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.13, 0.17, 0.1, 48]} />
            <Shell finish={p.finish} color="#DADCE2" />
          </mesh>
          <group ref={button} position={[0, 0.72, 0]}>
            <mesh position={[0, 0.09, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.16, 24]} />
              <meshStandardMaterial color="#B9BCC6" metalness={1} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.2, 0]} scale={[1, 0.62, 1]}>
              <sphereGeometry args={[0.16, 48, 32]} />
              <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.35} />
            </mesh>
          </group>
        </group>
        {[0, 1].map((i) => (
          <mesh key={i} ref={(el) => void (waves.current[i] = el)} visible={false} position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1, 0.014, 12, 96]} />
            <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.4} transparent opacity={0} />
          </mesh>
        ))}
      </group>
    </IconMotion>
  );
}
