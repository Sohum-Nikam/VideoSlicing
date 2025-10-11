import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { promises as fs } from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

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
    if (numShorts < 1 || numShorts > 10) {
      return NextResponse.json({ 
        error: 'Number of shorts must be between 1 and 10' 
      }, { status: 400 });
    }

    if (![30, 45, 60].includes(shortDuration)) {
      return NextResponse.json({ 
        error: 'Duration must be 30, 45, or 60 seconds' 
      }, { status: 400 });
    }

    // Check if FFmpeg is available
    try {
      await execPromise('ffmpeg -version');
    } catch (ffmpegError) {
      return NextResponse.json(
        { error: 'FFmpeg is required for video processing but not available. Please install FFmpeg and ensure it is in your system PATH.' },
        { status: 500 }
      );
    }

    // Create output directory
    const outputDir = path.join(process.cwd(), 'tmp', 'generated');
    await fs.mkdir(outputDir, { recursive: true });

    // Generate video shorts using FFmpeg
    const generatedShorts = [];
    
    for (let i = 0; i < Math.min(numShorts, powerWords.length); i++) {
      const powerWord = powerWords[i];
      const startTime = powerWord.startTime;
      const endTime = Math.min(startTime + shortDuration, powerWord.endTime + shortDuration);
      
      const shortId = uuidv4();
      const outputPath = path.join(outputDir, `short_${shortId}.mp4`);
      const thumbnailPath = path.join(outputDir, `thumb_${shortId}.jpg`);

      // Generate video clip
      try {
        // Basic FFmpeg command for video clipping
        let ffmpegCommand = `ffmpeg -i "${filePath}" -ss ${startTime} -t ${shortDuration} -c:v libx264 -c:a aac -y "${outputPath}"`;
        
        // Add subtitles if requested
        if (includeSubtitles) {
          // Find caption that corresponds to this time segment
          const relevantCaption = captions.find(
            (caption: any) => caption.start <= startTime && caption.end >= startTime
          );
          
          if (relevantCaption) {
            // Add simple text overlay (basic subtitle implementation)
            ffmpegCommand = `ffmpeg -i "${filePath}" -ss ${startTime} -t ${shortDuration} -vf "drawtext=text='${relevantCaption.text.replace(/'/g, "'\\''")}':fontcolor=white:fontsize=24:box=1:boxcolor=black@0.5:boxborderw=5:x=(w-text_w)/2:y=h-th-10" -c:v libx264 -c:a aac -y "${outputPath}"`;
          }
        }

        await execPromise(ffmpegCommand);
      } catch (ffmpegError: any) {
        console.error('FFmpeg video clip error:', ffmpegError.message || ffmpegError);
        throw new Error('Failed to generate video clip: ' + (ffmpegError.message || ffmpegError));
      }

      // Generate thumbnail
      try {
        const thumbnailTime = startTime + (shortDuration / 2); // Middle of the clip
        await execPromise(
          `ffmpeg -i "${filePath}" -ss ${thumbnailTime} -vframes 1 -y "${thumbnailPath}"`
        );
      } catch (ffmpegError: any) {
        console.error('FFmpeg thumbnail error:', ffmpegError.message || ffmpegError);
        throw new Error('Failed to generate thumbnail: ' + (ffmpegError.message || ffmpegError));
      }

      generatedShorts.push({
        id: shortId,
        title: `Highlight: ${powerWord.word}`,
        filePath: outputPath,
        thumbnailPath,
        startTime,
        endTime,
        powerWord: powerWord.word,
        weight: powerWord.weight,
        duration: shortDuration
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        shorts: generatedShorts,
        totalGenerated: generatedShorts.length,
        requestedCount: numShorts,
        duration: shortDuration,
        zipPath: null,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error: any) {
    console.error('Generation error:', error);
    const errorMessage = error.message || 'Failed to generate shorts. Please try again.';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}