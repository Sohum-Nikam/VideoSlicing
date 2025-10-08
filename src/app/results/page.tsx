'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, Download } from 'lucide-react';
import Link from 'next/link';
import ResultsGrid from '@/components/ResultsGrid';
import { GeneratedShort } from '@/types';

// Mock data for demonstration
const mockShorts: GeneratedShort[] = [
  {
    id: 'short_1',
    title: 'The Breakthrough Moment',
    duration: 30,
    startTime: 45,
    endTime: 75,
    powerWord: {
      word: 'breakthrough',
      startTime: 50,
      endTime: 55,
      confidence: 0.92
    },
    filePath: '/generated/short_1.mp4',
    thumbnailPath: '/generated/short_1_thumb.jpg',
    captions: [
      { text: 'This is the breakthrough moment', start: 50, end: 55 },
      { text: 'that changed everything', start: 55, end: 60 }
    ]
  },
  {
    id: 'short_2',
    title: 'Unstoppable Force',
    duration: 30,
    startTime: 120,
    endTime: 150,
    powerWord: {
      word: 'unstoppable',
      startTime: 125,
      endTime: 130,
      confidence: 0.88
    },
    filePath: '/generated/short_2.mp4',
    thumbnailPath: '/generated/short_2_thumb.jpg',
    captions: [
      { text: 'We became an unstoppable force', start: 125, end: 130 },
      { text: 'driving innovation forward', start: 130, end: 135 }
    ]
  },
  {
    id: 'short_3',
    title: 'Journey to Success',
    duration: 30,
    startTime: 200,
    endTime: 230,
    powerWord: {
      word: 'journey',
      startTime: 205,
      endTime: 210,
      confidence: 0.85
    },
    filePath: '/generated/short_3.mp4',
    thumbnailPath: '/generated/short_3_thumb.jpg',
    captions: [
      { text: 'This journey taught us everything', start: 205, end: 210 },
      { text: 'about perseverance and growth', start: 210, end: 215 }
    ]
  }
];

export default function ResultsPage() {
  const [shorts, setShorts] = useState<GeneratedShort[]>([]);
  const [isRegenerating, setIsRegenerating] = useState(false);

  useEffect(() => {
    // In a real app, you would fetch the generated shorts from the API
    // For now, we'll use mock data
    setShorts(mockShorts);
  }, []);

  const handleDownloadAll = () => {
    shorts.forEach((short, index) => {
      setTimeout(() => {
        const link = document.createElement('a');
        link.href = short.filePath;
        link.download = `${short.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.mp4`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, index * 500); // Stagger downloads
    });
  };

  const handleShareAll = async () => {
    const shareText = `Check out these amazing AI-generated video shorts created with CineSlice! 🎬✨\n\n${shorts.map(short => `• ${short.title}`).join('\n')}\n\nCreated with CineSlice - AI Video Shorts Generator`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My AI-Generated Video Shorts',
          text: shareText,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
        // Fallback to copying to clipboard
        navigator.clipboard.writeText(shareText);
      }
    } else {
      // Fallback to copying to clipboard
      navigator.clipboard.writeText(shareText);
    }
  };

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    
    // Simulate regeneration process
    setTimeout(() => {
      // In a real app, you would call the API to regenerate shorts
      setShorts([...mockShorts]); // Refresh with new data
      setIsRegenerating(false);
    }, 3000);
  };

  return (
    <div className="min-h-screen animated-bg">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass border-b border-white/10 p-4"
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/upload">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center space-x-2 text-white hover:text-purple-400 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Upload</span>
            </motion.button>
          </Link>
          
          <Link href="/">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center space-x-2 text-white hover:text-purple-400 transition-colors"
            >
              <Home className="w-5 h-5" />
              <span>CineSlice</span>
            </motion.button>
          </Link>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="py-12 px-4">
        {shorts.length > 0 ? (
          <ResultsGrid
            shorts={shorts}
            onDownloadAll={handleDownloadAll}
            onShareAll={handleShareAll}
            onRegenerate={handleRegenerate}
            isRegenerating={isRegenerating}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center">
              <Download className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold gradient-text mb-4">
              No Shorts Generated Yet
            </h2>
            <p className="text-gray-400 mb-8">
              Upload a video and generate your first AI-powered shorts!
            </p>
            <Link href="/upload">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-cyan-600 transition-all duration-300"
              >
                Create Shorts Now
              </motion.button>
            </Link>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="glass border-t border-white/10 p-8 mt-20"
      >
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex justify-center space-x-8 mb-6">
            <Link href="/" className="text-gray-400 hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/upload" className="text-gray-400 hover:text-white transition-colors">
              Upload
            </Link>
            <Link href="/results" className="text-gray-400 hover:text-white transition-colors">
              Results
            </Link>
          </div>
          <p className="text-gray-500 text-sm">
            © 2024 CineSlice. Powered by AI. Built with Next.js, TypeScript, and Framer Motion.
          </p>
        </div>
      </motion.footer>
    </div>
  );
}
