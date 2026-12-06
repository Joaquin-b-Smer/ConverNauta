import {
  ConversionOptions,
  FormatOption,
  MediaCategory,
  OutputFormat,
  SmartPreset,
} from '../types/media';

export const IMAGE_FORMATS: FormatOption[] = [
  { id: 'webp', label: 'WebP', ext: 'webp', mime: 'image/webp', group: 'image', badge: 'Web' },
  { id: 'jpg', label: 'JPG', ext: 'jpg', mime: 'image/jpeg', group: 'image' },
  { id: 'png', label: 'PNG', ext: 'png', mime: 'image/png', group: 'image' },
  { id: 'avif', label: 'AVIF', ext: 'avif', mime: 'image/avif', group: 'image', badge: 'Ultra' },
  { id: 'gif', label: 'GIF', ext: 'gif', mime: 'image/gif', group: 'image' },
  { id: 'bmp', label: 'BMP', ext: 'bmp', mime: 'image/bmp', group: 'image' },
  { id: 'ico', label: 'ICO', ext: 'ico', mime: 'image/x-icon', group: 'image', badge: 'Icon' },
];

export const VIDEO_FORMATS: FormatOption[] = [
  { id: 'mp4', label: 'MP4', ext: 'mp4', mime: 'video/mp4', group: 'video', badge: 'H.264' },
  { id: 'webm', label: 'WebM', ext: 'webm', mime: 'video/webm', group: 'video', badge: 'Web' },
  { id: 'mov', label: 'MOV', ext: 'mov', mime: 'video/quicktime', group: 'video' },
  { id: 'gif', label: 'GIF', ext: 'gif', mime: 'image/gif', group: 'image', badge: 'Anim', crossMedia: true },
  { id: 'mp3', label: 'MP3', ext: 'mp3', mime: 'audio/mpeg', group: 'audio', badge: 'Audio', crossMedia: true },
  { id: 'wav', label: 'WAV', ext: 'wav', mime: 'audio/wav', group: 'audio', badge: 'Audio', crossMedia: true },
  { id: 'ogg', label: 'OGG', ext: 'ogg', mime: 'audio/ogg', group: 'audio', badge: 'Audio', crossMedia: true },
];

export const AUDIO_FORMATS: FormatOption[] = [
  { id: 'mp3', label: 'MP3', ext: 'mp3', mime: 'audio/mpeg', group: 'audio', badge: 'Universal' },
  { id: 'wav', label: 'WAV', ext: 'wav', mime: 'audio/wav', group: 'audio', badge: 'Lossless' },
  { id: 'ogg', label: 'OGG', ext: 'ogg', mime: 'audio/ogg', group: 'audio' },
  { id: 'm4a', label: 'M4A', ext: 'm4a', mime: 'audio/mp4', group: 'audio', badge: 'AAC' },
  { id: 'flac', label: 'FLAC', ext: 'flac', mime: 'audio/flac', group: 'audio', badge: 'Hi-Fi' },
  { id: 'opus', label: 'OPUS', ext: 'opus', mime: 'audio/opus', group: 'audio', badge: 'Voice' },
];

export function getFormatsForCategory(category: MediaCategory): FormatOption[] {
  switch (category) {
    case 'image':
      return IMAGE_FORMATS;
    case 'video':
      return VIDEO_FORMATS;
    case 'audio':
      return AUDIO_FORMATS;
    default:
      return IMAGE_FORMATS;
  }
}

export function getFormatMeta(format: OutputFormat): FormatOption {
  const all = [...IMAGE_FORMATS, ...VIDEO_FORMATS, ...AUDIO_FORMATS];
  return all.find((f) => f.id === format) ?? IMAGE_FORMATS[0];
}

