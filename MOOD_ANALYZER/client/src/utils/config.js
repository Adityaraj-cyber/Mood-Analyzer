// Environment configuration
export const config = {
  API_BASE_URL: process.env.REACT_APP_API_URL || "http://localhost:5001/api",
  APP_NAME: "Mood Analyzer",
  VERSION: "1.0.0",
};

// API endpoints
export const endpoints = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
  },
  mood: {
    analyze: "/mood/analyze",
    history: "/mood/history",
  },
};

// Helper function to get full API URL
export const getApiUrl = (endpoint) => `${config.API_BASE_URL}${endpoint}`;

// Helper function to get image URL
export const getImageUrl = (imagePath) => {
  const baseUrl = config.API_BASE_URL.replace("/api", "");
  return `${baseUrl}${imagePath}`;
};

// Common validation patterns
export const patterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
};

// Mood emojis mapping
export const moodEmojis = {
  happy: "😊",
  sad: "😢",
  angry: "😠",
  surprised: "😮",
  neutral: "😐",
  fearful: "😨",
  disgusted: "🤢",
};
