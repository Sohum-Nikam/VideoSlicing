'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, Settings, Zap } from 'lucide-react';
import Link from 'next/link';
import UploadBox from '@/components/UploadBox';
import OptionsPanel from '@/components/OptionsPanel';
import ProcessingOverlay from '@/components/ProcessingOverlay';
import PowerWordHeatmap from '@/components/PowerWordHeatmap';
import ProgressTimeline from '@/components/ProgressTimeline';
import { UploadedFile, ShortConfig, ProcessingStatus, VideoAnalysis } from '@/types';

export default function UploadPage() {
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [config, setConfig] = useState<ShortConfig>({
    numberOfShorts: 3,
    duration: 30
  });
  const [processingStatus, setProcessingStatus] = useState<ProcessingStatus | null>(null);
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null);
  const [powerWords, setPowerWords] = useState<any[]>([]);
  const [heatmapData, setHeatmapData] = useState<any[]>([]);
  const [serverFilePath, setServerFilePath] = useState<string>(''); // Store server file path

  const handleUpload = async (file: UploadedFile) => {
    setUploadedFile(file);
    setIsUploading(true);
    
    try {
      // Step 1: Upload file to server
      setProcessingStatus({
        stage: 'uploading',
        progress: 50,
        message: 'Uploading video to server...'
      });

      // Create FormData for file upload
      const formData = new FormData();
      
      // Use the actual File object if available, otherwise create from URL
      if (file.file) {
        // Use the actual File object directly
        formData.append('video', file.file);
      } else {
        // Fallback: Convert the client-side file to a Blob (less reliable)
        const response = await fetch(file.url);
        const blob = await response.blob();
        const serverFile = new File([blob], file.name, { type: file.type });
        formData.append('video', serverFile);
      }

      // Upload to server API
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const uploadResult = await uploadResponse.json();
      setServerFilePath(uploadResult.data.filePath); // Store the server file path

      setProcessingStatus({
        stage: 'uploading',
        progress: 100,
        message: 'Video uploaded successfully!'
      });

      // Step 2: Transcribe
      setTimeout(() => {
        setProcessingStatus({
          stage: 'transcribing',
          progress: 25,
          message: 'Transcribing audio with Whisper...'
        });
      }, 1000);

      // Step 3: Analyze power words
      setTimeout(() => {
        setProcessingStatus({
          stage: 'analyzing',
          progress: 50,
          message: 'Detecting power words with GPT-4...'
        });
      }, 3000);

      // Call transcribe API
      const transcribeResponse = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filePath: uploadResult.data.filePath })
      });

      if (!transcribeResponse.ok) {
        const errorData = await transcribeResponse.json();
        throw new Error(errorData.error || 'Transcription failed');
      }

      const transcribeResult = await transcribeResponse.json();
      
      const powerWordsResponse = await fetch('/api/powerwords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          captions: transcribeResult.data.captions,
          videoDuration: transcribeResult.data.duration
        })
      });

      if (!powerWordsResponse.ok) {
        const errorData = await powerWordsResponse.json();
        throw new Error(errorData.error || 'Power words analysis failed');
      }

      const powerWordsResult = await powerWordsResponse.json();
      
      setAnalysis({
        captions: transcribeResult.data.captions,
        powerWords: powerWordsResult.data.powerWords,
        duration: transcribeResult.data.duration
      });
      
      setPowerWords(powerWordsResult.data.powerWords);
      setHeatmapData(powerWordsResult.data.heatmapData);

      setProcessingStatus({
        stage: 'complete',
        progress: 100,
        message: 'Analysis complete! Ready to generate shorts.'
      });

      setTimeout(() => {
        setProcessingStatus(null);
        setShowOptions(true);
        setIsUploading(false);
      }, 2000);

    } catch (error: any) {
      console.error('Upload error:', error);
      setProcessingStatus({
        stage: 'error',
        progress: 0,
        message: error.message || 'Failed to analyze video. Please try again.'
      });
      setIsUploading(false);
    }
  };

  const handleGenerate = async () => {
    if (!analysis) return;

    setProcessingStatus({
      stage: 'generating',
      progress: 0,
      message: 'Generating your video shorts...'
    });

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filePath: serverFilePath, // Use the stored server file path
          captions: analysis.captions,
          powerWords: analysis.powerWords,
          shortDuration: config.duration,
          numShorts: config.numberOfShorts,
          quality: 'high',
          includeSubtitles: true,
          includeHighlights: true
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Generation failed');
      }

      const result = await response.json();

      setProcessingStatus({
        stage: 'complete',
        progress: 100,
        message: 'Your shorts are ready!'
      });

      setTimeout(() => {
        setProcessingStatus(null);
        window.location.href = '/results';
      }, 2000);

    } catch (error: any) {
      console.error('Generation error:', error);
      setProcessingStatus({
        stage: 'error',
        progress: 0,
        message: error.message || 'Failed to generate shorts. Please try again.'
      });
    }
  };

  const handleCloseProcessing = () => {
    setProcessingStatus(null);
  };

  const handleTimeClick = (time: number) => {
    // Jump to specific time in video (if video player is available)
    console.log('Jump to time:', time);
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
          <Link href="/">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center space-x-2 text-white hover:text-purple-400 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </motion.button>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 text-white hover:text-purple-400 transition-colors"
              >
                <Settings className="w-5 h-5" />
                <span>Dashboard</span>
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
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="py-12 px-4">
        <div className="max-w-7xl mx-auto space-y-8">
          {!showOptions ? (
            <>
              {/* Upload Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center mb-12"
              >
                <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-6">
                  Upload Your Video
                </h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                  Drop your long-form video and let our AI transform it into 
                  engaging shorts that will captivate your audience.
                </p>
              </motion.div>

              <UploadBox 
                onUpload={handleUpload}
                isUploading={isUploading}
              />

              {/* Uploaded File Info */}
              {uploadedFile && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className="glass rounded-xl p-6 max-w-2xl mx-auto"
                >
                  <h3 className="text-xl font-bold text-white mb-4">Uploaded File</h3>
                  <div className="space-y-2 text-gray-300">
                    <div className="flex justify-between">
                      <span>Name:</span>
                      <span className="text-white">{uploadedFile.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Size:</span>
                      <span className="text-white">
                        {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="text-white">{uploadedFile.type}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Options Panel */}
              <div className="lg:col-span-1">
                <OptionsPanel
                  config={config}
                  onConfigChange={setConfig}
                  onGenerate={handleGenerate}
                  isGenerating={!!processingStatus}
                />
              </div>

              {/* Analysis Results */}
              <div className="lg:col-span-2 space-y-6">
                {/* Power Word Heatmap */}
                {heatmapData.length > 0 && (
                  <PowerWordHeatmap
                    heatmapData={heatmapData}
                    videoDuration={analysis?.duration || 0}
                    powerWords={powerWords}
                    onTimeClick={handleTimeClick}
                  />
                )}

                {/* Progress Timeline */}
                {processingStatus && (
                  <ProgressTimeline
                    steps={[
                      {
                        id: 'upload',
                        title: 'Upload Complete',
                        description: 'Video file uploaded successfully',
                        status: 'completed',
                        progress: 100
                      },
                      {
                        id: 'transcribe',
                        title: 'Transcription Complete',
                        description: 'Audio transcribed with Whisper AI',
                        status: 'completed',
                        progress: 100
                      },
                      {
                        id: 'analyze',
                        title: 'Analysis Complete',
                        description: 'Power words detected with GPT-4',
                        status: 'completed',
                        progress: 100
                      },
                      {
                        id: 'generate',
                        title: 'Generating Shorts',
                        description: 'Creating video clips with FFmpeg',
                        status: processingStatus.stage === 'generating' ? 'active' : 'pending',
                        progress: processingStatus.progress
                      }
                    ]}
                    currentStep={processingStatus.stage}
                    overallProgress={processingStatus.progress}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Processing Overlay */}
      {processingStatus && (
        <ProcessingOverlay
          status={processingStatus}
          onClose={handleCloseProcessing}
        />
      )}
    </div>
  );
}