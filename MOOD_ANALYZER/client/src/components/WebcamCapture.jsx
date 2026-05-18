import React, { useRef, useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import Webcam from "react-webcam";
import { Camera, Play, Square } from "lucide-react";
import { useApi } from "../hooks/useApi";
import { useNotification } from "../context/NotificationContext";
import api from "../services/api";
import Button from "./common/Button";

const WebcamCapture = ({ onNewMood }) => {
  const webcamRef = useRef(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [hasPermission, setHasPermission] = useState(null);

  const { showSuccess, showError } = useNotification();
  const { execute: analyzeImage, loading } = useApi(api.analyzeImage);

  // Check camera permissions on mount
  useEffect(() => {
    const checkCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach(track => track.stop());
        setHasPermission(true);
        setCameraError(null);
      } catch (err) {
        setHasPermission(false);
        if (err.name === 'NotAllowedError') {
          setCameraError('Camera permission denied. Please allow camera access in your browser settings.');
        } else if (err.name === 'NotFoundError') {
          setCameraError('No camera found. Please connect a camera and try again.');
        } else {
          setCameraError('Camera access error. Please check your camera settings.');
        }
      }
    };

    checkCameraPermission();
  }, []);

  const captureAndSend = useCallback(async () => {
    if (!webcamRef.current) return;

    try {
      setIsCapturing(true);
      setCameraError(null);
      const screenshot = webcamRef.current.getScreenshot();

      if (!screenshot) {
        throw new Error("Unable to capture image. Please check camera permissions.");
      }

      // Convert base64 to blob
      const res = await fetch(screenshot);
      const blob = await res.blob();
      const fd = new FormData();
      fd.append("image", blob, "capture.jpg");

      await analyzeImage(fd);
      showSuccess("Image captured and analyzed successfully!");
      if (onNewMood) onNewMood();
    } catch (err) {
      showError(err.message || "Failed to capture image. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  }, [analyzeImage, showSuccess, showError, onNewMood]);

  return (
    <div className="space-y-4">
      {cameraError ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="text-red-500">
              <Camera className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-red-800 font-medium">Camera Error</h3>
              <p className="text-red-600 text-sm mt-1">{cameraError}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative rounded-lg overflow-hidden bg-secondary-100">
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            className="w-full h-64 object-cover"
            videoConstraints={{
              width: 640,
              height: 480,
              facingMode: "user"
            }}
          />
          {isCapturing && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="text-white text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                <p>Capturing...</p>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex justify-center">
        <Button
          onClick={captureAndSend}
          loading={loading || isCapturing}
          size="lg"
          className="flex items-center space-x-2"
        >
          <Camera className="h-5 w-5" />
          <span>{loading || isCapturing ? "Analyzing..." : "Capture & Analyze"}</span>
        </Button>
      </div>

      <div className="text-center text-sm text-secondary-500">
        <p>Position your face in the frame and click capture</p>
        <p>Make sure you have good lighting for best results</p>
      </div>
    </div>
  );
};

export default WebcamCapture;
