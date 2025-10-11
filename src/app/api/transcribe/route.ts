import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { promises as fs } from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { filePath, language, translate } = body;

    if (!filePath) {
      return NextResponse.json({ 
        error: 'File path is required' 
      }, { status: 400 });
    }

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return NextResponse.json({ 
        error: 'Video file not found' 
      }, { status: 404 });
    }

    // Extract audio from video using system FFmpeg
    const audioPath = `${filePath}_audio.wav`;
    
    try {
      // Check if FFmpeg is available
      await execPromise('ffmpeg -version');
      
      // Extract audio using FFmpeg
      await execPromise(
        `ffmpeg -i "${filePath}" -ar 16000 -ac 1 -c:a pcm_s16le -y "${audioPath}"`
      );
    } catch (ffmpegError: any) {
      console.error('FFmpeg error:', ffmpegError.message || ffmpegError);
      return NextResponse.json(
        { error: 'FFmpeg is required for audio extraction but not available. Please install FFmpeg and ensure it is in your system PATH.' },
        { status: 500 }
      );
    }

    // Transcribe audio using OpenAI Whisper API
    const fileBuffer = await fs.readFile(audioPath);
    const fileBlob = new Blob([fileBuffer], { type: 'audio/wav' });
    
    const transcription = await openai.audio.transcriptions.create({
      file: fileBlob as any,
      model: 'whisper-1',
      response_format: 'verbose_json',
      language: language || 'en',
      prompt: 'Transcribe the following video audio.'
    });

    // Clean up temporary audio file
    await fs.unlink(audioPath);

    // Process transcription data
    const segments = transcription.segments || [];
    const captions = segments.map(segment => ({
      text: segment.text,
      start: segment.start,
      end: segment.end
    }));

    // Calculate average confidence
    let confidence = 0;
    if (segments.length > 0) {
      const totalConfidence = segments.reduce((sum, segment) => sum + (segment.avg_logprob || 0), 0);
      confidence = totalConfidence / segments.length;
    }

    return NextResponse.json({
      success: true,
      data: {
        captions,
        language: transcription.language,
        confidence,
        duration: transcription.duration,
        wordCount: transcription.text.split(/\s+/).length,
        transcribedAt: new Date().toISOString()
      }
    });
    
  } catch (error: any) {
    console.error('Transcription error:', error);
    // Provide a more user-friendly error message
    const errorMessage = error.message || 'Failed to transcribe video. Please try again.';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}