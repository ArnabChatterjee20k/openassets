// Pixel widgets → PNG and MP4/WebM in the browser. The picture is a canvas that
// repaints for any held time; the type over it doesn't move, so it is rasterised
// once and composited on every frame.
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { toCanvas } from 'html-to-image';
import type { AssetModule } from '@/lib/types';
import { WIDGET_FPS, WidgetStage } from '@/kit/dither';
import { encodeFrames } from './encode';

const SCALE = 2;

async function mountWidget(mod: AssetModule, params: Record<string, unknown>) {
  const { width, height, loop } = mod.widget!;
  const host = document.createElement('div');
  // Clipped, not off-screen on the node itself: html-to-image copies its computed style.
  host.style.cssText = 'position:fixed;left:-99999px;top:0;';
  document.body.appendChild(host);
  const root = createRoot(host);
  const Comp = mod.default;
  const seek = (time: number) =>
    flushSync(() =>
      root.render(
        <WidgetStage.Provider value={{ time, playing: false, interactive: false }}>
          <Comp {...params} />
        </WidgetStage.Provider>,
      ),
    );
  const dispose = () => {
    root.unmount();
    host.remove();
  };
  try {
    seek(0);
    await document.fonts.ready;
    const node = host.querySelector<HTMLElement>('[data-pixel-widget]')!;
    const picture = node.querySelector('canvas')!;
    const type = await toCanvas(node, { pixelRatio: SCALE, filter: (n) => n !== picture });
    const draw = (time: number, canvas: HTMLCanvasElement, background?: string) => {
      seek(time);
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (background) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
      ctx.drawImage(type, 0, 0, canvas.width, canvas.height);
    };
    return { width: width * SCALE, height: height * SCALE, loop, draw, dispose };
  } catch (e) {
    dispose();
    throw e;
  }
}

export async function widgetPng(mod: AssetModule, params: Record<string, unknown>): Promise<Blob> {
  const w = await mountWidget(mod, params);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = w.width;
    canvas.height = w.height;
    w.draw(0, canvas);
    return await new Promise((res) => canvas.toBlob((b) => res(b!), 'image/png'));
  } finally {
    w.dispose();
  }
}

export async function widgetLoop(mod: AssetModule, params: Record<string, unknown>, onProgress?: (p: number) => void) {
  const w = await mountWidget(mod, params);
  try {
    // Video has no alpha, so an unframed card's corners take the backdrop colour.
    return await encodeFrames({
      width: w.width,
      height: w.height,
      fps: WIDGET_FPS,
      frames: Math.round(w.loop * WIDGET_FPS),
      onProgress,
      draw: (i, canvas) => w.draw(i / WIDGET_FPS, canvas, String(params.backdrop)),
    });
  } finally {
    w.dispose();
  }
}
