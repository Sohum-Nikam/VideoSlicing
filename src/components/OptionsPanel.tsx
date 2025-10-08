'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Settings, Play, Clock } from 'lucide-react';
import { ShortConfig } from '@/types';

interface OptionsPanelProps {
  config: ShortConfig;
  onConfigChange: (config: ShortConfig) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export default function OptionsPanel({ 
  config, 
  onConfigChange, 
  onGenerate, 
  isGenerating 
}: OptionsPanelProps) {
  const durationOptions = [
    { value: 30, label: '30 seconds', icon: '⚡' },
    { value: 45, label: '45 seconds', icon: '🔥' },
    { value: 60, label: '60 seconds', icon: '💎' },
  ];

  const numberOfShortsOptions = Array.from({ length: 9 }, (_, i) => i + 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="w-full max-w-2xl mx-auto space-y-8"
    >
      {/* Header */}
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
          className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center"
        >
          <Settings className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold gradient-text">Customize Your Shorts</h2>
        <p className="text-gray-400">Configure the perfect settings for your video shorts</p>
      </div>

      {/* Configuration Panel */}
      <div className="glass rounded-2xl p-8 space-y-8">
        {/* Number of Shorts */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Play className="w-5 h-5 text-purple-400" />
            <h3 className="text-xl font-semibold text-white">Number of Shorts</h3>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {numberOfShortsOptions.map((num) => (
              <motion.button
                key={num}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onConfigChange({ ...config, numberOfShorts: num })}
                className={`
                  p-4 rounded-xl border-2 transition-all duration-300
                  ${config.numberOfShorts === num
                    ? 'border-purple-500 bg-purple-500/20 text-purple-300 neon-glow'
                    : 'border-gray-600 hover:border-purple-400 hover:bg-purple-500/5 text-gray-300'
                  }
                `}
              >
                <div className="text-2xl font-bold">{num}</div>
                <div className="text-sm opacity-75">shorts</div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Duration Selection */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            <h3 className="text-xl font-semibold text-white">Duration</h3>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {durationOptions.map((option) => (
              <motion.button
                key={option.value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onConfigChange({ ...config, duration: option.value as 30 | 45 | 60 })}
                className={`
                  p-6 rounded-xl border-2 transition-all duration-300 text-left
                  ${config.duration === option.value
                    ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300 neon-glow-secondary'
                    : 'border-gray-600 hover:border-cyan-400 hover:bg-cyan-500/5 text-gray-300'
                  }
                `}
              >
                <div className="text-3xl mb-2">{option.icon}</div>
                <div className="text-lg font-bold">{option.value}s</div>
                <div className="text-sm opacity-75">{option.label}</div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Preview Summary */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-xl p-6 border border-purple-500/20"
        >
          <h4 className="text-lg font-semibold text-white mb-3">Generation Summary</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <span className="text-gray-400">Shorts to generate:</span>
              <div className="text-purple-300 font-semibold">{config.numberOfShorts} videos</div>
            </div>
            <div className="space-y-1">
              <span className="text-gray-400">Each duration:</span>
              <div className="text-cyan-300 font-semibold">{config.duration} seconds</div>
            </div>
            <div className="space-y-1">
              <span className="text-gray-400">Total content:</span>
              <div className="text-yellow-300 font-semibold">
                {(config.numberOfShorts * config.duration / 60).toFixed(1)} minutes
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-gray-400">AI processing:</span>
              <div className="text-green-300 font-semibold">~2-3 minutes</div>
            </div>
          </div>
        </motion.div>

        {/* Generate Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onGenerate}
          disabled={isGenerating}
          className={`
            w-full py-4 px-8 rounded-xl font-bold text-lg transition-all duration-300
            ${isGenerating
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-white neon-glow'
            }
          `}
        >
          {isGenerating ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full spinner" />
              <span>Generating Shorts...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <Play className="w-5 h-5" />
              <span>Generate Shorts</span>
            </div>
          )}
        </motion.button>
      </div>

      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-purple-500/30 rounded-full"
            animate={{
              x: [0, 200, 0],
              y: [0, -200, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut"
            }}
            style={{
              left: `${10 + i * 12}%`,
              top: `${20 + i * 8}%`,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
