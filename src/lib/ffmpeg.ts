import ffmpeg from 'fluent-ffmpeg';
import { promises as fs } from 'fs';
import path from 'path';
import { Caption, PowerWord, GeneratedShort } from '@/types';
import { generateShortTitle } from './ai';

export interface ClipConfig {
  inputPath: string;
  outputPath: string;
  startTime: number;
  duration: number;
  captions: Caption[];
  powerWord: PowerWord;
}

export async function extractAudioFromVideo(videoPath: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    
    ffmpeg(videoPath)
      .audioCodec('mp3')
      .audioBitrate(128)
      .format('mp3')
      .on('error', reject)
      .on('end', () => resolve(Buffer.concat(chunks)))
      .pipe()
      .on('data', (chunk) => chunks.push(chunk));
  });
}

export async function generateShortClip(config: ClipConfig): Promise<GeneratedShort> {
  const { inputPath, outputPath, startTime, duration, captions, powerWord } = config;
  
  // Ensure output directory exists
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  
  return new Promise((resolve, reject) => {
    const shortId = path.basename(outputPath, '.mp4');
    const thumbnailPath = outputPath.replace('.mp4', '_thumb.jpg');
    
    // Generate the video clip with captions and power word highlighting
    ffmpeg(inputPath)
      .seekInput(startTime)
      .duration(duration)
      .videoCodec('libx264')
      .audioCodec('aac')
      .outputOptions([
        '-preset', 'fast',
        '-crf', '23',
        '-movflags', '+faststart'
      ])
      .on('end', async () => {
        try {
          // Generate thumbnail
          await generateThumbnail(inputPath, thumbnailPath, startTime + duration / 2);
          
          // Generate title
          const context = captions.find(c => 
            c.start <= powerWord.startTime && c.end >= powerWord.endTime
          )?.text || '';
          
          const title = await generateShortTitle(powerWord, context);
          
          const generatedShort: GeneratedShort = {
            id: shortId,
            title,
            duration,
            startTime,
            endTime: startTime + duration,
            powerWord,
            filePath: outputPath,
            thumbnailPath,
            captions: captions.filter(c => 
              c.start >= startTime && c.end <= startTime + duration
            ),
          };
          
          resolve(generatedShort);
        } catch (error) {
          reject(error);
        }
      })
      .on('error', reject)
      .save(outputPath);
  });
}

export async function generateThumbnail(
  videoPath: string, 
  thumbnailPath: string, 
  timestamp: number
): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .seekInput(timestamp)
      .frames(1)
      .size('1280x720')
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .save(thumbnailPath);
  });
}

export async function addCaptionsToVideo(
  inputPath: string,
  outputPath: string,
  captions: Caption[]
): Promise<void> {
  return new Promise((resolve, reject) => {
    // Create subtitle file
    const subtitleContent = captions.map((caption, index) => {
      const start = formatTime(caption.start);
      const end = formatTime(caption.end);
      const text = caption.text;
      
      return `${index + 1}\n${start} --> ${end}\n${text}\n`;
    }).join('\n');
    
    const subtitlePath = inputPath.replace('.mp4', '.srt');
    
    fs.writeFile(subtitlePath, subtitleContent)
      .then(() => {
        ffmpeg(inputPath)
          .videoCodec('libx264')
          .audioCodec('aac')
          .outputOptions([
            '-vf', `subtitles=${subtitlePath}:force_style='FontName=Arial,FontSize=24,PrimaryColour=&Hffffff,OutlineColour=&H000000,Outline=2'`
          ])
          .on('end', () => {
            fs.unlink(subtitlePath).catch(console.error);
            resolve();
          })
          .on('error', reject)
          .save(outputPath);
      })
      .catch(reject);
  });
}

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`;
}

export async function createShortClips(
  videoPath: string,
  powerWords: PowerWord[],
  captions: Caption[],
  numberOfShorts: number,
  duration: number
): Promise<GeneratedShort[]> {
  // Sort power words by confidence and select top N
  const topPowerWords = powerWords
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, numberOfShorts);
  
  const clips: GeneratedShort[] = [];
  
  for (let i = 0; i < topPowerWords.length; i++) {
    const powerWord = topPowerWords[i];
    const startTime = Math.max(0, powerWord.startTime - 3); // 3 seconds before power word
    const outputPath = path.join(
      process.cwd(),
      'public',
      'generated',
      `short_${i + 1}_${Date.now()}.mp4`
    );
    
    const config: ClipConfig = {
      inputPath: videoPath,
      outputPath,
      startTime,
      duration,
      captions,
      powerWord,
    };
    
    try {
      const clip = await generateShortClip(config);
      clips.push(clip);
    } catch (error) {
      console.error(`Failed to generate clip ${i + 1}:`, error);
    }
  }
  
  return clips;
}
