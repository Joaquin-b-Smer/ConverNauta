export type Language = 'es' | 'en';
export type Theme = 'dark' | 'light';

export type MediaCategory = 'image' | 'video' | 'audio' | 'unknown';

export type ImageOutputFormat = 'webp' | 'jpg' | 'png' | 'avif' | 'gif' | 'bmp' | 'ico';
export type VideoOutputFormat = 'mp4' | 'webm' | 'mov' | 'gif' | 'mp3' | 'wav' | 'ogg';
export type AudioOutputFormat = 'mp3' | 'wav' | 'ogg' | 'm4a' | 'flac' | 'opus';

export type OutputFormat = ImageOutputFormat | VideoOutputFormat | AudioOutputFormat;

export interface FormatOption {
  id: OutputFormat;
  label: string;
  ext: string;
  mime: string;
  group: 'image' | 'video' | 'audio';
  badge?: string;
  crossMedia?: boolean;
}

export interface DetectedFileInfo {
  category: MediaCategory;
  detectedFormat: string; // e.g., 'PNG', 'MP4', 'MP3', 'WEBP'
  detectedExt: string;
  mimeType: string;
  detectedBy: 'magic-bytes' | 'mime' | 'extension';
  extensionMismatch: boolean;
}

export interface MediaMetadata {
  width?: number;
  height?: number;
  duration?: number; // seconds
  hasAlpha?: boolean;
  previewUrl?: string;
}

export interface ConversionOptions {
  targetFormat: OutputFormat;
  quality: number; // 1 - 100 (for image/video quality)
  maxWidth: number | null; // null = original
  squareCrop?: boolean; // for WhatsApp sticker / Favicon
  stripMetadata: boolean;
  audioBitrate: string; // '96k' | '128k' | '192k' | '320k'
  audioMono: boolean;
  videoResolution: 'original' | '1080' | '720' | '480';
  targetSizeMB: number | null; // e.g. 16 for WhatsApp, 10 for Discord
  trimStart: number | null;
  trimEnd: number | null;
  gifFps: number;
  activePresetId?: string;
}

export type ItemStatus = 'ready' | 'converting' | 'done' | 'error';

export interface ConversionResult {
  blob: Blob;
  url: string;
  filename: string;
  size: number;
  mime: string;
  durationMs: number;
  width?: number;
  height?: number;
}

export interface MediaQueueItem {
  id: string;
  file: File;
  detection: DetectedFileInfo;
  metadata: MediaMetadata;
  options: ConversionOptions;
  status: ItemStatus;
  progress: number; // 0-100
  statusNote?: string;
  result?: ConversionResult;
  error?: string;
}

export interface SmartPreset {
  id: string;
  category: MediaCategory;
  icon: string;
  name: Record<Language, string>;
  shortDesc: Record<Language, string>;
  chips: Record<Language, [string, string]>;
  options: Partial<ConversionOptions>;
}
