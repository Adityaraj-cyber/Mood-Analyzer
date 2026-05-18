import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Upload, Camera, History, TrendingUp } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import UploadComponent from "../components/Upload";
import WebcamCapture from "../components/WebcamCapture";
import Card from "../components/common/Card";
import Loader from "../components/common/Loader";
import { useApi } from "../hooks/useApi";
import { useNotification } from "../context/NotificationContext";
import api from "../services/api";
import { moodEmojis, getImageUrl } from "../utils/config";

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({
    totalAnalyses: 0,
    mostCommonMood: "neutral",
    recentMood: null,
  });

  const { showSuccess } = useNotification();
  const { execute: fetchHistory, loading } = useApi(api.getHistory);

  const loadHistory = useCallback(async () => {
    try {
      const response = await fetchHistory();
      const moods = response.data.moods || [];
      setHistory(moods);

      // Calculate stats
      if (moods.length > 0) {
        const moodCounts = moods.reduce((acc, mood) => {
          acc[mood.emotion] = (acc[mood.emotion] || 0) + 1;
          return acc;
        }, {});

        const mostCommon = Object.keys(moodCounts).reduce((a, b) =>
          moodCounts[a] > moodCounts[b] ? a : b
        );

        setStats({
          totalAnalyses: moods.length,
          mostCommonMood: mostCommon,
          recentMood: moods[0],
        });
      }
    } catch (err) {
      // Error handled by useApi
    }
  }, [fetchHistory]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleNewMood = useCallback(() => {
    showSuccess("Mood analyzed successfully!");
    loadHistory();
  }, [showSuccess, loadHistory]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  };

  return (
    <div className="page-container">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="text-center">
            <h1 className="text-3xl font-bold text-secondary-900 mb-2">
              Welcome to Mood Analyzer
            </h1>
            <p className="text-secondary-600 text-lg">
              Discover your emotions through AI-powered analysis
            </p>
          </motion.div>

          {/* Stats Cards */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg mx-auto mb-4">
                <TrendingUp className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="text-2xl font-bold text-secondary-900">{stats.totalAnalyses}</h3>
              <p className="text-secondary-600">Total Analyses</p>
            </Card>

            <Card className="text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-success-100 rounded-lg mx-auto mb-4">
                <span className="text-2xl">{moodEmojis[stats.mostCommonMood] || '😐'}</span>
              </div>
              <h3 className="text-lg font-semibold text-secondary-900 capitalize">
                {stats.mostCommonMood}
              </h3>
              <p className="text-secondary-600">Most Common Mood</p>
            </Card>

            <Card className="text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-warning-100 rounded-lg mx-auto mb-4">
                <History className="h-6 w-6 text-warning-600" />
              </div>
              <h3 className="text-lg font-semibold text-secondary-900">
                {stats.recentMood ? new Date(stats.recentMood.createdAt).toLocaleDateString() : 'None'}
              </h3>
              <p className="text-secondary-600">Last Analysis</p>
            </Card>
          </motion.div>

          {/* Analysis Tools */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <div className="flex items-center space-x-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-lg">
                  <Upload className="h-5 w-5 text-primary-600" />
                </div>
                <h2 className="text-xl font-semibold text-secondary-900">Upload Image</h2>
              </div>
              <UploadComponent onNewMood={handleNewMood} />
            </Card>

            <Card>
              <div className="flex items-center space-x-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 bg-secondary-100 rounded-lg">
                  <Camera className="h-5 w-5 text-secondary-600" />
                </div>
                <h2 className="text-xl font-semibold text-secondary-900">Live Camera</h2>
              </div>
              <WebcamCapture onNewMood={handleNewMood} />
            </Card>
          </motion.div>

          {/* Mood History */}
          <motion.div variants={itemVariants}>
            <Card>
              <div className="flex items-center space-x-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-lg">
                  <History className="h-5 w-5 text-primary-600" />
                </div>
                <h2 className="text-xl font-semibold text-secondary-900">Mood History</h2>
              </div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader size="lg" />
                </div>
              ) : history.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">📊</div>
                  <p className="text-secondary-600">No mood analyses yet. Start by uploading an image or using your camera!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.slice(0, 10).map((item, index) => (
                    <motion.div
                      key={item._id || item.id || index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <img
                          src={getImageUrl(item.imageUrl)}
                          alt="mood"
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-2xl">{moodEmojis[item.emotion] || '😐'}</span>
                            <span className="font-medium text-secondary-900 capitalize">
                              {item.emotion}
                            </span>
                          </div>
                          <p className="text-sm text-secondary-500">
                            {new Date(item.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-secondary-500">Confidence</div>
                        <div className="font-medium text-secondary-900">
                          {item.confidence ? `${Math.round(item.confidence * 100)}%` : 'N/A'}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
