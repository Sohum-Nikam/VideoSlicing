import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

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

    // Validate file size (5GB max for ClipForge 2.0)
    const maxSize = 5 * 1024 * 1024 * 1024; // 5GB
    if (file.size > maxSize) {
      return NextResponse.json({ 
        error: 'File too large. Maximum size is 5GB.' 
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

    // Get video metadata using FFmpeg
    const metadata = await getVideoMetadata(filePath);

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

async function getVideoMetadata(filePath: string) {
  const ffmpeg = require('fluent-ffmpeg');
  
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err: any, metadata: any) => {
      if (err) {
        console.error('FFprobe error:', err);
        resolve({
          duration: 0,
          resolution: '1920x1080',
          fps: 30,
          bitrate: 0
        });
        return;
      }

      const videoStream = metadata.streams.find((s: any) => s.codec_type === 'video');
      const audioStream = metadata.streams.find((s: any) => s.codec_type === 'audio');
      
      resolve({
        duration: metadata.format.duration || 0,
        resolution: videoStream ? `${videoStream.width}x${videoStream.height}` : '1920x1080',
        fps: videoStream ? eval(videoStream.r_frame_rate) : 30,
        bitrate: metadata.format.bit_rate || 0
      });
    });
  });
}
