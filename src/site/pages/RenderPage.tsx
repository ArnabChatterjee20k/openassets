// Headless render target used by scripts/render.ts and scripts/validate.ts.
// URL: #/render/<id>?variant=<name>&size=<bannerSize|px>&angle=<angle>&frame=<n>
// Sets document.body.dataset.ready = '1' when the asset is painted, and
// exposes window.__exportGLB() for 3D assets.
import { useEffect } from 'react';
import { BANNER_SIZES, CARD3D_SIZE, resolveParams } from '@/lib/types';
import { AssetView } from '@/renderers/AssetView';
import type { Angle } from '@/renderers/Scene3D';
import { sceneToGlb } from '@/renderers/export';
import { useAsset } from '../useAsset';

declare global {
  interface Window {
    __exportGLB?: () => Promise<string>;
  }
}

const markReady = async () => {
  await document.fonts.ready;
  requestAnimationFrame(() => requestAnimationFrame(() => (document.body.dataset.ready = '1')));
};

export function RenderPage({ id, query }: { id: string; query: URLSearchParams }) {
  const { mod, error } = useAsset(id);
  const variant = query.get('variant') ?? 'default';
  const kind = mod?.meta.kind;

  useEffect(() => {
    document.body.classList.add('render-mode');
    if (error) document.body.dataset.error = error;
  }, [error]);

  useEffect(() => {
    if (kind && kind !== 'icon3d' && kind !== 'card3d') markReady();
  }, [kind]);

  if (!mod) return null;
  const params = resolveParams(mod, variant);

  if (mod.meta.kind === 'icon' || mod.meta.kind === 'sticker' || mod.meta.kind === 'icon3d') {
    const px = Number(query.get('size')) || (mod.meta.kind === 'icon3d' ? 1024 : 512);
    return (
      <div id="target" style={{ width: px, height: px }}>
        <AssetView
          mod={mod}
          params={params}
          opts={{
            angle: (query.get('angle') as Angle) ?? 'iso',
            // Stills are deterministic: motion is frozen at t (default 0).
            time: Number(query.get('t') ?? 0),
            onSceneReady: ({ scene }) => {
              window.__exportGLB = async () => {
                const buf = new Uint8Array(await sceneToGlb(scene));
                let bin = '';
                for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
                return btoa(bin);
              };
              markReady();
            },
          }}
        />
      </div>
    );
  }

  if (mod.meta.kind === 'card3d') {
    return (
      <div id="target" style={{ width: CARD3D_SIZE.width, height: CARD3D_SIZE.height }}>
        <AssetView mod={mod} params={params} opts={{ time: Number(query.get('t') ?? 0), onSceneReady: () => markReady() }} />
      </div>
    );
  }

  if (mod.meta.kind === 'scene') {
    const sc = mod.scene!;
    return (
      <div id="target" style={{ width: sc.width, height: sc.height }}>
        <AssetView mod={mod} params={params} opts={{ fit: false, time: Number(query.get('t') ?? 0) }} />
      </div>
    );
  }

  if (mod.meta.kind === 'widget') {
    const { width, height } = mod.widget!;
    const slot = query.get('slot');
    return (
      <div id="target" style={{ width, height }}>
        <AssetView mod={mod} params={params} opts={{ fit: false, time: Number(query.get('t') ?? 0), slot: slot === null ? undefined : Number(slot) }} />
      </div>
    );
  }

  const size = mod.meta.kind === 'banner' ? BANNER_SIZES[query.get('size') ?? 'og'] : { width: mod.video!.width, height: mod.video!.height };
  return (
    <div id="target" style={{ width: size.width, height: size.height }}>
      <AssetView
        mod={mod}
        params={params}
        opts={{ fit: false, bannerSize: query.get('size') ?? 'og', frame: query.has('frame') ? Number(query.get('frame')) : undefined }}
      />
    </div>
  );
}
