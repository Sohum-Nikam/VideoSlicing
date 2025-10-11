import ffmpeg from 'fluent-ffmpeg';
import { promises as fs } from 'fs';
import path from 'path';

export interface VideoMetadata {
  duration: number;
  resolution: string;
  fps: number;
  bitrate: number;
  codec: string;
  hasAudio: boolean;
  hasVideo: boolean;
}

export interface ProcessingOptions {
  quality: 'low' | 'medium' | 'high' | 'ultra';
  threads: number;
  gpuAcceleration: boolean;
  preset: string;
  crf: number;
}

export class AdvancedFFmpegProcessor {
  private options: ProcessingOptions;

  constructor(options: Partial<ProcessingOptions> = {}) {
    this.options = {
      quality: 'high',
      threads: 4,
      gpuAcceleration: false,
      preset: 'medium',
      crf: 23,
      ...options
    };
  }

  async getVideoMetadata(filePath: string): Promise<VideoMetadata> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) {
          reject(err);
          return;
        }

        const videoStream = metadata.streams.find(s => s.codec_type === 'video');
        const audioStream = metadata.streams.find(s => s.codec_type === 'audio');

        resolve({
          duration: metadata.format.duration || 0,
          resolution: videoStream ? `${videoStream.width}x${videoStream.height}` : '1920x1080',
          fps: videoStream && videoStream.r_frame_rate ? this.parseFrameRate(videoStream.r_frame_rate) : 30,
          bitrate: metadata.format.bit_rate || 0,
          codec: videoStream?.codec_name || 'unknown',
          hasAudio: !!audioStream,
          hasVideo: !!videoStream
        });
      });
    });
  }

  async extractAudio(
    inputPath: string, 
    outputPath: string, 
    options: { sampleRate?: number; channels?: number } = {}
  ): Promise<string> {
    const { sampleRate = 16000, channels = 1 } = options;

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .audioCodec('pcm_s16le')
        .audioChannels(channels)
        .audioFrequency(sampleRate)
        .format('wav')
        .on('error', reject)
        .on('end', () => resolve(outputPath))
        .save(outputPath);
    });
  }

  async generateShortClip(
    inputPath: string,
    outputPath: string,
    startTime: number,
    duration: number,
    options: {
      includeSubtitles?: boolean;
      subtitlePath?: string;
      includeHighlights?: boolean;
      powerWord?: { word: string; startTime: number; endTime: number };
      resolution?: string;
    } = {}
  ): Promise<void> {
    const {
      includeSubtitles = false,
      subtitlePath,
      includeHighlights = false,
      powerWord,
      resolution = '1080x1920'
    } = options;

    return new Promise((resolve, reject) => {
      let command = ffmpeg(inputPath)
        .seekInput(startTime)
        .duration(duration)
        .videoCodec('libx264')
        .audioCodec('aac')
        .size(resolution)
        .outputOptions(this.getOutputOptions());

      // Add subtitle overlay
      if (includeSubtitles && subtitlePath) {
        command = command.outputOptions([
          '-vf', `subtitles=${subtitlePath}:force_style='FontName=Arial,FontSize=24,PrimaryColour=&Hffffff,OutlineColour=&H000000,Outline=2'`
        ]);
      }

      // Add power word highlighting
      if (includeHighlights && powerWord) {
        const highlightFilter = this.createHighlightFilter(powerWord, startTime);
        if (highlightFilter) {
          command = command.outputOptions(['-vf', highlightFilter]);
        }
      }

      // GPU acceleration
      if (this.options.gpuAcceleration) {
        command = command.outputOptions([
          '-hwaccel', 'cuda',
          '-c:v', 'h264_nvenc'
        ]);
      }

      command
        .on('error', reject)
        .on('end', () => resolve())
        .save(outputPath);
    });
  }

  async generateThumbnail(
    inputPath: string,
    outputPath: string,
    timestamp: number,
    options: { size?: string; quality?: number } = {}
  ): Promise<void> {
    const { size = '1280x720', quality = 90 } = options;

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .seekInput(timestamp)
        .frames(1)
        .size(size)
        .outputOptions(['-q:v', quality.toString()])
        .on('error', reject)
        .on('end', () => resolve())
        .save(outputPath);
    });
  }

  async batchProcess(
    tasks: Array<{
      inputPath: string;
      outputPath: string;
      startTime: number;
      duration: number;
      options?: any;
    }>,
    onProgress?: (completed: number, total: number) => void
  ): Promise<void> {
    const total = tasks.length;
    let completed = 0;

    for (const task of tasks) {
      try {
        await this.generateShortClip(
          task.inputPath,
          task.outputPath,
          task.startTime,
          task.duration,
          task.options
        );
        completed++;
        onProgress?.(completed, total);
      } catch (error) {
        console.error(`Failed to process task ${completed + 1}:`, error);
        throw error;
      }
    }
  }

  private getOutputOptions(): string[] {
    const qualitySettings = {
      low: { crf: 28, preset: 'fast' },
      medium: { crf: 23, preset: 'medium' },
      high: { crf: 18, preset: 'slow' },
      ultra: { crf: 15, preset: 'veryslow' }
    }[this.options.quality];

    return [
      '-preset', qualitySettings.preset,
      '-crf', qualitySettings.crf.toString(),
      '-threads', this.options.threads.toString(),
      '-movflags', '+faststart',
      '-pix_fmt', 'yuv420p',
      '-profile:v', 'high',
      '-level', '4.1'
    ];
  }

  private createHighlightFilter(
    powerWord: { word: string; startTime: number; endTime: number },
    clipStartTime: number
  ): string | null {
    const powerWordStart = powerWord.startTime - clipStartTime;
    const powerWordEnd = powerWord.endTime - clipStartTime;

    if (powerWordStart < 0 || powerWordEnd < 0) return null;

    // Create multiple highlight effects
    const effects = [
      // Glow effect
      `drawtext=text='${powerWord.word}':fontsize=48:fontcolor=0xFF00FF:box=1:boxcolor=0x000000@0.5:boxborderw=5:x=(w-text_w)/2:y=(h-text_h)/2:enable='between(t,${powerWordStart},${powerWordEnd})'`,
      // Pulse effect
      `drawbox=x=(w-200)/2:y=(h-100)/2:w=200:h=100:color=0xFF00FF@0.3:t=5:enable='between(t,${powerWordStart},${powerWordEnd})'`
    ];

    return effects.join(',');
  }

  async optimizeForSocialMedia(
    inputPath: string,
    outputPath: string,
    platform: 'tiktok' | 'instagram' | 'youtube' | 'twitter'
  ): Promise<void> {
    const platformSettings = {
      tiktok: { resolution: '1080x1920', duration: 60, fps: 30 },
      instagram: { resolution: '1080x1080', duration: 60, fps: 30 },
      youtube: { resolution: '1920x1080', duration: 60, fps: 30 },
      twitter: { resolution: '1280x720', duration: 140, fps: 30 }
    };

    const settings = platformSettings[platform];

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .size(settings.resolution)
        .fps(settings.fps)
        .duration(settings.duration)
        .videoCodec('libx264')
        .audioCodec('aac')
        .outputOptions([
          '-preset', 'fast',
          '-crf', '23',
          '-movflags', '+faststart',
          '-pix_fmt', 'yuv420p'
        ])
        .on('error', reject)
        .on('end', () => resolve())
        .save(outputPath);
    });
  }

  async createPreviewGif(
    inputPath: string,
    outputPath: string,
    startTime: number,
    duration: number,
    options: { size?: string; fps?: number } = {}
  ): Promise<void> {
    const { size = '480x270', fps = 10 } = options;

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .seekInput(startTime)
        .duration(duration)
        .size(size)
        .fps(fps)
        .outputOptions([
          '-vf', 'fps=10,scale=480:-1:flags=lanczos,palettegen',
          '-y'
        ])
        .on('error', reject)
        .on('end', () => resolve())
        .save(outputPath);
    });
  }

  private parseFrameRate(frameRate: string): number {
    if (!frameRate) return 30;
    
    // Handle fractional frame rates like "30/1" or "24000/1001"
    if (frameRate.includes('/')) {
      const [numerator, denominator] = frameRate.split('/').map(Number);
      if (!isNaN(numerator) && !isNaN(denominator) && denominator !== 0) {
        return Math.round((numerator / denominator) * 100) / 100;
      }
    }
    
    // Handle decimal frame rates like "30.000"
    const parsed = parseFloat(frameRate);
    return isNaN(parsed) ? 30 : parsed;
  }
}

// Utility functions
export async function cleanupTempFiles(directory: string): Promise<void> {
  try {
    const files = await fs.readdir(directory);
    const tempFiles = files.filter(file => 
      file.startsWith('temp_') || 
      file.endsWith('_temp') ||
      file.includes('_audio.')
    );

    await Promise.all(
      tempFiles.map(file => 
        fs.unlink(path.join(directory, file)).catch(() => {})
      )
    );
  } catch (error) {
    console.error('Cleanup error:', error);
  }
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`;
}

export function parseTime(timeString: string): number {
  const parts = timeString.split(':');
  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseFloat(seconds);
  }
  return parseFloat(timeString);
}
