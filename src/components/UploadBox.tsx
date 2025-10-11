'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Upload, Video, AlertCircle, CheckCircle } from 'lucide-react';
import { UploadedFile } from '@/types';

interface UploadBoxProps {
  onUpload: (file: UploadedFile) => void;
  isUploading: boolean;
}

export default function UploadBox({ onUpload, isUploading }: UploadBoxProps) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setError(null);
    setUploadProgress(0);

    // Validate file type
    const allowedTypes = ['video/mp4', 'video/mov', 'video/quicktime'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload MP4 or MOV files only.');
      return;
    }

    // Validate file size (2GB max)
    const maxSize = 2 * 1024 * 1024 * 1024; // 2GB
    if (file.size > maxSize) {
      setError('File too large. Maximum size is 2GB.');
      return;
    }

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      // Create object URL for preview
      const url = URL.createObjectURL(file);

      const uploadedFile: UploadedFile = {
        name: file.name,
        size: file.size,
        type: file.type,
        url,
        file, // Pass the actual File object
      };

      // Complete upload
      setTimeout(() => {
        setUploadProgress(100);
        clearInterval(progressInterval);
        onUpload(uploadedFile);
      }, 1000);

    } catch (err) {
      setError('Failed to upload file. Please try again.');
      console.error('Upload error:', err);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/mp4': ['.mp4'],
      'video/mov': ['.mov'],
      'video/quicktime': ['.mov']
    },
    multiple: false,
    disabled: isUploading
  });


  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
          transition-all duration-300 ease-in-out
          ${isDragActive 
            ? 'border-purple-500 bg-purple-500/10 scale-105' 
            : 'border-gray-600 hover:border-purple-400 hover:bg-purple-500/5'
          }
          ${isUploading ? 'pointer-events-none opacity-50' : ''}
          glass
        `}
      >
        <input {...getInputProps()} />
        
        <motion.div
          animate={{ 
            scale: isDragActive ? 1.1 : 1,
            rotate: isDragActive ? 5 : 0 
          }}
          transition={{ type: "spring", stiffness: 300 }}
          className="flex flex-col items-center space-y-6"
        >
          <div className="relative">
            <motion.div
              animate={{ 
                rotate: isUploading ? 360 : 0,
                scale: isDragActive ? 1.2 : 1 
              }}
              transition={{ 
                rotate: { duration: 2, repeat: isUploading ? Infinity : 0, ease: "linear" },
                scale: { type: "spring", stiffness: 300 }
              }}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center"
            >
              {isUploading ? (
                <Upload className="w-8 h-8 text-white animate-pulse" />
              ) : (
                <Video className="w-8 h-8 text-white" />
              )}
            </motion.div>
            
            {isUploading && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
              >
                <CheckCircle className="w-4 h-4 text-white" />
              </motion.div>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-bold gradient-text">
              {isDragActive ? 'Drop your video here' : 'Upload Your Video'}
            </h3>
            <p className="text-gray-400">
              Drag and drop your video file, or click to browse
            </p>
            <p className="text-sm text-gray-500">
              Supports MP4, MOV • Max 2GB
            </p>
          </div>

          {isUploading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full space-y-2"
            >
              <div className="flex justify-between text-sm text-gray-400">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <motion.div
                  className="h-2 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center space-x-2 text-red-400 bg-red-500/10 px-4 py-2 rounded-lg"
            >
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </motion.div>
          )}
        </motion.div>

        {/* Animated background particles */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-purple-500/20 rounded-full"
              animate={{
                x: [0, 100, 0],
                y: [0, -100, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                delay: i * 0.5,
                ease: "easeInOut"
              }}
              style={{
                left: `${20 + i * 15}%`,
                top: `${30 + i * 10}%`,
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}