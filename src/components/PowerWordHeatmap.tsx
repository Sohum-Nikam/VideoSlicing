'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { TrendingUp, Zap, Clock } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface HeatmapData {
  time: number;
  intensity: number;
  wordCount: number;
}

interface PowerWordHeatmapProps {
  heatmapData: HeatmapData[];
  videoDuration: number;
  powerWords: Array<{
    word: string;
    startTime: number;
    endTime: number;
    weight: number;
    context: string;
  }>;
  onTimeClick?: (time: number) => void;
}

export default function PowerWordHeatmap({
  heatmapData,
  videoDuration,
  powerWords,
  onTimeClick
}: PowerWordHeatmapProps) {
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const chartData = {
    labels: heatmapData.map(d => formatTime(d.time)),
    datasets: [
      {
        label: 'Power Word Intensity',
        data: heatmapData.map(d => d.intensity),
        borderColor: 'rgb(139, 92, 246)',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgb(139, 92, 246)',
        pointBorderColor: 'rgb(255, 255, 255)',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Word Count',
        data: heatmapData.map(d => d.wordCount),
        borderColor: 'rgb(6, 182, 212)',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        borderWidth: 2,
        fill: false,
        tension: 0.4,
        pointBackgroundColor: 'rgb(6, 182, 212)',
        pointBorderColor: 'rgb(255, 255, 255)',
        pointBorderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        yAxisID: 'y1',
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    onClick: (event: any, elements: any[]) => {
      if (elements.length > 0 && onTimeClick) {
        const dataIndex = elements[0].index;
        const time = heatmapData[dataIndex].time;
        onTimeClick(time);
      }
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: 'rgb(255, 255, 255)',
          font: {
            size: 12,
            weight: 'bold' as const
          }
        }
      },
      title: {
        display: true,
        text: 'Power Word Density Over Time',
        color: 'rgb(255, 255, 255)',
        font: {
          size: 16,
          weight: 'bold' as const
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'rgb(255, 255, 255)',
        bodyColor: 'rgb(255, 255, 255)',
        borderColor: 'rgb(139, 92, 246)',
        borderWidth: 1,
        callbacks: {
          title: (context: any) => {
            const dataIndex = context[0].dataIndex;
            const time = heatmapData[dataIndex].time;
            return `Time: ${formatTime(time)}`;
          },
          label: (context: any) => {
            const dataIndex = context.dataIndex;
            const data = heatmapData[dataIndex];
            
            if (context.datasetIndex === 0) {
              return `Intensity: ${(data.intensity * 100).toFixed(1)}%`;
            } else {
              return `Words: ${data.wordCount}`;
            }
          },
          afterBody: (context: any) => {
            const dataIndex = context[0].dataIndex;
            const time = heatmapData[dataIndex].time;
            
            // Find power words at this time
            const wordsAtTime = powerWords.filter(pw => 
              pw.startTime >= time && pw.startTime < time + (videoDuration / heatmapData.length)
            );
            
            if (wordsAtTime.length > 0) {
              return [
                '',
                'Power Words:',
                ...wordsAtTime.map(pw => `• ${pw.word} (${(pw.weight * 100).toFixed(0)}%)`)
              ];
            }
            return [];
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Time',
          color: 'rgb(255, 255, 255)',
          font: {
            size: 12,
            weight: 'bold' as const
          }
        },
        ticks: {
          color: 'rgb(200, 200, 200)',
          maxTicksLimit: 10
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
          drawBorder: false
        }
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Intensity',
          color: 'rgb(255, 255, 255)',
          font: {
            size: 12,
            weight: 'bold' as const
          }
        },
        ticks: {
          color: 'rgb(200, 200, 200)',
          callback: function(value: any) {
            return `${(value * 100).toFixed(0)}%`;
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
          drawBorder: false
        },
        min: 0,
        max: 1
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Word Count',
          color: 'rgb(255, 255, 255)',
          font: {
            size: 12,
            weight: 'bold' as const
          }
        },
        ticks: {
          color: 'rgb(200, 200, 200)'
        },
        grid: {
          drawOnChartArea: false,
        },
        min: 0
      }
    }
  };

  // Calculate statistics
  const maxIntensity = Math.max(...heatmapData.map(d => d.intensity));
  const avgIntensity = heatmapData.reduce((sum, d) => sum + d.intensity, 0) / heatmapData.length;
  const totalWords = powerWords.length;
  const peakTime = heatmapData.find(d => d.intensity === maxIntensity)?.time || 0;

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
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Power Word Heatmap</h3>
            <p className="text-gray-400 text-sm">Visual analysis of emotional intensity over time</p>
          </div>
        </div>
        
        <div className="flex space-x-4 text-sm">
          <div className="text-center">
            <div className="text-purple-400 font-bold">{(maxIntensity * 100).toFixed(0)}%</div>
            <div className="text-gray-400">Peak</div>
          </div>
          <div className="text-center">
            <div className="text-cyan-400 font-bold">{totalWords}</div>
            <div className="text-gray-400">Words</div>
          </div>
          <div className="text-center">
            <div className="text-yellow-400 font-bold">{formatTime(peakTime)}</div>
            <div className="text-gray-400">Peak Time</div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-80 relative">
        <Line data={chartData} options={options} />
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-3 gap-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-r from-purple-500/10 to-purple-600/10 rounded-lg p-4 border border-purple-500/20"
        >
          <div className="flex items-center space-x-2 mb-2">
            <Zap className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-medium text-purple-300">Average Intensity</span>
          </div>
          <div className="text-2xl font-bold text-white">
            {(avgIntensity * 100).toFixed(1)}%
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-r from-cyan-500/10 to-cyan-600/10 rounded-lg p-4 border border-cyan-500/20"
        >
          <div className="flex items-center space-x-2 mb-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium text-cyan-300">Duration</span>
          </div>
          <div className="text-2xl font-bold text-white">
            {formatTime(videoDuration)}
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 rounded-lg p-4 border border-yellow-500/20"
        >
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-medium text-yellow-300">Peak Moment</span>
          </div>
          <div className="text-2xl font-bold text-white">
            {formatTime(peakTime)}
          </div>
        </motion.div>
      </div>

      {/* Instructions */}
      <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg p-4 border border-blue-500/20">
        <p className="text-blue-300 text-sm">
          💡 <strong>Tip:</strong> Click on any point in the chart to jump to that moment in the video. 
          Higher intensity areas indicate more powerful emotional moments perfect for shorts.
        </p>
      </div>
    </motion.div>
  );
}
