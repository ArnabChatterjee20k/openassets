// Pick mode: another page shows OpenAssets in a frame as `?pick=<its origin>` and gets
// the exported file in a message, instead of the browser downloading it.
const params = new URLSearchParams(window.location.search);

function parentOrigin(): string | null {
  if (window.parent === window) return null;
  try {
    const url = new URL(params.get('pick') ?? '');
    return /^https?:$/.test(url.protocol) ? url.origin : null;
  } catch {
    return null;
  }
}

/** The origin of the page that is picking an asset, or null on the normal site. */
export const pickingFor = parentOrigin();

/** Only what a page can show: no 3D files, props or copy buttons. */
export const canPick = (label: string) => !/^(GLB|props\.json|Copy )/.test(label);

/** `file` is a Blob or, for banners, a data URL. */
export async function sendPick(file: Blob | string, filename: string, asset: { id: string; name: string }) {
  const blob = typeof file === 'string' ? await (await fetch(file)).blob() : file;
  window.parent.postMessage({ type: 'openassets:pick', blob, filename, ...asset }, pickingFor!);
}
