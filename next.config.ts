import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    turbo: {
      rules: {
        // Ignore FFmpeg installer files that cause issues with Turbopack
        '.*/node_modules/@ffmpeg-installer/.*': {
          loaders: ['empty-loader']
        },
        '.*/node_modules/@ffprobe-installer/.*': {
          loaders: ['empty-loader']
        }
      }
    }
  },
  webpack: (config) => {
    // Exclude FFmpeg installer modules from webpack processing
    config.externals = [
      ...(Array.isArray(config.externals) ? config.externals : []),
      '@ffmpeg-installer/ffmpeg',
      '@ffprobe-installer/ffprobe'
    ];
    
    return config;
  }
};

export default nextConfig;