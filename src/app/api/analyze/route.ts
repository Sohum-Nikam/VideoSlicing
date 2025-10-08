import { NextRequest, NextResponse } from 'next/server';
import { transcribeVideo, detectPowerWords } from '@/lib/ai';
import { extractAudioFromVideo } from '@/lib/ffmpeg';
import { promises as fs } from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('video') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No video file provided' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['video/mp4', 'video/mov', 'video/quicktime'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Invalid file type. Please upload MP4 or MOV files only.' 
      }, { status: 400 });
    }

    // Validate file size (2GB max)
    const maxSize = 2 * 1024 * 1024 * 1024; // 2GB
    if (file.size > maxSize) {
      return NextResponse.json({ 
        error: 'File too large. Maximum size is 2GB.' 
      }, { status: 400 });
    }

    // Save uploaded file temporarily
    const uploadDir = path.join(process.cwd(), 'temp');
    await fs.mkdir(uploadDir, { recursive: true });
    
    const filePath = path.join(uploadDir, `upload_${Date.now()}.${file.name.split('.').pop()}`);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(filePath, buffer);

    try {
      // Extract audio for transcription
      const audioBuffer = await extractAudioFromVideo(filePath);
      
      // Transcribe video using Whisper
      const captions = await transcribeVideo(audioBuffer);
      
      // Detect power words using GPT-4
      const powerWords = await detectPowerWords(captions);
      
      // Get video duration
      const videoDuration = captions.length > 0 ? captions[captions.length - 1].end : 0;
      
      // Clean up temporary file
      await fs.unlink(filePath);
      
      return NextResponse.json({
        success: true,
        data: {
          captions,
          powerWords,
          duration: videoDuration,
          fileName: file.name,
          fileSize: file.size,
        }
      });
      
    } catch (error) {
      // Clean up temporary file on error
      await fs.unlink(filePath).catch(() => {});
      throw error;
    }
    
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze video. Please try again.' },
      { status: 500 }
    );
  }
}
