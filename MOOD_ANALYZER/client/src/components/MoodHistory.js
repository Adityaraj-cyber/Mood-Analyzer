import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MoodHistory = ({ refreshTrigger }) => {
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMoodHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5001/api/mood/history');
      setMoods(response.data.moods || []);
      setError('');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to fetch mood history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMoodHistory();
  }, [refreshTrigger]);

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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading mood history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  if (moods.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400 text-6xl mb-4">ð</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Mood History Yet</h3>
        <p className="text-gray-600">Start analyzing your mood by uploading or capturing images!</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-900 mb-4">Your Recent Moods</h3>
      
      <div className="space-y-4">
        {moods.map((mood) => (
          <div key={mood._id} className="bg-gray-50 rounded-lg p-4 flex items-center space-x-4">
            <div className="text-4xl">{getEmotionEmoji(mood.emotion)}</div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 capitalize">{mood.emotion}</p>
                  <p className="text-sm text-gray-600">{formatDate(mood.createdAt)}</p>
                </div>
                {mood.imageUrl && (
                  <img
                    src={`http://localhost:5001${mood.imageUrl}`}
                    alt="Mood analysis"
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                )}
              </div>
              {mood.emotionScores && (
                <div className="mt-2 flex space-x-4 text-xs text-gray-600">
                  {Object.entries(mood.emotionScores)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 3)
                    .map(([emotion, score]) => (
                      <span key={emotion} className="flex items-center space-x-1">
                        <span>{getEmotionEmoji(emotion)}</span>
                        <span className="capitalize">{emotion}: {Math.round(score)}%</span>
                      </span>
                    ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MoodHistory;
