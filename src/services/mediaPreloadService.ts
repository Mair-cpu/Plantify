export interface PreloadedVideoResult {
  src: string;
  revoke: () => void;
  timedOut: boolean;
}

/**
 * Streams a video asset into a Blob URL while reporting 0..1 download progress,
 * enforcing a maximum safety timeout so slow connections never hang the UI.
 */
export async function preloadVideoAsset(
  url: string,
  onProgress: (ratio: number) => void,
  timeoutMs = 4500,
  externalSignal?: AbortSignal,
): Promise<PreloadedVideoResult> {
  const controller = new AbortController();
  let didTimeout = false;

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  const timer = window.setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      return { src: url, revoke: () => {}, timedOut: false };
    }

    const totalBytes = Number(response.headers.get('content-length') ?? 0);
    if (!response.body) {
      const blob = await response.blob();
      onProgress(1);
      const objectUrl = URL.createObjectURL(blob);
      return {
        src: objectUrl,
        revoke: () => URL.revokeObjectURL(objectUrl),
        timedOut: false,
      };
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let receivedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value as Uint8Array<ArrayBuffer>);
        receivedBytes += value.byteLength;
        if (totalBytes > 0) {
          onProgress(Math.min(0.95, receivedBytes / totalBytes));
        }
      }
    }

    const blob = new Blob(chunks, { type: 'video/mp4' });
    onProgress(1);
    const objectUrl = URL.createObjectURL(blob);
    return {
      src: objectUrl,
      revoke: () => URL.revokeObjectURL(objectUrl),
      timedOut: false,
    };
  } catch {
    return { src: url, revoke: () => {}, timedOut: didTimeout };
  } finally {
    window.clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}
