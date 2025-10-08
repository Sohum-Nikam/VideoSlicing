'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, 
  Mic, 
  Brain, 
  Scissors, 
  CheckCircle, 
  AlertCircle,
  Clock,
  Zap
} from 'lucide-react';

interface ProgressStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  progress: number;
  estimatedTime?: number;
  actualTime?: number;
}

interface ProgressTimelineProps {
  steps: ProgressStep[];
  currentStep: string;
  overallProgress: number;
  onStepClick?: (stepId: string) => void;
}

export default function ProgressTimeline({
  steps,
  currentStep,
  overallProgress,
  onStepClick
}: ProgressTimelineProps) {
  
  const getStepIcon = (step: ProgressStep) => {
    const iconProps = { className: "w-5 h-5" };
    
    switch (step.id) {
      case 'upload':
        return <Upload {...iconProps} />;
      case 'transcribe':
        return <Mic {...iconProps} />;
      case 'analyze':
        return <Brain {...iconProps} />;
      case 'generate':
        return <Scissors {...iconProps} />;
      default:
        return <Clock {...iconProps} />;
    }
  };

  const getStepColor = (step: ProgressStep) => {
    switch (step.status) {
      case 'completed':
        return 'text-green-400 bg-green-500/20 border-green-500/30';
      case 'active':
        return 'text-purple-400 bg-purple-500/20 border-purple-500/30';
      case 'error':
        return 'text-red-400 bg-red-500/20 border-red-500/30';
      default:
        return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="glass rounded-2xl p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Processing Progress</h3>
            <p className="text-gray-400 text-sm">Real-time AI analysis pipeline</p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-bold gradient-text">{overallProgress}%</div>
          <div className="text-gray-400 text-sm">Complete</div>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-400">
          <span>Overall Progress</span>
          <span>{overallProgress}%</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-3">
          <motion.div
            className="h-3 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${overallProgress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {steps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`
              relative p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer
              ${getStepColor(step)}
              ${step.status === 'active' ? 'neon-glow' : ''}
              ${onStepClick ? 'hover:scale-105' : ''}
            `}
            onClick={() => onStepClick?.(step.id)}
          >
            <div className="flex items-center space-x-4">
              {/* Step Icon */}
              <div className={`
                w-12 h-12 rounded-full flex items-center justify-center transition-colors
                ${step.status === 'completed' ? 'bg-green-500' : 
                  step.status === 'active' ? 'bg-purple-500' :
                  step.status === 'error' ? 'bg-red-500' : 'bg-gray-600'}
              `}>
                {step.status === 'error' ? (
                  <AlertCircle className="w-5 h-5 text-white" />
                ) : step.status === 'completed' ? (
                  <CheckCircle className="w-5 h-5 text-white" />
                ) : (
                  getStepIcon(step)
                )}
              </div>

              {/* Step Content */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-semibold text-white">{step.title}</h4>
                  <div className="flex items-center space-x-2 text-sm">
                    {step.status === 'active' && (
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
                        <span className="text-purple-300">Processing...</span>
                      </div>
                    )}
                    {step.actualTime && (
                      <span className="text-gray-400">
                        {formatTime(step.actualTime)}
                      </span>
                    )}
                    {step.estimatedTime && step.status === 'pending' && (
                      <span className="text-gray-500">
                        ~{formatTime(step.estimatedTime)}
                      </span>
                    )}
                  </div>
                </div>
                
                <p className="text-sm text-gray-300 mb-2">{step.description}</p>
                
                {/* Individual Step Progress */}
                {step.status === 'active' && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>Progress</span>
                      <span>{step.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-600 rounded-full h-1">
                      <motion.div
                        className="h-1 bg-gradient-to-r from-purple-400 to-cyan-400 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${step.progress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Connection Line */}
            {index < steps.length - 1 && (
              <div className="absolute left-6 top-16 w-0.5 h-8 bg-gray-600" />
            )}
          </motion.div>
        ))}
      </div>

      {/* Current Step Details */}
      {steps.find(s => s.status === 'active') && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-lg p-4 border border-purple-500/20"
        >
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
            <span className="text-purple-300 font-medium">Currently Processing</span>
          </div>
          <p className="text-white text-sm">
            {steps.find(s => s.status === 'active')?.description}
          </p>
        </motion.div>
      )}

      {/* Estimated Time Remaining */}
      {steps.some(s => s.status === 'pending' || s.status === 'active') && (
        <div className="text-center">
          <div className="text-gray-400 text-sm mb-1">Estimated time remaining</div>
          <div className="text-lg font-bold text-white">
            {formatTime(
              steps
                .filter(s => s.status === 'pending' || s.status === 'active')
                .reduce((total, step) => total + (step.estimatedTime || 0), 0)
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
