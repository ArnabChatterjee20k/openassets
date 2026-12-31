import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { z } from 'zod';
import { select } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { IconMotion, beamLight, beamSchema, blink, pressBounce, useLoop, wave } from '@/kit';

export const meta: AssetMeta = {
  kind: 'card3d',
  name: 'Club Pass',
  description: 'Project card for memberships: a white ski pass hanging from a carabiner, embossed with trail grooves around a glowing chip. It swings, and jingles when clicked.',
  tags: ['card', 'ski pass', 'membership', 'ticket', 'project'],
};

export const schema = beamSchema({ name: 'Club Pass', light: '#6FC3E8' }).extend({
  finish: select(['glossy', 'matte', 'chrome'], 'Finish').default('glossy'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'family-pass': { name: 'Family Pass' },
  'race-day-bib': { name: 'Race Day' },
  glacier: { lightMode: 'custom', light: '#5CC8F2' },
  matte: { finish: 'matte', beams: 0.55 },
  chrome: { finish: 'chrome' },
};

type P = z.infer<typeof schema>;

function Shell({ finish, c = '#F4F4F6' }: { finish: P['finish']; c?: string }) {
  if (finish === 'chrome') return <meshStandardMaterial color="#D8DCE3" metalness={0.8} roughness={0.3} envMapIntensity={1.6} />;
  if (finish === 'matte') return <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.4} sheenColor="#ffffff" />;
  return <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />;
}

const W = 1.16;
const H = 1.42;

/** Rounded rectangle path, for the card and its slot. */
function roundRect(target: THREE.Path, x: number, y: number, w: number, h: number, r: number) {
  target.moveTo(x + r, y);
  target.lineTo(x + w - r, y);
  target.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  target.lineTo(x + w, y + h - r);
  target.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  target.lineTo(x + r, y + h);
  target.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  target.lineTo(x, y + r);
  target.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
}

export default function ClubPass(p: P) {
  const light = beamLight(p).color;
  const swing = useRef<THREE.Group>(null);
  const chip = useRef<THREE.MeshStandardMaterial>(null);

  const card = useMemo(() => {
    const s = new THREE.Shape();
    roundRect(s, -W / 2, -H, W, H, 0.17);
    const slot = new THREE.Path();
    roundRect(slot, -0.2, -0.24, 0.4, 0.12, 0.059);
    s.holes.push(slot);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 6, curveSegments: 24 });
    g.translate(0, 0, -0.03);
    return g;
  }, []);

  // Five grooves sweeping across the card and round the chip.
  const grooves = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const r = 0.29 + i * 0.09;
        const pts: THREE.Vector3[] = [new THREE.Vector3(-0.16 - r, -H + 0.06, 0)];
        for (let k = 0; k <= 12; k++) {
          const a = Math.PI - (k / 12) * (Math.PI / 2);
          pts.push(new THREE.Vector3(-0.16 + Math.cos(a) * r * 1, -0.98 + Math.sin(a) * r, 0));
        }
        pts.push(new THREE.Vector3(W / 2 - 0.06, -0.98 + r, 0));
        // Keep every groove on the card.
        const inside = pts.map((v) => new THREE.Vector3(Math.max(-W / 2 + 0.07, v.x), Math.min(-0.36, v.y), 0));
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(inside, false, 'catmullrom', 0.1), 90, 0.017, 10, false);
      }).slice(0, 4),
    [],
  );

  const clip = useMemo(() => {
    const k = 0.2, h = 0.26;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 16; i++) pts.push(new THREE.Vector3(Math.cos((i / 15) * Math.PI) * k, h + Math.sin((i / 15) * Math.PI) * k, 0));
    for (let i = 0; i < 16; i++) pts.push(new THREE.Vector3(-Math.cos((i / 15) * Math.PI) * k * 0.8, -h - Math.sin((i / 15) * Math.PI) * k * 0.8, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.055, 18, true);
  }, []);

  useLoop((m) => {
    const press = pressBounce(m.pressAge);
    if (swing.current) {
      swing.current.rotation.z = -0.1 + wave(m.t, 1) * 0.12 + press * 0.5;
      swing.current.rotation.y = wave(m.t, 1, 0.25) * 0.25 - 0.25 + m.hover * 0.2;
    }
    if (chip.current) chip.current.emissiveIntensity = 1.3 + wave(m.t, 2) * 0.35 + (blink(m.t, 0.4, 0.05) + blink(m.t, 0.52, 0.05)) * 1.6 + m.hover * 0.8 + Math.abs(press) * 2;
  });

  return (
    <IconMotion seed={61} float={0.03} sway={0.04}>
      <group position={[0, 0.84, 0]} scale={1.32}>
        <group ref={swing} rotation={[0, 0, -0.1]}>
          <mesh geometry={clip} position={[0, 0.2, 0]} rotation={[0, 0.9, 0]}>
            <meshStandardMaterial color="#D6DCE3" metalness={0.75} roughness={0.3} />
          </mesh>
          <group position={[0, 0.02, 0]}>
            <mesh geometry={card}>
              <Shell finish={p.finish} />
            </mesh>
            {grooves.map((g, i) => (
              <mesh key={i} geometry={g} position={[0, 0, 0.066]}>
                <meshStandardMaterial color="#8E9AA6" roughness={0.45} metalness={0.2} />
              </mesh>
            ))}
            {/* The chip the gate reads */}
            <mesh position={[0.16, -1.1, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.05, 56]} />
              <meshStandardMaterial ref={chip} color={light} emissive={light} emissiveIntensity={1.4} roughness={0.3} />
            </mesh>
          </group>
        </group>
      </group>
    </IconMotion>
  );
}
