/**
 * Lazy-loaded local HEIC/HEIF decoder (zero initial bundle overhead).
 */
export function isHeicFile(file: File, detectedExt?: string): boolean {
  const ext = (detectedExt || file.name.split('.').pop() || '').toLowerCase();
  const mime = (file.type || '').toLowerCase();
  return (
    ext === 'heic' ||
    ext === 'heif' ||
    mime === 'image/heic' ||
    mime === 'image/heif' ||
    mime === 'image/heic-sequence'
  );
}

export async function decodeHeicToBlob(
  file: File,
  toType: 'image/png' | 'image/jpeg' = 'image/png',
  quality = 0.92
): Promise<Blob> {
  const mod = await import('heic2any');
  const heic2any = mod.default;
  const output = await heic2any({
    blob: file,
    toType,
    quality,
  });
  return Array.isArray(output) ? output[0] : output;
}
