import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import ffmpeg from 'fluent-ffmpeg';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      filePath, 
      captions, 
      powerWords, 
      shortDuration, 
      numShorts,
      quality = 'high',
      includeSubtitles = true,
      includeHighlights = true
    } = body;

    if (!filePath || !powerWords || !shortDuration || !numShorts) {
      return NextResponse.json({ 
        error: 'Missing required parameters' 
      }, { status: 400 });
    }

    // Validate inputs
    if (numShorts < 2 || numShorts > 10) {
      return NextResponse.json({ 
        error: 'Number of shorts must be between 2 and 10' 
      }, { status: 400 });
    }

    if (![30, 45, 60].includes(shortDuration)) {
      return NextResponse.json({ 
        error: 'Duration must be 30, 45, or 60 seconds' 
      }, { status: 400 });
    }

    // Check if video file exists
    try {
      await fs.access(filePath);
    } catch {
      return NextResponse.json({ 
        error: 'Video file not found' 
      }, { status: 404 });
    }

    // Create output directory
    const outputDir = path.join(process.cwd(), 'public', 'generated');
    await fs.mkdir(outputDir, { recursive: true });

    // Generate shorts
    const generatedShorts = await generateShorts({
      filePath,
      captions,
      powerWords,
      shortDuration,
      numShorts,
      quality,
      includeSubtitles,
      includeHighlights,
      outputDir
    });

    if (generatedShorts.length === 0) {
      return NextResponse.json({ 
        error: 'Failed to generate any shorts' 
      }, { status: 500 });
    }

    // Generate zip file for bulk download
    const zipPath = await createZipFile(generatedShorts, outputDir);

    return NextResponse.json({
      success: true,
      data: {
        shorts: generatedShorts,
        totalGenerated: generatedShorts.length,
        requestedCount: numShorts,
        duration: shortDuration,
        zipPath: zipPath ? path.relative(process.cwd(), zipPath) : null,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate shorts. Please try again.' },
      { status: 500 }
    );
  }
}

interface GenerateShortsParams {
  filePath: string;
  captions: Array<{text: string, start: number, end: number}>;
  powerWords: Array<{word: string, startTime: number, endTime: number, weight: number, context: string}>;
  shortDuration: number;
  numShorts: number;
  quality: string;
  includeSubtitles: boolean;
  includeHighlights: boolean;
  outputDir: string;
}

async function generateShorts(params: GenerateShortsParams): Promise<Array<{
  id: string;
  title: string;
  filePath: string;
  thumbnailPath: string;
  startTime: number;
  endTime: number;
  powerWord: string;
  weight: number;
  duration: number;
}>> {
  const { 
    filePath, 
    captions, 
    powerWords, 
    shortDuration, 
    numShorts, 
    quality,
    includeSubtitles,
    includeHighlights,
    outputDir 
  } = params;

  // Sort power words by weight and select top N
  const topPowerWords = powerWords
    .sort((a, b) => b.weight - a.weight)
    .slice(0, numShorts);

  const generatedShorts = [];

  for (let i = 0; i < topPowerWords.length; i++) {
    const powerWord = topPowerWords[i];
    const shortId = uuidv4();
    
    // Calculate clip timing (3 seconds before power word)
    const startTime = Math.max(0, powerWord.startTime - 3);
    const endTime = startTime + shortDuration;
    
    const outputPath = path.join(outputDir, `short_${i + 1}_${shortId}.mp4`);
    const thumbnailPath = path.join(outputDir, `thumb_${i + 1}_${shortId}.jpg`);

    try {
      // Generate the video clip
      await generateVideoClip({
        inputPath: filePath,
        outputPath,
        thumbnailPath,
        startTime,
        endTime,
        powerWord,
        captions,
        quality,
        includeSubtitles,
        includeHighlights
      });

      // Generate AI title
      const title = await generateShortTitle(powerWord, captions);

      generatedShorts.push({
        id: shortId,
        title,
        filePath: path.relative(process.cwd(), outputPath),
        thumbnailPath: path.relative(process.cwd(), thumbnailPath),
        startTime,
        endTime,
        powerWord: powerWord.word,
        weight: powerWord.weight,
        duration: shortDuration
      });

    } catch (error) {
      console.error(`Failed to generate clip ${i + 1}:`, error);
    }
  }

  return generatedShorts;
}

interface GenerateVideoClipParams {
  inputPath: string;
  outputPath: string;
  thumbnailPath: string;
  startTime: number;
  endTime: number;
  powerWord: {word: string, startTime: number, endTime: number, weight: number};
  captions: Array<{text: string, start: number, end: number}>;
  quality: string;
  includeSubtitles: boolean;
  includeHighlights: boolean;
}

