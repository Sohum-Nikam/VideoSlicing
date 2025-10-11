'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Sparkles, 
  Zap, 
  Brain, 
  Scissors, 
  TrendingUp,
  ArrowRight,
  Star,
  Users,
  Clock
} from 'lucide-react';
import Link from 'next/link';

// Deterministic random number generator
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Pre-calculated particle positions to avoid hydration mismatches
const particlePositions = Array.from({ length: 50 }, (_, i) => ({
  left: seededRandom(i * 10) * 100,
  top: seededRandom(i * 20 + 1) * 100,
  delay: seededRandom(i * 30 + 2) * 2,
  duration: 3 + seededRandom(i * 40 + 3) * 2
}));

export default function Home() {
  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      description: 'Advanced Whisper transcription and GPT-4 power word detection'
    },
    {
      icon: Scissors,
      title: 'Smart Video Slicing',
      description: 'Automatically cut clips around emotionally impactful moments'
    },
    {
      icon: Zap,
      title: 'Power Word Highlighting',
      description: 'Dynamic visual effects that make key moments pop'
    },
    {
      icon: TrendingUp,
      title: 'Viral Optimization',
      description: 'Engineered for maximum engagement and social media success'
    }
  ];

  const stats = [
    { icon: Users, value: '10K+', label: 'Creators' },
    { icon: Star, value: '50M+', label: 'Views Generated' },
    { icon: Clock, value: '95%', label: 'Time Saved' },
    { icon: Sparkles, value: '4.9★', label: 'Rating' }
  ];

  return (
    <div className="min-h-screen animated-bg">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Video Placeholder */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-cyan-900/20" />
        
        {/* Floating Particles */}
        <div className="absolute inset-0 overflow-hidden">
          {particlePositions.map((pos, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white/20 rounded-full"
              animate={{
                x: [0, 100, 0],
                y: [0, -100, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: pos.duration,
                repeat: Infinity,
                delay: pos.delay,
                ease: "easeInOut"
              }}
              style={{
                left: `${pos.left}%`,
                top: `${pos.top}%`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 text-center px-4 max-w-6xl mx-auto">
          {/* Logo */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="mb-8"
          >
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center neon-glow">
              <Play className="w-12 h-12 text-white ml-1" />
            </div>
          </motion.div>

          {/* Main Heading */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="space-y-6 mb-12"
          >
            <h1 className="text-6xl md:text-8xl font-bold gradient-text leading-tight">
              CineSlice
            </h1>
            <p className="text-2xl md:text-3xl text-gray-300 font-light">
              Transform Long Videos Into{' '}
              <motion.span
                className="gradient-text font-bold"
                animate={{ 
                  textShadow: [
                    '0 0 20px rgba(139, 92, 246, 0.5)',
                    '0 0 40px rgba(139, 92, 246, 0.8)',
                    '0 0 20px rgba(139, 92, 246, 0.5)'
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Viral Shorts
              </motion.span>
            </p>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              AI-powered video editing that automatically finds and highlights 
              the most engaging moments from your content. Create stunning shorts 
              in seconds, not hours.
            </p>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16"
          >
            <Link href="/upload">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-xl font-bold text-lg hover:from-purple-600 hover:to-cyan-600 transition-all duration-300 neon-glow"
              >
                <Sparkles className="w-6 h-6" />
                <span>Create Shorts Now</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </Link>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center space-x-3 px-8 py-4 glass text-white rounded-xl font-semibold text-lg hover:bg-white/10 transition-all duration-300"
            >
              <Play className="w-6 h-6" />
              <span>Watch Demo</span>
            </motion.button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2 + index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center">
                  <stat.icon className="w-8 h-8 text-purple-400" />
                </div>
                <div className="text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-gray-400 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-6">
              Powered by Advanced AI
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Our cutting-edge technology combines Whisper transcription, GPT-4 analysis, 
              and FFmpeg processing to create the perfect shorts automatically.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="glass rounded-2xl p-8 text-center group hover:neon-glow transition-all duration-300"
              >
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-4">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 bg-gradient-to-r from-purple-900/10 to-cyan-900/10">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-6">
              How It Works
            </h2>
            <p className="text-xl text-gray-400">
              Three simple steps to viral content
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Upload Your Video',
                description: 'Drop your long-form video (MP4/MOV, up to 2GB) and let our AI analyze it.',
                icon: '📹'
              },
              {
                step: '02',
                title: 'AI Analysis',
                description: 'Whisper transcribes audio while GPT-4 identifies emotionally powerful moments.',
                icon: '🧠'
              },
              {
                step: '03',
                title: 'Generate Shorts',
                description: 'Get multiple optimized clips with captions and power word highlighting.',
                icon: '✨'
              }
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="text-center"
              >
                <div className="text-6xl mb-4">{step.icon}</div>
                <div className="text-purple-400 font-bold text-lg mb-2">{step.step}</div>
                <h3 className="text-2xl font-bold text-white mb-4">{step.title}</h3>
                <p className="text-gray-400">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <h2 className="text-4xl md:text-5xl font-bold gradient-text">
              Ready to Go Viral?
            </h2>
            <p className="text-xl text-gray-400">
              Join thousands of creators who are already using CineSlice 
              to create engaging content that drives results.
            </p>
            <Link href="/upload">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-12 py-4 bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-xl font-bold text-xl hover:from-purple-600 hover:to-cyan-600 transition-all duration-300 neon-glow"
              >
                Start Creating Now
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}