import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { ConversionOptions, MediaCategory } from '../types/media';
import { getFormatMeta } from './formats';

let ffmpegInstance: FFmpeg | null = null;
let loadPromise: Promise<FFmpeg> | null = null;

async function getFFmpeg(onStatus?: (note: string) => void): Promise<FFmpeg> {
  if (ffmpegInstance && ffmpegInstance.loaded) return ffmpegInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const ff = new FFmpeg();
    onStatus?.('loading-engine');

    const cdnSources = [
      'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm',
      'https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm',
    ];

    let lastError: unknown = null;
    for (const base of cdnSources) {
      try {
        const coreURL = await toBlobURL(`${base}/ffmpeg-core.js`, 'text/javascript');
        const wasmURL = await toBlobURL(`${base}/ffmpeg-core.wasm`, 'application/wasm');
        await ff.load({ coreURL, wasmURL });
        ffmpegInstance = ff;
        return ff;
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError ?? new Error('Failed to load FFmpeg core');
  })();

  try {
    return await loadPromise;
  } catch (err) {
    loadPromise = null;
    throw err;
  }
}

/**
 * Fast zero-WASM WAV encoder using browser WebAudio API (great for Audio -> WAV!).
 */
export async function convertAudioToWavFast(
  file: File,
  options: ConversionOptions,
  onProgress?: (p: number) => void
): Promise<Blob> {
  onProgress?.(20);
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    onProgress?.(55);

    const sampleRate = decoded.sampleRate;
    const totalDuration = decoded.duration;
    const startSec = Math.max(0, options.trimStart ?? 0);
    const endSec = options.trimEnd && options.trimEnd > startSec ? Math.min(totalDuration, options.trimEnd) : totalDuration;

    const startSample = Math.floor(startSec * sampleRate);
    const endSample = Math.max(startSample + 1, Math.floor(endSec * sampleRate));
    const frameCount = endSample - startSample;

    const numChannels = options.audioMono ? 1 : Math.min(2, decoded.numberOfChannels);
    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;
    const dataSize = frameCount * blockAlign;

    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    const writeStr = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);

    const channels: Float32Array[] = [];
    for (let c = 0; c < decoded.numberOfChannels; c++) {
      channels.push(decoded.getChannelData(c));
    }

    let offset = 44;
    for (let i = startSample; i < endSample; i++) {
      if (numChannels === 1) {
        let sum = 0;
        for (let c = 0; c < channels.length; c++) sum += channels[c][i] || 0;
        const sample = Math.max(-1, Math.min(1, sum / channels.length));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      } else {
        for (let c = 0; c < numChannels; c++) {
          const sample = Math.max(-1, Math.min(1, channels[c]?.[i] || 0));
          view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
          offset += 2;
        }
      }
    }

    onProgress?.(100);
    return new Blob([buffer], { type: 'audio/wav' });
  } finally {
    await ctx.close();
  }
}

