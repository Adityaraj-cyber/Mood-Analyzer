import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ImageUpload from '../components/ImageUpload';
import WebcamCapture from '../components/WebcamCapture';
import MoodHistory from '../components/MoodHistory';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('upload');
  const [moodResult, setMoodResult] = useState(null);
  const [refreshHistory, setRefreshHistory] = useState(0);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleMoodAnalyzed = (result) => {
    setMoodResult(result);
    setRefreshHistory(prev => prev + 1); // Trigger history refresh
  };

  const getEmotionEmoji = (emotion) => {
    const emojis = {
      happy: 'ð',
      sad: 'ð¢',
      angry: 'ð',
      fear: 'ð¨',
      surprise: 'ð',
      disgust: 'ð¤¢',
      neutral: 'ð'
    };
    return emojis[emotion] || 'ð';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Mood Analyzer</h1>
              <p className="text-sm text-gray-600">Welcome back, {user?.name || 'User'}!</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mood Result Display */}
        {moodResult && (
          <div className="mb-8 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Mood Analysis</h2>
            <div className="flex items-center space-x-4">
              <div className="text-6xl">{getEmotionEmoji(moodResult.emotion)}</div>
              <div>
                <p className="text-2xl font-bold text-gray-900 capitalize">{moodResult.emotion}</p>
                <p className="text-sm text-gray-600">Detected emotion</p>
              </div>
            </div>
            {moodResult.emotionScores && (
              <div className="mt-4 grid grid-cols-3 gap-4">
                {Object.entries(moodResult.emotionScores).slice(0, 6).map(([emotion, score]) => (
                  <div key={emotion} className="text-center">
                    <div className="text-lg">{getEmotionEmoji(emotion)}</div>
                    <p className="text-xs text-gray-600 capitalize">{emotion}</p>
                    <p className="text-sm font-medium">{Math.round(score)}%</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('upload')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'upload'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Upload Image
              </button>
              <button
                onClick={() => setActiveTab('webcam')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'webcam'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Webcam Capture
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'history'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Mood History
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-md p-6">
          {activeTab === 'upload' && (
            <ImageUpload onMoodAnalyzed={handleMoodAnalyzed} />
          )}
          {activeTab === 'webcam' && (
            <WebcamCapture onMoodAnalyzed={handleMoodAnalyzed} />
          )}
          {activeTab === 'history' && (
            <MoodHistory refreshTrigger={refreshHistory} />
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