export const SMART_PRESETS: SmartPreset[] = [
  // Image presets
  {
    id: 'img-heic-jpg',
    category: 'image',
    icon: 'smartphone',
    name: {
      es: 'HEIC de iPhone a JPG',
      en: 'iPhone HEIC to JPG',
    },
    shortDesc: {
      es: 'Convierte fotos .HEIC/.HEIF de iPhone o iPad a JPG universal sin subirlas a la nube.',
      en: 'Convert iPhone or iPad .HEIC/.HEIF photos into universal JPG with zero cloud uploads.',
    },
    chips: {
      es: ['HEIC → JPG', '100% Local'],
      en: ['HEIC → JPG', '100% Local'],
    },
    options: {
      targetFormat: 'jpg',
      quality: 90,
      maxWidth: null,
      squareCrop: false,
      stripMetadata: true,
    },
  },
  {
    id: 'img-web-opt',
    category: 'image',
    icon: 'globe',
    name: {
      es: 'Optimizar para Web (WebP)',
      en: 'Optimize for Web (WebP)',
    },
    shortDesc: {
      es: 'Reduce hasta 80% el peso manteniendo nitidez, sin metadatos EXIF.',
      en: 'Cut file size up to 80% while keeping sharpness, EXIF stripped.',
    },
    chips: {
      es: ['WebP 82%', 'Sin EXIF'],
      en: ['WebP 82%', 'No EXIF'],
    },
    options: {
      targetFormat: 'webp',
      quality: 82,
      maxWidth: 1920,
      squareCrop: false,
      stripMetadata: true,
    },
  },
  {
    id: 'img-jpg-universal',
    category: 'image',
    icon: 'image',
    name: {
      es: 'JPG Universal Compatible',
      en: 'Universal Compatible JPG',
    },
    shortDesc: {
      es: 'Convierte PNG, WebP o AVIF a JPG liviano aceptado en cualquier plataforma.',
      en: 'Convert PNG, WebP or AVIF into lightweight JPG accepted everywhere.',
    },
    chips: {
      es: ['JPG 88%', 'Alta compatibilidad'],
      en: ['JPG 88%', 'Max compatibility'],
    },
    options: {
      targetFormat: 'jpg',
      quality: 88,
      maxWidth: null,
      squareCrop: false,
      stripMetadata: true,
    },
  },
  {
    id: 'img-whatsapp-sticker',
    category: 'image',
    icon: 'sticker',
    name: {
      es: 'Sticker de WhatsApp',
      en: 'WhatsApp Sticker',
    },
    shortDesc: {
      es: 'Ajusta automáticamente a 512×512 en WebP transparente listo para stickers.',
      en: 'Auto-fits to 512×512 transparent WebP ready for stickers.',
    },
    chips: {
      es: ['512×512 px', 'WebP ligero'],
      en: ['512×512 px', 'Light WebP'],
    },
    options: {
      targetFormat: 'webp',
      quality: 80,
      maxWidth: 512,
      squareCrop: true,
      stripMetadata: true,
    },
  },
  {
    id: 'img-favicon',
    category: 'image',
    icon: 'sparkles',
    name: {
      es: 'Icono / Favicon (.ICO)',
      en: 'Icon / Favicon (.ICO)',
    },
    shortDesc: {
      es: 'Genera un archivo .ico cuadrado de 256×256 al instante desde cualquier imagen.',
      en: 'Instantly generate a square 256×256 .ico file from any image.',
    },
    chips: {
      es: ['256×256 px', 'Formato .ICO'],
      en: ['256×256 px', '.ICO format'],
    },
    options: {
      targetFormat: 'ico',
      quality: 95,
      maxWidth: 256,
      squareCrop: true,
      stripMetadata: true,
    },
  },
  // Video presets
  {
    id: 'vid-whatsapp',
    category: 'video',
    icon: 'message-circle',
    name: {
      es: 'Video para WhatsApp (< 16 MB)',
      en: 'Video for WhatsApp (< 16 MB)',
    },
    shortDesc: {
      es: 'Comprime tu video a MP4 H.264 calculando el bitrate ideal para enviarlo sin cortes.',
      en: 'Compress video to MP4 H.264 calculating ideal bitrate for instant sharing.',
    },
    chips: {
      es: ['MP4 H.264', 'Máx. 16 MB'],
      en: ['MP4 H.264', 'Max 16 MB'],
    },
    options: {
      targetFormat: 'mp4',
      videoResolution: '720',
      targetSizeMB: 15,
      audioBitrate: '128k',
      quality: 78,
    },
  },
  {
    id: 'vid-discord',
    category: 'video',
    icon: 'gamepad-2',
    name: {
      es: 'Clip para Discord (< 10 MB)',
      en: 'Clip for Discord (< 10 MB)',
    },
    shortDesc: {
      es: 'Ajusta el peso automáticamente debajo del límite gratuito de Discord.',
      en: 'Automatically shrinks video below Discord’s free upload limit.',
    },
    chips: {
      es: ['MP4 720p', 'Máx. 9.5 MB'],
      en: ['MP4 720p', 'Max 9.5 MB'],
    },
    options: {
      targetFormat: 'mp4',
      videoResolution: '720',
      targetSizeMB: 9.5,
      audioBitrate: '96k',
      quality: 75,
    },
  },
  {
    id: 'vid-to-mp3',
    category: 'video',
    icon: 'music',
    name: {
      es: 'Extraer Audio de Video (MP3)',
      en: 'Extract Audio from Video (MP3)',
    },
    shortDesc: {
      es: 'Convierte MP4, WebM o MOV en un archivo MP3 limpio con recorte opcional.',
      en: 'Turn MP4, WebM or MOV into a crisp MP3 track with optional trim.',
    },
    chips: {
      es: ['Video → MP3', '192 kbps'],
      en: ['Video → MP3', '192 kbps'],
    },
    options: {
      targetFormat: 'mp3',
      audioBitrate: '192k',
      audioMono: false,
      targetSizeMB: null,
    },
  },
  {
    id: 'vid-to-gif',
    category: 'video',
    icon: 'film',
    name: {
      es: 'Video a GIF Animado',
      en: 'Video to Animated GIF',
    },
    shortDesc: {
      es: 'Crea GIFs nítidos con paleta optimizada y control de FPS y recorte.',
      en: 'Create crisp animated GIFs with optimized palette, FPS & trim controls.',
    },
    chips: {
      es: ['Paleta HD', '12 FPS'],
      en: ['HD Palette', '12 FPS'],
    },
    options: {
      targetFormat: 'gif',
      videoResolution: '480',
      gifFps: 12,
      targetSizeMB: null,
    },
  },
  // Audio presets
  {
    id: 'aud-mp3-share',
    category: 'audio',
    icon: 'headphones',
    name: {
      es: 'Audio MP3 Universal',
      en: 'Universal MP3 Audio',
    },
    shortDesc: {
      es: 'Convierte WAV, OGG, FLAC o M4A a MP3 compatible con todos los reproductores.',
      en: 'Convert WAV, OGG, FLAC or M4A to MP3 compatible with every player.',
    },
    chips: {
      es: ['MP3 192k', 'Estéreo'],
      en: ['MP3 192k', 'Stereo'],
    },
    options: {
      targetFormat: 'mp3',
      audioBitrate: '192k',
      audioMono: false,
    },
  },
  {
    id: 'aud-wav-studio',
    category: 'audio',
    icon: 'audio-waveform',
    name: {
      es: 'WAV Calidad Estudio',
      en: 'Studio Quality WAV',
    },
    shortDesc: {
      es: 'Exportación PCM sin pérdida súper rápida directamente con WebAudio local.',
      en: 'Ultra-fast lossless PCM export powered directly by local WebAudio.',
    },
    chips: {
      es: ['PCM 16-bit', 'Sin pérdida'],
      en: ['PCM 16-bit', 'Lossless'],
    },
    options: {
      targetFormat: 'wav',
      audioBitrate: '320k',
      audioMono: false,
    },
  },
  {
    id: 'aud-voice-light',
    category: 'audio',
    icon: 'mic',
    name: {
      es: 'Voz / Podcast Ultra Liviano',
      en: 'Ultra-Light Voice / Podcast',
    },
    shortDesc: {
      es: 'Ideal para notas de voz, entrevistas y grabaciones largas en archivo mínimo.',
      en: 'Ideal for voice notes, interviews and long recordings in minimal size.',
    },
    chips: {
      es: ['MP3 96k', 'Mono ligero'],
      en: ['MP3 96k', 'Light Mono'],
    },
    options: {
      targetFormat: 'mp3',
      audioBitrate: '96k',
      audioMono: true,
    },
  },
  {
    id: 'vid-webm-web',
    category: 'video',
    icon: 'clapperboard',
    name: {
      es: 'Video Optimizado WebM',
      en: 'Web-Optimized WebM Video',
    },
    shortDesc: {
      es: 'Formato moderno y ligero ideal para incrustar en sitios web y portfolios.',
      en: 'Modern lightweight format ideal for embedding on websites & portfolios.',
    },
    chips: {
      es: ['WebM 720p', 'Listo para web'],
      en: ['WebM 720p', 'Web-ready'],
    },
    options: {
      targetFormat: 'webm',
      videoResolution: '720',
      targetSizeMB: null,
      quality: 80,
      audioBitrate: '128k',
    },
  },
];

