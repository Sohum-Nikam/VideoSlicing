'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Clock, 
  Download, 
  Eye, 
  TrendingUp,
  Calendar,
  Filter,
  Search,
  Plus,
  MoreHorizontal,
  Scissors
} from 'lucide-react';
import Link from 'next/link';

interface Project {
  id: string;
  name: string;
  originalVideo: string;
  shortsGenerated: number;
  totalViews: number;
  createdAt: string;
  lastModified: string;
  status: 'completed' | 'processing' | 'failed';
  thumbnail: string;
}

interface DashboardStats {
  totalProjects: number;
  totalShorts: number;
  totalViews: number;
  avgShortsPerProject: number;
  successRate: number;
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    totalShorts: 0,
    totalViews: 0,
    avgShortsPerProject: 0,
    successRate: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'processing' | 'failed'>('all');

  // Mock data - in production, this would come from an API
  useEffect(() => {
    const mockProjects: Project[] = [
      {
        id: '1',
        name: 'Marketing Campaign Video',
        originalVideo: 'marketing_video.mp4',
        shortsGenerated: 5,
        totalViews: 125000,
        createdAt: '2024-01-15T10:30:00Z',
        lastModified: '2024-01-15T11:45:00Z',
        status: 'completed',
        thumbnail: '/thumbnails/marketing.jpg'
      },
      {
        id: '2',
        name: 'Product Demo',
        originalVideo: 'product_demo.mp4',
        shortsGenerated: 3,
        totalViews: 89000,
        createdAt: '2024-01-14T14:20:00Z',
        lastModified: '2024-01-14T15:30:00Z',
        status: 'completed',
        thumbnail: '/thumbnails/product.jpg'
      },
      {
        id: '3',
        name: 'Tutorial Series',
        originalVideo: 'tutorial.mp4',
        shortsGenerated: 0,
        totalViews: 0,
        createdAt: '2024-01-13T09:15:00Z',
        lastModified: '2024-01-13T09:15:00Z',
        status: 'processing',
        thumbnail: '/thumbnails/tutorial.jpg'
      },
      {
        id: '4',
        name: 'Interview Highlights',
        originalVideo: 'interview.mp4',
        shortsGenerated: 0,
        totalViews: 0,
        createdAt: '2024-01-12T16:45:00Z',
        lastModified: '2024-01-12T16:45:00Z',
        status: 'failed',
        thumbnail: '/thumbnails/interview.jpg'
      }
    ];

    setProjects(mockProjects);

    // Calculate stats
    const completedProjects = mockProjects.filter(p => p.status === 'completed');
    setStats({
      totalProjects: mockProjects.length,
      totalShorts: mockProjects.reduce((sum, p) => sum + p.shortsGenerated, 0),
      totalViews: mockProjects.reduce((sum, p) => sum + p.totalViews, 0),
      avgShortsPerProject: completedProjects.length > 0 
        ? completedProjects.reduce((sum, p) => sum + p.shortsGenerated, 0) / completedProjects.length 
        : 0,
      successRate: (completedProjects.length / mockProjects.length) * 100
    });
  }, []);

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.originalVideo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || project.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
    return views.toString();
  };

  return (
    <div className="min-h-screen animated-bg">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass border-b border-white/10 p-6"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
            <p className="text-gray-400">Manage your AI-generated video shorts</p>
          </div>
          
          <Link href="/upload">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-cyan-600 transition-all duration-300 neon-glow"
            >
              <Plus className="w-5 h-5" />
              <span>New Project</span>
            </motion.button>
          </Link>
        </div>
      </motion.header>

      <main className="py-8 px-4">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6"
          >
            <div className="glass rounded-xl p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{stats.totalProjects}</div>
                  <div className="text-gray-400 text-sm">Total Projects</div>
                </div>
              </div>
            </div>

            <div className="glass rounded-xl p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center">
                  <Scissors className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{stats.totalShorts}</div>
                  <div className="text-gray-400 text-sm">Shorts Generated</div>
                </div>
              </div>
            </div>

            <div className="glass rounded-xl p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{formatViews(stats.totalViews)}</div>
                  <div className="text-gray-400 text-sm">Total Views</div>
                </div>
              </div>
            </div>

            <div className="glass rounded-xl p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{stats.avgShortsPerProject.toFixed(1)}</div>
                  <div className="text-gray-400 text-sm">Avg per Project</div>
                </div>
              </div>
            </div>

            <div className="glass rounded-xl p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{stats.successRate.toFixed(0)}%</div>
                  <div className="text-gray-400 text-sm">Success Rate</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Search and Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass rounded-xl p-6"
          >
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:outline-none"
                />
              </div>
              
              <div className="flex space-x-2">
                {(['all', 'completed', 'processing', 'failed'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`
                      px-4 py-2 rounded-lg text-sm font-medium transition-colors
                      ${filterStatus === status
                        ? 'bg-purple-500 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }
                    `}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Projects Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                whileHover={{ y: -5 }}
                className="glass rounded-xl overflow-hidden group cursor-pointer"
              >
                {/* Thumbnail */}
                <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center">
                  <div className="text-4xl">🎬</div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{project.name}</h3>
                      <p className="text-gray-400 text-sm">{project.originalVideo}</p>
                    </div>
                    <div className={`
                      px-2 py-1 rounded-full text-xs font-medium
                      ${project.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                        project.status === 'processing' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'}
                    `}>
                      {project.status}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-gray-400">Shorts</div>
                      <div className="text-white font-semibold">{project.shortsGenerated}</div>
                    </div>
                    <div>
                      <div className="text-gray-400">Views</div>
                      <div className="text-white font-semibold">{formatViews(project.totalViews)}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-400">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(project.createdAt)}</span>
                    </div>
                    <button className="text-purple-400 hover:text-purple-300">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Action Buttons */}
                  {project.status === 'completed' && (
                    <div className="flex space-x-2">
                      <button className="flex-1 flex items-center justify-center space-x-2 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-300">
                        <Eye className="w-4 h-4" />
                        <span>View</span>
                      </button>
                      <button className="flex-1 flex items-center justify-center space-x-2 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-lg hover:from-cyan-600 hover:to-cyan-700 transition-all duration-300">
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Empty State */}
          {filteredProjects.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center">
                <BarChart3 className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">No Projects Found</h3>
              <p className="text-gray-400 mb-8">
                {searchTerm || filterStatus !== 'all' 
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Create your first AI-generated video shorts project!'
                }
              </p>
              <Link href="/upload">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-cyan-600 transition-all duration-300"
                >
                  Create New Project
                </motion.button>
              </Link>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
