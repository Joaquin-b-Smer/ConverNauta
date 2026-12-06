import JSZip from 'jszip';
import { ConversionResult, MediaQueueItem } from '../types/media';
import { getFormatMeta } from './formats';
import { convertImageLocally } from './imageConverter';
import { convertAudioToWavFast, convertWithFFmpeg } from './ffmpegEngine';

function buildOutputFilename(originalName: string, targetExt: string): string {
  const dotIdx = originalName.lastIndexOf('.');
  const base = dotIdx > 0 ? originalName.slice(0, dotIdx) : originalName;
  const safeBase = base.trim() || 'convernauta_file';
  return `${safeBase}.${targetExt}`;
}

export async function convertMediaItem(
  item: MediaQueueItem,
  onProgress: (progress: number) => void,
  onStatusNote?: (note: string) => void
): Promise<ConversionResult> {
  const start = performance.now();
  const { file, detection, metadata, options } = item;
  const formatMeta = getFormatMeta(options.targetFormat);

  let blob: Blob;
  let outWidth: number | undefined;
  let outHeight: number | undefined;

  if (detection.category === 'image') {
    try {
      const res = await convertImageLocally(file, options, onProgress, detection.detectedExt);
      blob = res.blob;
      outWidth = res.width;
      outHeight = res.height;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.startsWith('CANVAS_UNSUPPORTED:')) {
        // Fallback smoothly to local FFmpeg.wasm for AVIF / GIF encoding when browser Canvas lacks encoder
        blob = await convertWithFFmpeg(
          file,
          'image',
          detection.detectedExt,
          options,
          undefined,
          onProgress,
          onStatusNote
        );
      } else {
        throw err;
      }
    }
  } else if (detection.category === 'audio' && options.targetFormat === 'wav') {
    // Try zero-WASM WebAudio WAV encoder first (super fast!)
    try {
      blob = await convertAudioToWavFast(file, options, onProgress);
    } catch {
      blob = await convertWithFFmpeg(
        file,
        'audio',
        detection.detectedExt,
        options,
        metadata.duration,
        onProgress,
        onStatusNote
      );
    }
  } else {
    // Video or Audio via local FFmpeg.wasm
    blob = await convertWithFFmpeg(
      file,
      detection.category,
      detection.detectedExt,
      options,
      metadata.duration,
      onProgress,
      onStatusNote
    );
  }

  const filename = buildOutputFilename(file.name, formatMeta.ext);
  const url = URL.createObjectURL(blob);

  return {
    blob,
    url,
    filename,
    size: blob.size,
    mime: blob.type || formatMeta.mime,
    durationMs: Math.round(performance.now() - start),
    width: outWidth,
    height: outHeight,
  };
}

export function triggerDownload(url: string, filename: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function downloadAllAsZip(items: MediaQueueItem[]): Promise<void> {
  const completed = items.filter((item) => item.status === 'done' && item.result);
  if (completed.length === 0) return;

  const zip = new JSZip();
  const usedNames = new Map<string, number>();

  for (const item of completed) {
    if (!item.result) continue;
    let name = item.result.filename;
    const count = usedNames.get(name) ?? 0;
    if (count > 0) {
      const dot = name.lastIndexOf('.');
      const stem = dot > 0 ? name.slice(0, dot) : name;
      const ext = dot > 0 ? name.slice(dot) : '';
      name = `${stem}_${count + 1}${ext}`;
    }
    usedNames.set(item.result.filename, count + 1);
    zip.file(name, item.result.blob);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(zipBlob);
  triggerDownload(url, `ConverNauta_batch_${completed.length}.zip`);
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
