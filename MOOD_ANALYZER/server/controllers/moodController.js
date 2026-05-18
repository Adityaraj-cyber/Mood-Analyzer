const fs = require("fs");
const path = require("path");
const axios = require("axios");
const FormData = require("form-data");

const Mood = require("../models/Mood");
const env = require("../config/env");

/** Wrap async route handlers so errors reach Express error middleware */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Remove a file from disk; ignores missing files / errors (cleanup only).
 */
function safeUnlink(filePath) {
  if (!filePath) return;
  try {
    fs.unlinkSync(filePath);
  } catch {
    // ignore
  }
}

/**
 * Parse Flask ML API JSON body.
 * Expected shape:
 *   { "dominant_emotion": "happy", "emotion": { "happy": 70, "sad": 10, ... } }
 */
function parseFlaskEmotionResponse(data) {
  if (!data || typeof data !== "object") {
    return { dominantEmotion: null, emotionScores: null };
  }

  const dominant =
    typeof data.dominant_emotion === "string"
      ? data.dominant_emotion.trim()
      : typeof data.dominantEmotion === "string"
        ? data.dominantEmotion.trim()
        : null;

  const emotionScores =
    data.emotion &&
    typeof data.emotion === "object" &&
    !Array.isArray(data.emotion)
      ? data.emotion
      : null;

  return { dominantEmotion: dominant, emotionScores };
}

/**
 * Fallback if API shape differs slightly (older clients / alternate wrappers).
 */
function extractDominantEmotionFallback(payload) {
  if (!payload || typeof payload !== "object") return null;

  const direct = [
    payload.dominant_emotion,
    payload.dominantEmotion,
    payload.result?.dominant_emotion,
    payload.result?.dominantEmotion,
  ];
  for (const v of direct) {
    if (typeof v === "string" && v.trim()) return v.trim();
  }

  const predictions =
    payload.emotions ||
    payload.predictions ||
    payload.results ||
    payload.prediction?.emotions;

  if (Array.isArray(predictions) && predictions.length > 0) {
    const best = predictions.reduce((acc, item) => {
      const label = item.emotion || item.label || item.name;
      const confidence = item.confidence ?? item.score ?? item.probability;
      if (!label || typeof label !== "string") return acc;
      if (typeof confidence !== "number") return acc;
      if (!acc) return { label: label.trim(), confidence };
      return confidence > acc.confidence
        ? { label: label.trim(), confidence }
        : acc;
    }, null);
    if (best?.label) return best.label;
  }

  return null;
}

/**
 * Build axios error message for the client (Flask often sends { message }).
 */
function axiosErrorPayload(err) {
  const data = err.response?.data;
  if (typeof data === "string") return data;
  if (data && typeof data === "object") {
    return data.message || data.error || data.detail || err.message;
  }
  return err.message || "Request to Python ML API failed.";
}

// POST /api/mood/analyze
// Flow: multer saves file → POST multipart to Flask /analyze → save Mood → respond
const analyzeMood = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message:
        "No image uploaded. Send multipart/form-data with field name: image.",
    });
  }

  const pythonApiUrl = env.PYTHON_API_URL || "http://localhost:5002/analyze";
  const filePath = req.file.path;
  const publicImageUrl = `/uploads/${req.file.filename}`;

  // Multipart forward to Flask (field name `image` matches Flask handler)
  const form = new FormData();
  form.append("image", fs.createReadStream(filePath), {
    filename: req.file.originalname || path.basename(filePath),
    contentType: req.file.mimetype || "application/octet-stream",
  });

  try {
    const response = await axios.post(pythonApiUrl, form, {
      headers: form.getHeaders(),
      timeout: 120_000,
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      validateStatus: () => true, // handle non-2xx manually
    });

    if (response.status < 200 || response.status >= 300) {
      const msg =
        (response.data && response.data.message) ||
        (response.data && response.data.error) ||
        `Python ML API returned status ${response.status}`;
      safeUnlink(filePath);
      return res
        .status(
          response.status >= 400 && response.status < 600
            ? response.status
            : 502,
        )
        .json({
          success: false,
          message: msg,
        });
    }

    let { dominantEmotion, emotionScores } = parseFlaskEmotionResponse(
      response.data,
    );

    if (!dominantEmotion) {
      dominantEmotion = extractDominantEmotionFallback(response.data);
    }

    if (!dominantEmotion) {
      safeUnlink(filePath);
      return res.status(502).json({
        success: false,
        message: "Could not read dominant_emotion from Python API response.",
      });
    }

    // Persist: userId from JWT, emotion label, static URL path, createdAt via Mongoose timestamps
    const mood = await Mood.create({
      userId: req.user.userId,
      emotion: dominantEmotion,
      imageUrl: publicImageUrl,
    });

    // Keep file for serving via static route. Uncomment to delete after analysis:
    // safeUnlink(filePath);

    return res.status(201).json({
      success: true,
      emotion: dominantEmotion,
      emotionScores: emotionScores || undefined,
      imageUrl: mood.imageUrl,
      createdAt: mood.createdAt,
    });
  } catch (err) {
    safeUnlink(filePath);

    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      const message = axiosErrorPayload(err);
      const httpStatus =
        status && status >= 400 && status < 600
          ? status
          : err.code === "ECONNREFUSED"
            ? 503
            : 502;

      return res.status(httpStatus).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message: err.message || "Failed to analyze mood.",
    });
  }
});

// GET /api/mood/history
const getHistory = asyncHandler(async (req, res) => {
  const moods = await Mood.find({ userId: req.user.userId })
    .sort({ createdAt: -1 })
    .limit(10)
    .select("emotion imageUrl createdAt");

  return res.status(200).json({ moods });
});

module.exports = { analyzeMood, getHistory };
