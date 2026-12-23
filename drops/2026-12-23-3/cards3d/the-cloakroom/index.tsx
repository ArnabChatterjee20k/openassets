import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'The Cloakroom',
  description: "Project card for Coat Check's members club: a glossy white coat hanger swinging on its hook with a glowing numbered tag.",
  tags: ['card', 'members', 'hanger', 'podcast', 'project'],
};

export const schema = beamSchema({ name: 'The Cloakroom', light: '#B026FF' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'merch-rail': { name: 'Merch Rail' },
  'guest-list': { name: 'Guest List' },
  ultraviolet: { lightMode: 'custom', light: '#B026FF', background: '#0C0014' },
  chrome: { finish: 'chrome' },
  matte: { finish: 'matte', glow: 0.55 },
};

type P = z.infer<typeof schema>;

function Shell({ finish }: { finish: P['finish'] }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#E4E6EE" metalness={0.8} roughness={0.34} />;
  if (finish === 'matte') return <meshPhysicalMaterial color="#F1EEF4" roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color="#F5F3F7" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

export default function TheCloakroom(p: P) {
  const light = beamLight(p).color;
  const swing = useRef<THREE.Group>(null);
  const tag = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);

  const geo = useMemo(() => {
    // Shoulders: a wide, soft arch, thick like a tailor's wooden hanger.
    const s = new THREE.Shape();
    s.moveTo(-1.3, -0.42);
    s.bezierCurveTo(-0.85, -0.12, -0.35, 0.2, -0.12, 0.28);
    s.quadraticCurveTo(0, 0.32, 0.12, 0.28);
    s.bezierCurveTo(0.35, 0.2, 0.85, -0.12, 1.3, -0.42);
    s.quadraticCurveTo(1.42, -0.56, 1.26, -0.62);
    s.bezierCurveTo(0.85, -0.38, 0.4, -0.1, 0, -0.08);
    s.bezierCurveTo(-0.4, -0.1, -0.85, -0.38, -1.26, -0.62);
    s.quadraticCurveTo(-1.42, -0.56, -1.3, -0.42);
    const shoulders = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 8, curveSegments: 32 });
    shoulders.translate(0, 0, -0.06);
    // Hook: up from the neck and round a three-quarter turn.
    const pts: THREE.Vector3[] = [new THREE.Vector3(0, 0.25, 0), new THREE.Vector3(0, 0.42, 0)];
    for (let i = 0; i <= 20; i++) {
      const a = -Math.PI / 2 + 0.25 + (i / 20) * Math.PI * 1.25;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.24, 0.8 + Math.sin(a) * 0.24, 0));
    }
    const hook = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.05, 20, false);
    const end = pts[pts.length - 1];
    // Tag: the show's ticket stub, with its punched hole.
    const t = new THREE.Shape();
    t.moveTo(-0.16, 0.12);
    t.lineTo(0.16, 0.12);
    t.lineTo(0.28, 0);
    t.lineTo(0.28, -0.62);
    t.lineTo(-0.28, -0.62);
    t.lineTo(-0.28, 0);
    t.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.055, 0, Math.PI * 2, true);
    t.holes.push(hole);
    const stub = new THREE.ExtrudeGeometry(t, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 24 });
    stub.translate(0, 0, -0.025);
    return { shoulders, hook, end, stub };
  }, []);

  // Idle: swings from the hook, the tag lags behind and breathes. Hover swings wider; a click rattles it.
  useLoop((m) => {
    const hop = pressBounce(m.pressAge);
    if (swing.current) swing.current.rotation.z = wave(m.t, 1) * 0.07 * (1 + m.hover) + hop * 0.22;
    if (tag.current) tag.current.rotation.z = -wave(m.t, 1, -0.1) * 0.16 * (1 + m.hover) - hop * 0.5;
    if (glow.current) glow.current.emissiveIntensity = 0.45 + (wave(m.t, 2) * 0.5 + 0.5) * 0.6 + m.hover * 0.6 + Math.abs(hop) * 2.5;
  });

  return (
    <IconMotion seed={8} float={0.03} sway={0.14}>
      <group position={[0, 1.14, 0]} rotation={[0.02, 0.08, 0]}>
        <group ref={swing}>
          <group position={[0, -1.26, 0]} scale={1.2}>
            <mesh geometry={geo.shoulders} castShadow>
              <Shell finish={p.finish} />
            </mesh>
            <mesh geometry={geo.hook}>
              <meshStandardMaterial color="#E9E9F0" metalness={0.45} roughness={0.25} />
            </mesh>
            <mesh position={geo.end}>
              <sphereGeometry args={[0.065, 24, 24]} />
              <meshStandardMaterial color="#E9E9F0" metalness={0.45} roughness={0.25} />
            </mesh>
            {/* trouser bar */}
            <mesh position={[0, -0.56, 0]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.045, 2.3, 12, 24]} />
              <Shell finish={p.finish} />
            </mesh>
            {/* glowing tag hung from the bar */}
            <group ref={tag} position={[0.3, -0.56, 0.1]}>
              <mesh position={[0, -0.05, -0.02]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.11, 0.014, 10, 40]} />
                <meshStandardMaterial color="#D3D5DD" metalness={1} roughness={0.25} />
              </mesh>
              <group position={[0, -0.16, 0]}>
                <mesh geometry={geo.stub}>
                  <meshStandardMaterial ref={glow} color={light} emissive={light} emissiveIntensity={1.1} roughness={0.35} />
                </mesh>
                {[0.09, 0.2, 0.13, 0.24, 0.1].map((h, i) => (
                  <mesh key={i} position={[-0.16 + i * 0.08, -0.36, 0.05]}>
                    <boxGeometry args={[0.035, h, 0.012]} />
                    <meshStandardMaterial color="#120418" roughness={0.6} />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
