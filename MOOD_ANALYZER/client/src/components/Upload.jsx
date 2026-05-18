import React, { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Upload as UploadIcon, Image as ImageIcon, CheckCircle } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { useNotification } from "../context/NotificationContext";
import api from "../services/api";
import Button from "./common/Button";
import Card from "./common/Card";

const UploadComponent = ({ onNewMood }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const { showSuccess } = useNotification();
  const { execute: analyzeImage, loading } = useApi(api.analyzeImage);

  const handleFileChange = useCallback((e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Validate file type
    if (!selectedFile.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > maxSize) {
      alert('File size must be less than 10MB');
      return;
    }

    // Validate file format
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(selectedFile.type)) {
      alert('Only JPG, PNG, and GIF files are allowed');
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  }, []);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      // Validate dropped file
      const file = files[0];
      const maxSize = 10 * 1024 * 1024; // 10MB
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

      if (file.size > maxSize) {
        alert('File size must be less than 10MB');
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        alert('Only JPG, PNG, and GIF files are allowed');
        return;
      }

      handleFileChange({ target: { files } });
    }
  }, [handleFileChange]);

  const handleUpload = async () => {
    if (!file) return;

    const fd = new FormData();
    fd.append("image", file);

    try {
      await analyzeImage(fd);
      showSuccess("Image analyzed successfully!");
      setFile(null);
      setPreview(null);
      if (onNewMood) onNewMood();
    } catch (err) {
      // Error handled by useApi
    }
  };

  const clearFile = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setFile(null);
    setPreview(null);
  };

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  return (
    <div className="space-y-4">
      {!preview ? (
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive
            ? 'border-primary-400 bg-primary-50'
            : 'border-secondary-300 hover:border-primary-400'
            }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            id="file-upload"
          />
          <div className="flex flex-col items-center">
            <UploadIcon className="h-12 w-12 text-secondary-400 mb-4" />
            <p className="text-lg font-medium text-secondary-900 mb-2">
              Drop your image here, or{" "}
              <label htmlFor="file-upload" className="text-primary-600 hover:text-primary-700 cursor-pointer font-medium">
                browse
              </label>
            </p>
            <p className="text-sm text-secondary-500">
              Supports JPG, PNG, GIF up to 10MB
            </p>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <Card className="p-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <img
                  src={preview}
                  alt="preview"
                  className="w-20 h-20 rounded-lg object-cover border border-secondary-200"
                />
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-success-500 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <p className="font-medium text-secondary-900 truncate">{file.name}</p>
                <p className="text-sm text-secondary-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <button
                onClick={clearFile}
                className="text-secondary-400 hover:text-secondary-600 p-1"
              >
                ✕
              </button>
            </div>
          </Card>
        </motion.div>
      )}

      {preview && (
        <Button
          onClick={handleUpload}
          loading={loading}
          className="w-full"
          size="lg"
        >
          {loading ? "Analyzing..." : "Analyze Mood"}
        </Button>
      )}
    </div>
  );
};

export default UploadComponent;