async function generateVideoClip(params: GenerateVideoClipParams): Promise<void> {
  const {
    inputPath,
    outputPath,
    thumbnailPath,
    startTime,
    endTime,
    powerWord,
    captions,
    quality,
    includeSubtitles,
    includeHighlights
  } = params;

  return new Promise((resolve, reject) => {
    const duration = endTime - startTime;
    
    // Quality settings
    const qualitySettings = {
      high: { crf: 18, preset: 'slow' },
      medium: { crf: 23, preset: 'medium' },
      low: { crf: 28, preset: 'fast' }
    }[quality] || qualitySettings.medium;

    let ffmpegCommand = ffmpeg(inputPath)
      .seekInput(startTime)
      .duration(duration)
      .videoCodec('libx264')
      .audioCodec('aac')
      .outputOptions([
        '-preset', qualitySettings.preset,
        '-crf', qualitySettings.crf.toString(),
        '-threads', '4', // Multi-threading
        '-movflags', '+faststart',
        '-pix_fmt', 'yuv420p'
      ]);

    // Add subtitle overlay if enabled
    if (includeSubtitles && captions.length > 0) {
      const subtitlePath = await createSubtitleFile(captions, startTime, endTime);
      ffmpegCommand = ffmpegCommand.outputOptions([
        '-vf', `subtitles=${subtitlePath}:force_style='FontName=Arial,FontSize=24,PrimaryColour=&Hffffff,OutlineColour=&H000000,Outline=2'`
      ]);
    }

    // Add power word highlighting if enabled
    if (includeHighlights) {
      const highlightFilter = createHighlightFilter(powerWord, startTime);
      if (highlightFilter) {
        ffmpegCommand = ffmpegCommand.outputOptions(['-vf', highlightFilter]);
      }
    }

    ffmpegCommand
      .on('end', async () => {
        try {
          // Generate thumbnail
          await generateThumbnail(inputPath, thumbnailPath, startTime + duration / 2);
          resolve();
        } catch (error) {
          reject(error);
        }
      })
      .on('error', reject)
      .save(outputPath);
  });
}

async function createSubtitleFile(
  captions: Array<{text: string, start: number, end: number}>,
  startTime: number,
  endTime: number
): Promise<string> {
  const subtitlePath = path.join(process.cwd(), 'tmp', `subtitle_${Date.now()}.srt`);
  
  const relevantCaptions = captions.filter(caption => 
    caption.start >= startTime && caption.end <= endTime
  );

  const subtitleContent = relevantCaptions.map((caption, index) => {
    const start = formatTime(caption.start - startTime);
    const end = formatTime(caption.end - startTime);
    return `${index + 1}\n${start} --> ${end}\n${caption.text}\n`;
  }).join('\n');

  await fs.writeFile(subtitlePath, subtitleContent);
  return subtitlePath;
}

function createHighlightFilter(
  powerWord: {word: string, startTime: number, endTime: number},
  clipStartTime: number
): string | null {
  const powerWordStart = powerWord.startTime - clipStartTime;
  const powerWordEnd = powerWord.endTime - clipStartTime;
  
  if (powerWordStart < 0 || powerWordEnd < 0) return null;

  // Create a glow effect for the power word timing
  return `drawtext=text='${powerWord.word}':fontsize=48:fontcolor=0xFF00FF:box=1:boxcolor=0x000000@0.5:boxborderw=5:x=(w-text_w)/2:y=(h-text_h)/2:enable='between(t,${powerWordStart},${powerWordEnd})'`;
}

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`;
}

async function generateThumbnail(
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
      .on('error', reject)
      .save(thumbnailPath);
  });
}

async function generateShortTitle(
  powerWord: {word: string, context: string},
  captions: Array<{text: string, start: number, end: number}>
): Promise<string> {
  // Simple title generation - in production, you'd use GPT-4
  const titles = [
    `The Power of ${powerWord.word}`,
    `${powerWord.word}: A Game Changer`,
    `Why ${powerWord.word} Matters`,
    `The ${powerWord.word} Revolution`,
    `${powerWord.word}: The Truth`
  ];
  
  return titles[Math.floor(Math.random() * titles.length)];
}

async function createZipFile(
  shorts: Array<{filePath: string, title: string}>,
  outputDir: string
): Promise<string | null> {
  try {
    const archiver = require('archiver');
    const zipPath = path.join(outputDir, `shorts_${Date.now()}.zip`);
    
    const output = require('fs').createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    return new Promise((resolve, reject) => {
      output.on('close', () => resolve(zipPath));
      archive.on('error', reject);

      archive.pipe(output);

      shorts.forEach(short => {
        archive.file(short.filePath, { name: `${short.title.replace(/[^a-z0-9]/gi, '_')}.mp4` });
      });

      archive.finalize();
    });
  } catch (error) {
    console.error('Zip creation error:', error);
    return null;
  }
}