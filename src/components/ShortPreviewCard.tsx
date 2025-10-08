'use client';

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Pause, 
  Download, 
  Share2, 
  Clock, 
  Zap,
  Volume2,
  VolumeX
} from 'lucide-react';
import { GeneratedShort, Caption } from '@/types';

interface ShortPreviewCardProps {
  short: GeneratedShort;
  onDownload: (short: GeneratedShort) => void;
  onShare: (short: GeneratedShort) => void;
}

export default function ShortPreviewCard({ 
  short, 
  onDownload, 
  onShare 
}: ShortPreviewCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentCaption = (): Caption | null => {
    return short.captions.find(caption => 
      currentTime >= caption.start && currentTime <= caption.end
    ) || null;
  };

  const highlightPowerWord = (text: string): React.ReactNode => {
    if (!text.toLowerCase().includes(short.powerWord.word.toLowerCase())) {
      return text;
    }

    const parts = text.split(new RegExp(`(${short.powerWord.word})`, 'gi'));
    return parts.map((part, index) => 
      part.toLowerCase() === short.powerWord.word.toLowerCase() ? (
        <motion.span
          key={index}
          className="power-word-highlight bg-gradient-to-r from-purple-500 to-cyan-500 bg-clip-text text-transparent font-bold"
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [1, 0.8, 1]
          }}
          transition={{ 
            duration: 1.5, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          {part}
        </motion.span>
      ) : (
        <span key={index}>{part}</span>
      )
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="glass rounded-2xl overflow-hidden group"
    >
      {/* Video Preview */}
      <div className="relative aspect-[9/16] bg-black">
        <video
          ref={videoRef}
          src={short.filePath}
          poster={short.thumbnailPath}
          className="w-full h-full object-cover"
          onTimeUpdate={handleTimeUpdate}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          muted={isMuted}
          loop
        />
        
        {/* Overlay Controls */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handlePlayPause}
              className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-8 h-8 text-white" />
              ) : (
                <Play className="w-8 h-8 text-white ml-1" />
              )}
            </motion.button>
          </div>
          
          {/* Volume Control */}
          <div className="absolute top-4 right-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsMuted(!isMuted)}
              className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center hover:bg-black/50 transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-white" />
              ) : (
                <Volume2 className="w-5 h-5 text-white" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-cyan-500"
              style={{ width: `${(currentTime / short.duration) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Title and Duration */}
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-bold text-white line-clamp-2 flex-1">
            {short.title}
          </h3>
          <div className="flex items-center space-x-1 text-gray-400 ml-2">
            <Clock className="w-4 h-4" />
            <span className="text-sm">{formatTime(short.duration)}</span>
          </div>
        </div>

        {/* Power Word Highlight */}
        <div className="flex items-center space-x-2">
          <Zap className="w-4 h-4 text-yellow-400" />
          <span className="text-sm text-gray-400">Power Word:</span>
          <motion.span
            className="text-yellow-400 font-semibold"
            animate={{ 
              textShadow: [
                '0 0 5px rgba(245, 158, 11, 0.5)',
                '0 0 20px rgba(245, 158, 11, 0.8)',
                '0 0 5px rgba(245, 158, 11, 0.5)'
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {short.powerWord.word}
          </motion.span>
          <span className="text-xs text-gray-500">
            ({Math.round(short.powerWord.confidence * 100)}%)
          </span>
        </div>

        {/* Current Caption */}
        {getCurrentCaption() && (
          <motion.div
            key={getCurrentCaption()?.start}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg"
          >
            <p className="text-sm text-white">
              {highlightPowerWord(getCurrentCaption()?.text || '')}
            </p>
          </motion.div>
        )}

        {/* Timeline */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-400">
            <span>Captions Timeline</span>
            <span>{short.captions.length} segments</span>
          </div>
          <div className="flex space-x-1">
            {short.captions.map((caption, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.1 }}
                onClick={() => handleSeek(caption.start)}
                className={`
                  h-2 flex-1 rounded-full transition-all duration-200
                  ${currentTime >= caption.start && currentTime <= caption.end
                    ? 'bg-gradient-to-r from-purple-500 to-cyan-500'
                    : 'bg-gray-600 hover:bg-gray-500'
                  }
                `}
                title={`${formatTime(caption.start)} - ${formatTime(caption.end)}`}
              />
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onDownload(short)}
            className="flex-1 flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-300"
          >
            <Download className="w-4 h-4" />
            <span className="font-medium">Download</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onShare(short)}
            className="flex-1 flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-lg hover:from-cyan-600 hover:to-cyan-700 transition-all duration-300"
          >
            <Share2 className="w-4 h-4" />
            <span className="font-medium">Share</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
