import { DetectedFileInfo, MediaCategory, MediaMetadata } from '../types/media';
import { decodeHeicToBlob, isHeicFile } from './heicDecoder';

function matchesBytes(bytes: Uint8Array, pattern: number[], offset = 0): boolean {
  if (bytes.length < offset + pattern.length) return false;
  for (let i = 0; i < pattern.length; i++) {
    if (bytes[offset + i] !== pattern[i]) return false;
  }
  return true;
}

function readAscii(bytes: Uint8Array, start: number, length: number): string {
  let out = '';
  const end = Math.min(bytes.length, start + length);
  for (let i = start; i < end; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

function getFileExtension(name: string): string {
  const parts = name.toLowerCase().split('.');
  return parts.length > 1 ? parts.pop() || '' : '';
}

const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'ico', 'avif', 'svg', 'heic', 'heif', 'tiff', 'tif']);
const VIDEO_EXTS = new Set(['mp4', 'webm', 'mov', 'mkv', 'avi', 'm4v', 'ogv', '3gp', 'flv', 'wmv']);
const AUDIO_EXTS = new Set(['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac', 'opus', 'wma', 'aiff']);

/**
 * Inspects real file header (Magic Bytes) first, falling back to MIME and extension.
 */
export async function detectMediaFile(file: File): Promise<DetectedFileInfo> {
  const rawExt = getFileExtension(file.name);
  const normalizedExt = rawExt === 'jpeg' ? 'jpg' : rawExt;

  let bytes = new Uint8Array(0);
  try {
    const buffer = await file.slice(0, 64).arrayBuffer();
    bytes = new Uint8Array(buffer);
  } catch {
    // Fallback if unreadable
  }

  let detected: { category: MediaCategory; format: string; ext: string; mime: string } | null = null;

  // --- IMAGE SIGNATURES ---
  if (matchesBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    detected = { category: 'image', format: 'PNG', ext: 'png', mime: 'image/png' };
  } else if (matchesBytes(bytes, [0xff, 0xd8, 0xff])) {
    detected = { category: 'image', format: 'JPG', ext: 'jpg', mime: 'image/jpeg' };
  } else if (readAscii(bytes, 0, 6) === 'GIF87a' || readAscii(bytes, 0, 6) === 'GIF89a') {
    detected = { category: 'image', format: 'GIF', ext: 'gif', mime: 'image/gif' };
  } else if (readAscii(bytes, 0, 4) === 'RIFF' && readAscii(bytes, 8, 4) === 'WEBP') {
    detected = { category: 'image', format: 'WEBP', ext: 'webp', mime: 'image/webp' };
  } else if (matchesBytes(bytes, [0x42, 0x4d])) {
    detected = { category: 'image', format: 'BMP', ext: 'bmp', mime: 'image/bmp' };
  } else if (matchesBytes(bytes, [0x00, 0x00, 0x01, 0x00])) {
    detected = { category: 'image', format: 'ICO', ext: 'ico', mime: 'image/x-icon' };
  } else if (readAscii(bytes, 4, 4) === 'ftyp') {
    // ISO Base Media File Format: AVIF, HEIC, MP4, MOV, M4A
    const brand = readAscii(bytes, 8, 4).trim();
    const compat = readAscii(bytes, 16, 20);
    if (brand === 'avif' || brand === 'avis' || compat.includes('avif')) {
      detected = { category: 'image', format: 'AVIF', ext: 'avif', mime: 'image/avif' };
    } else if (['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brand)) {
      detected = { category: 'image', format: 'HEIC', ext: 'heic', mime: 'image/heic' };
    } else if (brand === 'M4A' || brand === 'M4B' || (normalizedExt === 'm4a' && file.type.startsWith('audio/'))) {
      detected = { category: 'audio', format: 'M4A', ext: 'm4a', mime: 'audio/mp4' };
    } else if (brand === 'qt' || normalizedExt === 'mov') {
      detected = { category: 'video', format: 'MOV', ext: 'mov', mime: 'video/quicktime' };
    } else {
      detected = { category: 'video', format: 'MP4', ext: 'mp4', mime: 'video/mp4' };
    }
  } else if (readAscii(bytes, 0, 4) === 'RIFF' && readAscii(bytes, 8, 4) === 'WAVE') {
    detected = { category: 'audio', format: 'WAV', ext: 'wav', mime: 'audio/wav' };
  } else if (readAscii(bytes, 0, 4) === 'RIFF' && readAscii(bytes, 8, 4) === 'AVI ') {
    detected = { category: 'video', format: 'AVI', ext: 'avi', mime: 'video/x-msvideo' };
  } else if (matchesBytes(bytes, [0x1a, 0x45, 0xdf, 0xa3])) {
    // EBML container: WebM or MKV
    const headerText = readAscii(bytes, 0, 64).toLowerCase();
    if (headerText.includes('webm') || normalizedExt === 'webm') {
      const isAudioOnly = file.type.startsWith('audio/');
      detected = {
        category: isAudioOnly ? 'audio' : 'video',
        format: 'WEBM',
        ext: 'webm',
        mime: isAudioOnly ? 'audio/webm' : 'video/webm',
      };
    } else {
      detected = { category: 'video', format: 'MKV', ext: 'mkv', mime: 'video/x-matroska' };
    }
  } else if (readAscii(bytes, 0, 4) === 'fLaC') {
    detected = { category: 'audio', format: 'FLAC', ext: 'flac', mime: 'audio/flac' };
  } else if (readAscii(bytes, 0, 4) === 'OggS') {
    const headerText = readAscii(bytes, 0, 64);
    if (headerText.includes('OpusHead')) {
      detected = { category: 'audio', format: 'OPUS', ext: 'opus', mime: 'audio/opus' };
    } else if (headerText.includes('theora') || normalizedExt === 'ogv') {
      detected = { category: 'video', format: 'OGV', ext: 'ogv', mime: 'video/ogg' };
    } else {
      detected = { category: 'audio', format: 'OGG', ext: 'ogg', mime: 'audio/ogg' };
    }
  } else if (
    readAscii(bytes, 0, 3) === 'ID3' ||
    (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
  ) {
    if (normalizedExt === 'aac') {
      detected = { category: 'audio', format: 'AAC', ext: 'aac', mime: 'audio/aac' };
    } else {
      detected = { category: 'audio', format: 'MP3', ext: 'mp3', mime: 'audio/mpeg' };
    }
  } else {
    // Check for SVG XML text
    const textHead = readAscii(bytes, 0, 64).trimStart().toLowerCase();
    if (textHead.startsWith('<svg') || (textHead.startsWith('<?xml') && normalizedExt === 'svg')) {
      detected = { category: 'image', format: 'SVG', ext: 'svg', mime: 'image/svg+xml' };
    }
  }

  if (detected) {
    const mismatch = Boolean(normalizedExt) && normalizedExt !== detected.ext && !(normalizedExt === 'jpeg' && detected.ext === 'jpg');
    return {
      category: detected.category,
      detectedFormat: detected.format,
      detectedExt: detected.ext,
      mimeType: detected.mime,
      detectedBy: 'magic-bytes',
      extensionMismatch: mismatch,
    };
  }

  // --- MIME TYPE FALLBACK ---
  if (file.type) {
    if (file.type.startsWith('image/')) {
      const ext = file.type.split('/')[1]?.replace('jpeg', 'jpg').replace('svg+xml', 'svg') || normalizedExt || 'png';
      return {
        category: 'image',
        detectedFormat: ext.toUpperCase(),
        detectedExt: ext,
        mimeType: file.type,
        detectedBy: 'mime',
        extensionMismatch: false,
      };
    }
    if (file.type.startsWith('video/')) {
      const ext = file.type.split('/')[1]?.replace('quicktime', 'mov') || normalizedExt || 'mp4';
      return {
        category: 'video',
        detectedFormat: ext.toUpperCase(),
        detectedExt: ext,
        mimeType: file.type,
        detectedBy: 'mime',
        extensionMismatch: false,
      };
    }
    if (file.type.startsWith('audio/')) {
      const ext = file.type.split('/')[1]?.replace('mpeg', 'mp3') || normalizedExt || 'mp3';
      return {
        category: 'audio',
        detectedFormat: ext.toUpperCase(),
        detectedExt: ext,
        mimeType: file.type,
        detectedBy: 'mime',
        extensionMismatch: false,
      };
    }
  }

  // --- EXTENSION FALLBACK ---
  if (IMAGE_EXTS.has(normalizedExt)) {
    return {
      category: 'image',
      detectedFormat: normalizedExt.toUpperCase(),
      detectedExt: normalizedExt,
      mimeType: `image/${normalizedExt === 'jpg' ? 'jpeg' : normalizedExt}`,
      detectedBy: 'extension',
      extensionMismatch: false,
    };
  }
  if (VIDEO_EXTS.has(normalizedExt)) {
    return {
      category: 'video',
      detectedFormat: normalizedExt.toUpperCase(),
      detectedExt: normalizedExt,
      mimeType: `video/${normalizedExt}`,
      detectedBy: 'extension',
      extensionMismatch: false,
    };
  }
  if (AUDIO_EXTS.has(normalizedExt)) {
    return {
      category: 'audio',
      detectedFormat: normalizedExt.toUpperCase(),
      detectedExt: normalizedExt,
      mimeType: `audio/${normalizedExt}`,
      detectedBy: 'extension',
      extensionMismatch: false,
    };
  }

  return {
    category: 'unknown',
    detectedFormat: normalizedExt ? normalizedExt.toUpperCase() : 'FILE',
    detectedExt: normalizedExt || 'bin',
    mimeType: file.type || 'application/octet-stream',
    detectedBy: 'extension',
    extensionMismatch: false,
  };
}

/**
 * Extracts preview URL, dimensions, and duration locally in the browser.
 */
export async function extractMediaMetadata(
  file: File,
  category: MediaCategory,
  detectedExt?: string
): Promise<MediaMetadata> {
  if (category === 'image') {
    let previewSource: Blob = file;
    if (isHeicFile(file, detectedExt)) {
      try {
        previewSource = await decodeHeicToBlob(file, 'image/jpeg', 0.85);
      } catch {
        // Fallback to raw file if browser natively decodes HEIC (e.g. Safari)
      }
    }
    const objectUrl = URL.createObjectURL(previewSource);
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
          previewUrl: objectUrl,
        });
      };
      img.onerror = () => {
        resolve({ previewUrl: objectUrl });
      };
      img.src = objectUrl;
    });
  }

  const objectUrl = URL.createObjectURL(file);

  if (category === 'video') {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      video.playsInline = true;

      const timeout = window.setTimeout(() => {
        resolve({ previewUrl: objectUrl });
      }, 4000);

      video.onloadedmetadata = () => {
        clearTimeout(timeout);
        const width = video.videoWidth || undefined;
        const height = video.videoHeight || undefined;
        const duration = Number.isFinite(video.duration) ? video.duration : undefined;
        resolve({ width, height, duration, previewUrl: objectUrl });
      };

      video.onerror = () => {
        clearTimeout(timeout);
        resolve({ previewUrl: objectUrl });
      };

      video.src = objectUrl;
    });
  }

  if (category === 'audio') {
    return new Promise((resolve) => {
      const audio = document.createElement('audio');
      audio.preload = 'metadata';

      const timeout = window.setTimeout(() => {
        resolve({ previewUrl: objectUrl });
      }, 4000);

      audio.onloadedmetadata = () => {
        clearTimeout(timeout);
        const duration = Number.isFinite(audio.duration) ? audio.duration : undefined;
        resolve({ duration, previewUrl: objectUrl });
      };

      audio.onerror = () => {
        clearTimeout(timeout);
        resolve({ previewUrl: objectUrl });
      };

      audio.src = objectUrl;
    });
  }

  URL.revokeObjectURL(objectUrl);
  return {};
}
