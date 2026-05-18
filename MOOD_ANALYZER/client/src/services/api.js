import axios from "axios";
import { config } from "../utils/config";

// Axios instance for API calls
const api = axios.create({
  baseURL: config.API_BASE_URL,
});

// Attach JWT token from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses by logging out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/"; // Redirect to login
    }
    return Promise.reject(error);
  },
);

// API helpers
const login = (credentials) => api.post("/auth/login", credentials);
const register = (data) => api.post("/auth/register", data);

// Send form-data with image to analyze
const analyzeImage = (formData) =>
  api.post("/mood/analyze", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// Get mood history
const getHistory = () => api.get("/mood/history");

export default {
  login,
  register,
  analyzeImage,
  getHistory,
  instance: api,
};
