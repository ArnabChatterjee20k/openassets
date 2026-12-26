import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Audit Trail',
  description: 'Project card for Crimp Audit Trail: a glossy clipboard of evidence with a glowing tick that stamps itself on.',
  tags: ['card', 'audit', 'compliance', 'clipboard', 'project'],
};

export const schema = beamSchema({ name: 'Audit Trail' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'soc-2-evidence': { name: 'SOC 2 Evidence' },
  'vendor-reviews': { name: 'Vendor Reviews' },
  'crimp-red': { lightMode: 'custom', light: '#FF2F55' },
  chrome: { finish: 'chrome', name: 'Policy Checks' },
  matte: { finish: 'matte', beams: 0.55, name: 'Access Reviews' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, color = '#F4F4F6' }: { finish: P['finish']; color?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E7ED" metalness={0.8} roughness={0.3} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const ROWS = [0.36, 0.12, -0.12];

export default function AuditTrail(p: P) {
  const light = beamLight(p).color;
  const tick = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const page = useRef<THREE.Group>(null);

  const tickGeo = useMemo(() => {
    const s = new THREE.Shape();
    ([[-0.36, 0.02], [-0.24, 0.14], [-0.09, -0.01], [0.26, 0.34], [0.38, 0.22], [-0.09, -0.25]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 6 });
    g.translate(0, -0.04, 0);
    return g;
  }, []);

  // The tick hops off the page and stamps back down; the top sheet flutters.
  useLoop((m) => {
    const hop = blink(m.t, 0.36, 0.12) + blink(m.t, 0.72, 0.07) * 0.5;
    const stamp = blink(m.t, 0.5, 0.05);
    const press = pressBounce(m.pressAge);
    if (tick.current) {
      tick.current.position.z = 0.15 + hop * 0.34 + m.hover * 0.08 + Math.max(0, press) * 0.3;
      tick.current.rotation.z = hop * 0.22;
      tick.current.scale.setScalar(1 + hop * 0.1 + stamp * 0.12);
    }
    if (glow.current) glow.current.emissiveIntensity = 0.62 + stamp * 1.4 + m.hover * 0.5 + Math.abs(press) * 1.5;
    if (page.current) page.current.rotation.x = -(0.5 + 0.5 * wave(m.t, 2, -0.25)) * 0.035;
  });

  return (
    <IconMotion seed={91}>
      <group rotation={[-0.12, -0.42, 0.06]} position={[0, -0.08, 0]} scale={1.2}>
        <RoundedBox args={[1.42, 1.78, 0.12]} radius={0.055} smoothness={6}>
          <Shell finish={p.finish} />
        </RoundedBox>
        {/* Sheets, hinged under the clip. */}
        <RoundedBox args={[1.2, 1.5, 0.03]} radius={0.014} smoothness={3} position={[0.02, -0.07, 0.075]}>
          <meshStandardMaterial color="#C8CAD2" roughness={0.8} />
        </RoundedBox>
        <group ref={page} position={[0, 0.66, 0.1]}>
          <group position={[0, -0.66, 0]}>
            <RoundedBox args={[1.18, 1.46, 0.02]} radius={0.01} smoothness={3} position={[0, -0.05, 0]}>
              <meshStandardMaterial color="#FFFFFF" roughness={0.7} />
            </RoundedBox>
            {ROWS.map((y, i) => (
              <group key={y} position={[0, y, 0.013]}>
                <mesh position={[-0.42, 0, 0]}>
                  <circleGeometry args={[0.05, 24]} />
                  <meshStandardMaterial color="#8E929D" />
                </mesh>
                <mesh position={[0.08 - i * 0.05, 0, 0]}>
                  <planeGeometry args={[0.74 - i * 0.1, 0.07]} />
                  <meshStandardMaterial color="#B4B7C0" />
                </mesh>
              </group>
            ))}
          </group>
        </group>
        {/* Clip */}
        <RoundedBox args={[0.66, 0.2, 0.16]} radius={0.06} smoothness={6} position={[0, 0.78, 0.09]}>
          <meshStandardMaterial color="#C9CCD3" metalness={0.75} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.9, 0.05]}>
          <torusGeometry args={[0.13, 0.04, 18, 40]} />
          <meshStandardMaterial color="#C9CCD3" metalness={0.75} roughness={0.3} />
        </mesh>
        <group ref={tick} position={[0.2, -0.44, 0.15]}>
          <mesh geometry={tickGeo} scale={1.2}>
            <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={0.62} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
