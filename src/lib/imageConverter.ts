import { ConversionOptions, ImageOutputFormat } from '../types/media';
import { decodeHeicToBlob, isHeicFile } from './heicDecoder';

/**
 * Encodes an ImageData buffer directly into a 24-bit Windows BMP Blob.
 */
function encodeBmp(imageData: ImageData): Blob {
  const { width, height, data } = imageData;
  const rowSize = Math.floor((24 * width + 31) / 32) * 4;
  const pixelArraySize = rowSize * height;
  const fileSize = 54 + pixelArraySize;
  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);

  // BITMAPFILEHEADER
  view.setUint8(0, 0x42); // 'B'
  view.setUint8(1, 0x4d); // 'M'
  view.setUint32(2, fileSize, true);
  view.setUint32(6, 0, true);
  view.setUint32(10, 54, true);

  // BITMAPINFOHEADER
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true); // bottom-up
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(30, 0, true);
  view.setUint32(34, pixelArraySize, true);
  view.setInt32(38, 2835, true);
  view.setInt32(42, 2835, true);
  view.setUint32(46, 0, true);
  view.setUint32(50, 0, true);

  const out = new Uint8Array(buffer, 54);
  for (let y = 0; y < height; y++) {
    const srcY = height - 1 - y;
    const rowOffset = y * rowSize;
    for (let x = 0; x < width; x++) {
      const idx = (srcY * width + x) * 4;
      const a = data[idx + 3] / 255;
      // Blend alpha onto white background
      const r = Math.round(data[idx] * a + 255 * (1 - a));
      const g = Math.round(data[idx + 1] * a + 255 * (1 - a));
      const b = Math.round(data[idx + 2] * a + 255 * (1 - a));
      out[rowOffset + x * 3] = b;
      out[rowOffset + x * 3 + 1] = g;
      out[rowOffset + x * 3 + 2] = r;
    }
  }

  return new Blob([buffer], { type: 'image/bmp' });
}

/**
 * Wraps a PNG Blob (<= 256x256) in a valid Windows ICO container.
 */
async function wrapPngAsIco(pngBlob: Blob, width: number, height: number): Promise<Blob> {
  const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
  const headerSize = 6 + 16;
  const buffer = new ArrayBuffer(headerSize + pngBytes.length);
  const view = new DataView(buffer);

  // ICONDIR
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type 1 = ICO
  view.setUint16(4, 1, true); // count = 1

  // ICONDIRENTRY
  view.setUint8(6, width >= 256 ? 0 : width);
  view.setUint8(7, height >= 256 ? 0 : height);
  view.setUint8(8, 0); // palette
  view.setUint8(9, 0); // reserved
  view.setUint16(10, 1, true); // color planes
  view.setUint16(12, 32, true); // bits per pixel
  view.setUint32(14, pngBytes.length, true);
  view.setUint32(18, headerSize, true);

  new Uint8Array(buffer, headerSize).set(pngBytes);
  return new Blob([buffer], { type: 'image/x-icon' });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

async function loadImageElement(source: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(source);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not decode image in browser'));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export interface ImageConvertResult {
  blob: Blob;
  width: number;
  height: number;
  usedFallback?: boolean;
}

/**
 * Converts images locally in milliseconds using HTML5 Canvas (with lazy HEIC decoding for iPhone photos).
 * Naturally strips EXIF/GPS metadata when re-encoded.
 */
export async function convertImageLocally(
  file: File,
  options: ConversionOptions,
  onProgress?: (p: number) => void,
  detectedExt?: string
): Promise<ImageConvertResult> {
  onProgress?.(10);
  let sourceBlob: Blob = file;

  if (isHeicFile(file, detectedExt)) {
    onProgress?.(20);
    sourceBlob = await decodeHeicToBlob(file, 'image/png', 1);
  }

  onProgress?.(30);
  const img = await loadImageElement(sourceBlob);
  onProgress?.(45);

  const format = options.targetFormat as ImageOutputFormat;
  const srcW = img.naturalWidth || 512;
  const srcH = img.naturalHeight || 512;

  let targetW = srcW;
  let targetH = srcH;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (options.squareCrop || format === 'ico') {
    const side = Math.min(srcW, srcH);
    sx = Math.floor((srcW - side) / 2);
    sy = Math.floor((srcH - side) / 2);
    sw = side;
    sh = side;
    const desired = format === 'ico' ? Math.min(options.maxWidth ?? 256, 256) : options.maxWidth ?? side;
    targetW = desired;
    targetH = desired;
  } else if (options.maxWidth && srcW > options.maxWidth) {
    const ratio = options.maxWidth / srcW;
    targetW = options.maxWidth;
    targetH = Math.max(1, Math.round(srcH * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // JPG and BMP don't support transparency; fill with crisp white
  if (format === 'jpg' || format === 'bmp') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
  onProgress?.(70);

  const q = Math.max(0.1, Math.min(1, options.quality / 100));

  if (format === 'bmp') {
    const imgData = ctx.getImageData(0, 0, targetW, targetH);
    const blob = encodeBmp(imgData);
    onProgress?.(100);
    return { blob, width: targetW, height: targetH };
  }

  if (format === 'ico') {
    const pngBlob = await canvasToBlob(canvas, 'image/png');
    if (!pngBlob) throw new Error('Failed to encode ICO');
    const icoBlob = await wrapPngAsIco(pngBlob, targetW, targetH);
    onProgress?.(100);
    return { blob: icoBlob, width: targetW, height: targetH };
  }

  const mimeMap: Record<string, string> = {
    webp: 'image/webp',
    jpg: 'image/jpeg',
    png: 'image/png',
    avif: 'image/avif',
    gif: 'image/gif',
  };

  const targetMime = mimeMap[format] || 'image/webp';
  const blob = await canvasToBlob(canvas, targetMime, format === 'png' ? undefined : q);

  // Verify the browser actually encoded the requested MIME (e.g. Safari/older browsers may fall back to image/png for avif/gif)
  if (blob && blob.type === targetMime) {
    onProgress?.(100);
    return { blob, width: targetW, height: targetH };
  }

  // Signal caller to use FFmpeg fallback for formats the browser Canvas doesn't encode (e.g. GIF or AVIF)
  throw new Error(`CANVAS_UNSUPPORTED:${format}`);
}