export async function convertWithFFmpeg(
  file: File,
  sourceCategory: MediaCategory,
  sourceExt: string,
  options: ConversionOptions,
  durationSec: number | undefined,
  onProgress?: (p: number) => void,
  onStatus?: (note: string) => void
): Promise<Blob> {
  const ff = await getFFmpeg(onStatus);
  onStatus?.('processing');

  const uid = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const inName = `in_${uid}.${sourceExt || 'bin'}`;
  const formatMeta = getFormatMeta(options.targetFormat);
  const outName = `out_${uid}.${formatMeta.ext}`;

  const progressHandler = ({ progress }: { progress: number }) => {
    if (Number.isFinite(progress)) {
      const pct = Math.max(5, Math.min(98, Math.round(progress * 100)));
      onProgress?.(pct);
    }
  };

  ff.on('progress', progressHandler);

  try {
    onProgress?.(8);
    await ff.writeFile(inName, await fetchFile(file));

    const args: string[] = [];

    // Trim start (before -i for fast seek)
    if (options.trimStart !== null && options.trimStart > 0) {
      args.push('-ss', String(options.trimStart));
    }

    args.push('-i', inName);

    // Trim duration
    if (options.trimEnd !== null && options.trimEnd > (options.trimStart ?? 0)) {
      const segDur = options.trimEnd - (options.trimStart ?? 0);
      args.push('-t', String(segDur));
    }

    const effectiveDur =
      options.trimEnd && options.trimEnd > (options.trimStart ?? 0)
        ? options.trimEnd - (options.trimStart ?? 0)
        : durationSec || 30;

    const target = options.targetFormat;

    if (sourceCategory === 'image') {
      // Image fallback via FFmpeg (e.g. GIF, AVIF, etc.)
      if (options.maxWidth) {
        args.push('-vf', `scale='min(${options.maxWidth},iw)':-2`);
      }
      if (target === 'gif') {
        args.push('-vf', 'split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse');
      }
      args.push('-y', outName);
    } else if (formatMeta.group === 'audio') {
      // Audio output (either from Audio or extracted from Video)
      args.push('-vn'); // drop video stream
      if (options.audioMono) {
        args.push('-ac', '1');
      }

      if (target === 'mp3') {
        args.push('-c:a', 'libmp3lame', '-b:a', options.audioBitrate || '192k');
      } else if (target === 'wav') {
        args.push('-c:a', 'pcm_s16le');
      } else if (target === 'ogg') {
        args.push('-c:a', 'libvorbis', '-b:a', options.audioBitrate || '160k');
      } else if (target === 'm4a') {
        args.push('-c:a', 'aac', '-b:a', options.audioBitrate || '192k');
      } else if (target === 'flac') {
        args.push('-c:a', 'flac');
      } else if (target === 'opus') {
        args.push('-c:a', 'libopus', '-b:a', options.audioBitrate || '128k');
      }
      args.push('-y', outName);
    } else if (target === 'gif') {
      // Video -> Animated GIF with palettegen
      const fps = options.gifFps || 12;
      const scaleW = options.videoResolution === '480' ? 480 : options.videoResolution === '720' ? 720 : 540;
      args.push(
        '-vf',
        `fps=${fps},scale=${scaleW}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer`
      );
      args.push('-loop', '0', '-y', outName);
    } else {
      // Video -> Video (MP4, WebM, MOV)
      const filters: string[] = [];
      if (options.videoResolution !== 'original') {
        const h = Number(options.videoResolution);
        filters.push(`scale=-2:'min(${h},ih)'`);
      } else {
        // Ensure even dimensions for H.264 compatibility
        filters.push('scale=trunc(iw/2)*2:trunc(ih/2)*2');
      }

      if (filters.length > 0) {
        args.push('-vf', filters.join(','));
      }

      const audioKbps = parseInt(options.audioBitrate || '128k', 10) || 128;

      if (target === 'webm') {
        args.push('-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '4');
        if (options.targetSizeMB && options.targetSizeMB > 0) {
          const totalKbps = (options.targetSizeMB * 8192) / Math.max(1, effectiveDur);
          const videoKbps = Math.max(180, Math.floor(totalKbps - audioKbps));
          args.push('-b:v', `${videoKbps}k`);
        } else {
          const crf = Math.round(45 - (options.quality / 100) * 30);
          args.push('-crf', String(Math.max(15, Math.min(45, crf))), '-b:v', '0');
        }
        args.push('-c:a', 'libvorbis', '-b:a', `${audioKbps}k`);
      } else {
        // MP4 / MOV (H.264 + AAC)
        args.push('-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p');
        if (options.targetSizeMB && options.targetSizeMB > 0) {
          const totalKbps = (options.targetSizeMB * 8192) / Math.max(1, effectiveDur);
          const videoKbps = Math.max(180, Math.floor(totalKbps - audioKbps));
          args.push('-b:v', `${videoKbps}k`, '-maxrate', `${Math.round(videoKbps * 1.2)}k`, '-bufsize', `${videoKbps * 2}k`);
        } else {
          const crf = Math.round(35 - (options.quality / 100) * 17); // quality 85 -> ~21, 50 -> 26
          args.push('-crf', String(Math.max(18, Math.min(35, crf))));
        }
        args.push('-c:a', 'aac', '-b:a', `${audioKbps}k`);
        if (options.audioMono) args.push('-ac', '1');
        if (target === 'mp4') {
          args.push('-movflags', '+faststart');
        }
      }

      args.push('-y', outName);
    }

    const exitCode = await ff.exec(args);
    if (exitCode !== 0) {
      throw new Error(`FFmpeg conversion failed (code ${exitCode})`);
    }

    const data = await ff.readFile(outName);
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data);
    onProgress?.(100);
    return new Blob([bytes.buffer], { type: formatMeta.mime });
  } finally {
    ff.off('progress', progressHandler);
    await ff.deleteFile(inName).catch(() => {});
    await ff.deleteFile(outName).catch(() => {});
  }
}
