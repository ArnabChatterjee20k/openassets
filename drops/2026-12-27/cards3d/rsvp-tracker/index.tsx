import { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, clamp, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'RSVP Tracker',
  description: 'Feature card for RSVP tracking: a glossy white envelope closed with a glowing heart seal. The flap lifts and the reply card slides up.',
  tags: ['wedding', 'rsvp', 'envelope', 'guest list', 'card', 'project'],
};

export const schema = beamSchema({ name: 'RSVP Tracker', light: '#2EF2C4' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'plus-ones': { name: 'Plus Ones' },
  'thank-you-notes': { name: 'Thank-You Notes' },
  bioluminescent: { lightMode: 'custom', light: '#2EF2C4' },
  matte: { finish: 'matte', name: 'Guest Messages' },
  chrome: { finish: 'chrome', lightMode: 'custom', light: '#FF7A59' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.72} roughness={0.36} emissive="#8E97AB" emissiveIntensity={0.22} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const W = 1.84;
const H = 1.22;

export default function RsvpTracker(p: P) {
  const light = beamLight(p).color;
  const flap = useRef<THREE.Group>(null);
  const letter = useRef<THREE.Group>(null);
  const seal = useRef<THREE.MeshStandardMaterial>(null);

  const { tri, front, heart } = useMemo(() => {
    const bevel = { bevelEnabled: true, bevelSegments: 5, curveSegments: 24 };
    // Flap: a soft-nosed triangle hanging from its top edge.
    const t = new THREE.Shape();
    const hw = W / 2 - 0.05;
    t.moveTo(-hw, 0);
    t.lineTo(hw, 0);
    t.lineTo(0.12, -0.7);
    t.quadraticCurveTo(0, -0.79, -0.12, -0.7);
    t.closePath();
    const tri = new THREE.ExtrudeGeometry(t, { depth: 0.03, bevelSize: 0.03, bevelThickness: 0.022, ...bevel });
    // Front pocket with a V cut, so the reply card has somewhere to come out of.
    const f = new THREE.Shape();
    f.moveTo(-hw, H / 2 - 0.05);
    f.lineTo(0, -0.02);
    f.lineTo(hw, H / 2 - 0.05);
    f.lineTo(hw, -H / 2 + 0.1);
    f.quadraticCurveTo(hw, -H / 2 + 0.03, hw - 0.08, -H / 2 + 0.03);
    f.lineTo(-hw + 0.08, -H / 2 + 0.03);
    f.quadraticCurveTo(-hw, -H / 2 + 0.03, -hw, -H / 2 + 0.1);
    f.closePath();
    const front = new THREE.ExtrudeGeometry(f, { depth: 0.03, bevelSize: 0.03, bevelThickness: 0.022, ...bevel });
    const s = new THREE.Shape();
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const x = (16 * Math.sin(a) ** 3) / 17;
      const y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17;
      if (i === 0) s.moveTo(x * 0.21, y * 0.21);
      else s.lineTo(x * 0.21, y * 0.21);
    }
    const heart = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelSize: 0.035, bevelThickness: 0.045, ...bevel });
    return { tri, front, heart };
  }, []);

  useLoop((m) => {
    // Mid-loop the flap lifts and the reply slides up; hover holds it open.
    const peek = clamp(blink(m.t, 0.5, 0.3) * 1.35);
    const open = Math.max(peek, m.hover * 0.8);
    if (flap.current) flap.current.rotation.x = -open * 1.9 - Math.abs(pressBounce(m.pressAge)) * 0.5;
    if (letter.current) letter.current.position.y = open * 0.42;
    if (seal.current) seal.current.emissiveIntensity = 0.75 + wave(m.t, 2, -0.25) * 0.35 + m.hover * 0.6 + Math.abs(pressBounce(m.pressAge)) * 2;
  });

  return (
    <IconMotion seed={12}>
      <group position={[0, -0.12, 0]} rotation={[-0.16, 0.02, 0.07]} scale={1.36}>
        <RoundedBox args={[W, H, 0.07]} radius={0.034} smoothness={5} position={[0, 0, -0.09]}>
          <Shell finish={p.finish} c="#E9EAEE" />
        </RoundedBox>
        {/* folded sides close the pocket; the top stays open for the card */}
        {[-1, 1].map((k) => (
          <RoundedBox key={k} args={[0.05, H - 0.02, 0.15]} radius={0.02} smoothness={4} position={[k * (W / 2 - 0.03), -0.005, -0.03]}>
            <Shell finish={p.finish} c="#E9EAEE" />
          </RoundedBox>
        ))}
        <RoundedBox args={[W - 0.02, 0.05, 0.15]} radius={0.02} smoothness={4} position={[0, -H / 2 + 0.03, -0.03]}>
          <Shell finish={p.finish} c="#E9EAEE" />
        </RoundedBox>
        <group ref={letter}>
          <RoundedBox args={[W - 0.26, H - 0.2, 0.03]} radius={0.014} smoothness={4} position={[0, 0.02, -0.02]}>
            <Shell finish={p.finish === 'chrome' ? 'glossy' : p.finish} c="#FFFFFF" />
          </RoundedBox>
          {[0.4, 0.28].map((y, i) => (
            <mesh key={y} position={[0, y, -0.0035]}>
              <planeGeometry args={[i ? 0.6 : 0.95, 0.05]} />
              <meshStandardMaterial color={i ? '#A9AEB8' : light} emissive={i ? '#000000' : light} emissiveIntensity={i ? 0 : 0.5} />
            </mesh>
          ))}
        </group>
        <mesh geometry={front} position={[0, 0, 0.04]}>
          <Shell finish={p.finish} />
        </mesh>
        <group ref={flap} position={[0, H / 2 - 0.035, 0.1]}>
          <mesh geometry={tri}>
            <Shell finish={p.finish} c="#FFFFFF" />
          </mesh>
          <mesh geometry={heart} position={[0, -0.6, 0.075]}>
            <meshStandardMaterial ref={seal} color={light} emissive={light} emissiveIntensity={0.75} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </IconMotion>
  );
}
