'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Download, 
  Share2, 
  RefreshCw, 
  Sparkles,
  TrendingUp,
  Clock,
  Zap
} from 'lucide-react';
import { GeneratedShort } from '@/types';
import ShortPreviewCard from './ShortPreviewCard';

interface ResultsGridProps {
  shorts: GeneratedShort[];
  onDownloadAll: () => void;
  onShareAll: () => void;
  onRegenerate: () => void;
  isRegenerating: boolean;
}

export default function ResultsGrid({ 
  shorts, 
  onDownloadAll, 
  onShareAll, 
  onRegenerate,
  isRegenerating 
}: ResultsGridProps) {
  const totalDuration = shorts.reduce((sum, short) => sum + short.duration, 0);
  const avgConfidence = shorts.reduce((sum, short) => sum + short.powerWord.confidence, 0) / shorts.length;

  const handleDownload = (short: GeneratedShort) => {
    // Create download link
    const link = document.createElement('a');
    link.href = short.filePath;
    link.download = `${short.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async (short: GeneratedShort) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: short.title,
          text: `Check out this amazing video short: ${short.title}`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
        // Fallback to copying to clipboard
        navigator.clipboard.writeText(window.location.href);
      }
    } else {
      // Fallback to copying to clipboard
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-7xl mx-auto space-y-8"
    >
      {/* Header */}
      <div className="text-center space-y-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center"
        >
          <Sparkles className="w-10 h-10 text-white" />
        </motion.div>
        
        <div className="space-y-2">
          <h1 className="text-4xl font-bold gradient-text">
            Your Shorts Are Ready! 🎉
          </h1>
          <p className="text-gray-400 text-lg">
            {shorts.length} amazing video shorts generated with AI precision
          </p>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center space-x-8"
        >
          <div className="text-center">
            <div className="flex items-center space-x-1 text-purple-400">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">Generated</span>
            </div>
            <div className="text-2xl font-bold text-white">{shorts.length}</div>
            <div className="text-xs text-gray-400">shorts</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center space-x-1 text-cyan-400">
              <Clock className="w-4 h-4" />
              <span className="text-sm font-medium">Total</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {(totalDuration / 60).toFixed(1)}
            </div>
            <div className="text-xs text-gray-400">minutes</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center space-x-1 text-yellow-400">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-medium">Quality</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {Math.round(avgConfidence * 100)}%
            </div>
            <div className="text-xs text-gray-400">confidence</div>
          </div>
        </motion.div>
      </div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="flex justify-center space-x-4"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onDownloadAll}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-300 neon-glow"
        >
          <Download className="w-5 h-5" />
          <span className="font-semibold">Download All</span>
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onShareAll}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-xl hover:from-cyan-600 hover:to-cyan-700 transition-all duration-300 neon-glow-secondary"
        >
          <Share2 className="w-5 h-5" />
          <span className="font-semibold">Share All</span>
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRegenerate}
          disabled={isRegenerating}
          className={`
            flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-300
            ${isRegenerating
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600'
            }
          `}
        >
          {isRegenerating ? (
            <RefreshCw className="w-5 h-5 spinner" />
          ) : (
            <RefreshCw className="w-5 h-5" />
          )}
          <span className="font-semibold">
            {isRegenerating ? 'Regenerating...' : 'Regenerate'}
          </span>
        </motion.button>
      </motion.div>

      {/* Shorts Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        {shorts.map((short, index) => (
          <motion.div
            key={short.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 + index * 0.1 }}
          >
            <ShortPreviewCard
              short={short}
              onDownload={handleDownload}
              onShare={handleShare}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* Footer Message */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="text-center space-y-4"
      >
        <div className="glass rounded-xl p-6 max-w-2xl mx-auto">
          <h3 className="text-xl font-bold text-white mb-2">
            🚀 Ready to Go Viral?
          </h3>
          <p className="text-gray-400">
            Your AI-generated shorts are optimized for maximum engagement. 
            Each clip features powerful moments that will captivate your audience 
            and drive more views, likes, and shares.
          </p>
        </div>
        
        <div className="flex justify-center space-x-6 text-sm text-gray-500">
          <span>✨ AI-Powered</span>
          <span>🎯 Optimized</span>
          <span>📱 Mobile-Ready</span>
          <span>🔥 Viral-Ready</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
