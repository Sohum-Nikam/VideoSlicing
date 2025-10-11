import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

interface VideoMetadata {
  duration: number;
  resolution: string;
  fps: number;
  bitrate: number;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('video') as File;
    
    if (!file) {
      return NextResponse.json({ 
        error: 'No video file provided' 
      }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['video/mp4', 'video/mov', 'video/quicktime', 'video/avi', 'video/mkv'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Invalid file type. Please upload MP4, MOV, AVI, or MKV files only.' 
      }, { status: 400 });
    }

    // Validate file size (2GB max)
    const maxSize = 2 * 1024 * 1024 * 1024; // 2GB
    if (file.size > maxSize) {
      return NextResponse.json({ 
        error: 'File too large. Maximum size is 2GB.' 
      }, { status: 400 });
    }

    // Generate unique file ID
    const fileId = uuidv4();
    const fileExtension = file.name.split('.').pop() || 'mp4';
    
    // Create upload directory
    const uploadDir = path.join(process.cwd(), 'tmp', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    
    // Save file with unique name
    const fileName = `${fileId}.${fileExtension}`;
    const filePath = path.join(uploadDir, fileName);
    
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(filePath, buffer);

    // Extract video metadata using FFmpeg (if available)
    let metadata: VideoMetadata = {
      duration: 0,
      resolution: 'Unknown',
      fps: 0,
      bitrate: 0
    };

    try {
      // Check if FFmpeg is available
      await execPromise('ffmpeg -version');
      
      // Extract metadata using ffprobe
      const { stdout } = await execPromise(
        `ffprobe -v quiet -print_format json -show_format -show_streams "${filePath}"`
      );
      
      const probeData = JSON.parse(stdout);
      const videoStream = probeData.streams.find((stream: any) => stream.codec_type === 'video');
      const format = probeData.format;
      
      metadata = {
        duration: Math.round(parseFloat(format.duration || '0')),
        resolution: videoStream ? `${videoStream.width}x${videoStream.height}` : 'Unknown',
        fps: videoStream ? eval(videoStream.avg_frame_rate || '0') : 0,
        bitrate: Math.round(parseFloat(format.bit_rate || '0') / 1000)
      };
    } catch (ffmpegError: any) {
      console.warn('FFmpeg not available, using default metadata:', ffmpegError.message || ffmpegError);
      // FFmpeg not available, use default values
      // This is not an error condition, just a limitation
    }

    // Return success response with metadata
    return NextResponse.json({
      success: true,
      data: {
        fileId,
        fileName: file.name,
        filePath,
        fileSize: file.size,
        fileType: file.type,
        duration: metadata.duration,
        resolution: metadata.resolution,
        fps: metadata.fps,
        bitrate: metadata.bitrate,
        uploadedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload video. Please try again.' },
      { status: 500 }
    );
  }
}