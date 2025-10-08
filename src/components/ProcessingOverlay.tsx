'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, 
  Brain, 
  Scissors, 
  CheckCircle, 
  AlertCircle
} from 'lucide-react';
import { ProcessingStatus } from '@/types';

interface ProcessingOverlayProps {
  status: ProcessingStatus;
  onClose?: () => void;
}

const processingStages = [
  {
    key: 'uploading',
    icon: Mic,
    title: 'Uploading Video',
    description: 'Processing your video file...',
    color: 'from-blue-500 to-blue-600'
  },
  {
    key: 'transcribing',
    icon: Mic,
    title: 'Transcribing Audio',
    description: 'Converting speech to text with AI...',
    color: 'from-purple-500 to-purple-600'
  },
  {
    key: 'analyzing',
    icon: Brain,
    title: 'Detecting Power Words',
    description: 'Finding emotionally impactful moments...',
    color: 'from-pink-500 to-pink-600'
  },
  {
    key: 'generating',
    icon: Scissors,
    title: 'Generating Shorts',
    description: 'Creating your video clips...',
    color: 'from-cyan-500 to-cyan-600'
  },
  {
    key: 'complete',
    icon: CheckCircle,
    title: 'Complete!',
    description: 'Your shorts are ready!',
    color: 'from-green-500 to-green-600'
  }
];

export default function ProcessingOverlay({ status, onClose }: ProcessingOverlayProps) {
  const currentStageIndex = processingStages.findIndex(stage => stage.key === status.stage);
  const currentStage = processingStages[currentStageIndex] || processingStages[0];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-full max-w-md glass rounded-2xl p-8 text-center"
        >
          {/* Progress Circle */}
          <div className="relative w-32 h-32 mx-auto mb-8">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="8"
                fill="none"
              />
              {/* Progress circle */}
              <motion.circle
                cx="50"
                cy="50"
                r="45"
                stroke="url(#gradient)"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                initial={{ strokeDasharray: "0 283" }}
                animate={{ 
                  strokeDasharray: `${(status.progress / 100) * 283} 283` 
                }}
                transition={{ duration: 0.5 }}
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            
            {/* Center icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                key={status.stage}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200 }}
                className={`w-16 h-16 rounded-full bg-gradient-to-r ${currentStage.color} flex items-center justify-center`}
              >
                <currentStage.icon className="w-8 h-8 text-white" />
              </motion.div>
            </div>
          </div>

          {/* Stage Info */}
          <motion.div
            key={status.stage}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <h3 className="text-2xl font-bold text-white">
              {currentStage.title}
            </h3>
            <p className="text-gray-400">
              {status.message || currentStage.description}
            </p>
            <div className="text-3xl font-bold gradient-text">
              {status.progress}%
            </div>
          </motion.div>

          {/* Progress Steps */}
          <div className="mt-8 space-y-2">
            {processingStages.slice(0, 4).map((stage, index) => (
              <motion.div
                key={stage.key}
                initial={{ opacity: 0.3 }}
                animate={{ 
                  opacity: index <= currentStageIndex ? 1 : 0.3,
                  scale: index === currentStageIndex ? 1.05 : 1
                }}
                transition={{ duration: 0.3 }}
                className={`
                  flex items-center space-x-3 p-3 rounded-lg transition-all duration-300
                  ${index <= currentStageIndex 
                    ? 'bg-purple-500/20 border border-purple-500/30' 
                    : 'bg-gray-700/20 border border-gray-600/30'
                  }
                `}
              >
                <div className={`
                  w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                  ${index < currentStageIndex 
                    ? 'bg-green-500 text-white' 
                    : index === currentStageIndex
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-600 text-gray-400'
                  }
                `}>
                  {index < currentStageIndex ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                <span className={`
                  text-sm font-medium
                  ${index <= currentStageIndex ? 'text-white' : 'text-gray-400'}
                `}>
                  {stage.title}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Error State */}
          {status.stage === 'error' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg"
            >
              <AlertCircle className="w-6 h-6 text-red-400 mx-auto mb-2" />
              <p className="text-red-300 text-sm">{status.message}</p>
            </motion.div>
          )}

          {/* Close Button (only show on complete or error) */}
          {(status.stage === 'complete' || status.stage === 'error') && onClose && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              onClick={onClose}
              className="mt-6 px-6 py-2 bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-lg hover:from-purple-600 hover:to-cyan-600 transition-all duration-300"
            >
              {status.stage === 'complete' ? 'View Results' : 'Try Again'}
            </motion.button>
          )}

          {/* Floating particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-purple-500/40 rounded-full"
                animate={{
                  x: [0, 100, 0],
                  y: [0, -100, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: "easeInOut"
                }}
                style={{
                  left: `${10 + i * 8}%`,
                  top: `${20 + i * 6}%`,
                }}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