export function getPresetsForCategory(category: MediaCategory): SmartPreset[] {
  return SMART_PRESETS.filter((p) => p.category === category);
}

const PREF_STORAGE_KEY = 'convernauta_last_formats_v1';

export function getSavedPreferredFormat(category: MediaCategory): OutputFormat | null {
  try {
    const raw = localStorage.getItem(PREF_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, OutputFormat>;
    return parsed[category] ?? null;
  } catch {
    return null;
  }
}

export function savePreferredFormat(category: MediaCategory, format: OutputFormat): void {
  try {
    const raw = localStorage.getItem(PREF_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, OutputFormat>) : {};
    parsed[category] = format;
    localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function buildDefaultOptions(
  category: MediaCategory,
  sourceExt: string,
  presetOverride?: SmartPreset | null
): ConversionOptions {
  const saved = getSavedPreferredFormat(category);

  let defaultTarget: OutputFormat = 'webp';
  if (category === 'image') {
    if (sourceExt === 'heic' || sourceExt === 'heif') {
      defaultTarget = 'jpg';
    } else if (saved && IMAGE_FORMATS.some((f) => f.id === saved) && saved !== sourceExt) {
      defaultTarget = saved;
    } else {
      defaultTarget = sourceExt === 'webp' ? 'jpg' : 'webp';
    }
  } else if (category === 'video') {
    if (saved && VIDEO_FORMATS.some((f) => f.id === saved)) {
      defaultTarget = saved;
    } else {
      defaultTarget = sourceExt === 'mp4' ? 'webm' : 'mp4';
    }
  } else if (category === 'audio') {
    if (saved && AUDIO_FORMATS.some((f) => f.id === saved) && saved !== sourceExt) {
      defaultTarget = saved;
    } else {
      defaultTarget = sourceExt === 'mp3' ? 'wav' : 'mp3';
    }
  }

  const base: ConversionOptions = {
    targetFormat: defaultTarget,
    quality: 85,
    maxWidth: null,
    squareCrop: false,
    stripMetadata: true,
    audioBitrate: '192k',
    audioMono: false,
    videoResolution: 'original',
    targetSizeMB: null,
    trimStart: null,
    trimEnd: null,
    gifFps: 12,
  };

  if (presetOverride && presetOverride.category === category) {
    return {
      ...base,
      ...presetOverride.options,
      activePresetId: presetOverride.id,
    };
  }

  return base;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  const val = bytes / Math.pow(k, i);
  return `${val >= 100 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2)} ${sizes[i]}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
