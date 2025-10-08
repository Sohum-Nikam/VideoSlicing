import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { promises as fs } from 'fs';
import path from 'path';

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

    // Extract audio for transcription
    const audioPath = await extractAudio(filePath);
    
    try {
      // Transcribe with Whisper
      const transcription = await transcribeAudio(audioPath, language, translate);
      
      // Clean up temporary audio file
      await fs.unlink(audioPath).catch(() => {});
      
      return NextResponse.json({
        success: true,
        data: {
          captions: transcription.captions,
          language: transcription.language,
          confidence: transcription.confidence,
          duration: transcription.duration,
          wordCount: transcription.wordCount,
          transcribedAt: new Date().toISOString()
        }
      });
      
    } catch (error) {
      // Clean up audio file on error
      await fs.unlink(audioPath).catch(() => {});
      throw error;
    }
    
  } catch (error) {
    console.error('Transcription error:', error);
    return NextResponse.json(
      { error: 'Failed to transcribe video. Please try again.' },
      { status: 500 }
    );
  }
}

async function extractAudio(videoPath: string): Promise<string> {
  const ffmpeg = require('fluent-ffmpeg');
  const audioPath = videoPath.replace(/\.[^/.]+$/, '_audio.wav');
  
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .audioCodec('pcm_s16le')
      .audioChannels(1)
      .audioFrequency(16000)
      .format('wav')
      .on('error', reject)
      .on('end', () => resolve(audioPath))
      .save(audioPath);
  });
}

async function transcribeAudio(
  audioPath: string, 
  language?: string, 
  translate?: boolean
): Promise<{
  captions: Array<{text: string, start: number, end: number}>;
  language: string;
  confidence: number;
  duration: number;
  wordCount: number;
}> {
  try {
    const audioBuffer = await fs.readFile(audioPath);
    
    const transcription = await openai.audio.transcriptions.create({
      file: new File([audioBuffer], 'audio.wav', { type: 'audio/wav' }),
      model: 'whisper-1',
      response_format: 'verbose_json',
      timestamp_granularities: ['segment', 'word'],
      language: language || undefined,
    });

    const captions = transcription.segments?.map(segment => ({
      text: segment.text.trim(),
      start: segment.start,
      end: segment.end,
    })) || [];

    // Calculate overall confidence
    const avgConfidence = transcription.segments?.reduce((sum, seg) => 
      sum + (seg.avg_logprob || 0), 0) / (transcription.segments?.length || 1) || 0;
    
    const confidence = Math.max(0, Math.min(1, (avgConfidence + 1) / 2)); // Convert logprob to 0-1 scale

    // Count words
    const wordCount = captions.reduce((count, caption) => 
      count + caption.text.split(/\s+/).length, 0);

    return {
      captions,
      language: transcription.language || 'unknown',
      confidence,
      duration: transcription.duration || 0,
      wordCount
    };
    
  } catch (error) {
    console.error('Whisper API error:', error);
    throw new Error('Transcription failed');
  }
}
