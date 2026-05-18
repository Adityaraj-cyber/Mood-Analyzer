import React, { useRef, useState } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';

const WebcamCapture = ({ onMoodAnalyzed }) => {
  const webcamRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [capturedImage, setCapturedImage] = useState(null);

  const capture = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setCapturedImage(imageSrc);
    setError('');
  };

  const retake = () => {
    setCapturedImage(null);
    setError('');
  };

  const analyzeImage = async () => {
    if (!capturedImage) {
      setError('Please capture an image first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Convert base64 to blob
      const response = await fetch(capturedImage);
      const blob = await response.blob();
      const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' });

      const formData = new FormData();
      formData.append('image', file);

      const analyzeResponse = await axios.post('http://localhost:5001/api/mood/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      onMoodAnalyzed(analyzeResponse.data);
      setCapturedImage(null);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to analyze image');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-900 mb-4">Capture Photo for Mood Analysis</h3>
      
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {!capturedImage ? (
          <div className="relative">
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="w-full rounded-lg"
              videoConstraints={{
                width: 640,
                height: 480,
                facingMode: 'user'
              }}
            />
            <button
              onClick={capture}
              className="absolute bottom-4 left-1/2 transform -translate-x-1/2 px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
            >
              Capture Photo
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <img
              src={capturedImage}
              alt="Captured"
              className="w-full rounded-lg"
            />
            <div className="flex justify-center space-x-4">
              <button
                onClick={analyzeImage}
                disabled={loading}
                className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Analyzing...' : 'Analyze Mood'}
              </button>
              <button
                onClick={retake}
                className="px-6 py-3 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Retake Photo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebcamCapture;
