const path = require("path");
const express = require("express");
const multer = require("multer");

const authMiddleware = require("../middleware/authMiddleware");
const { analyzeMood, getHistory } = require("../controllers/moodController");
const {
  moodLimiter,
  uploadLimiter,
} = require("../middleware/rateLimitMiddleware");
const { successResponse, errorResponse } = require("../utils/responseHelper");

const router = express.Router();

const allowedMimes = ["image/jpeg", "image/png"];

const env = require("../config/env");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, env.UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(new Error("Invalid file type. Only JPG and PNG are allowed."));
    }
    cb(null, true);
  },
  limits: {
    fileSize: env.MAX_UPLOAD_BYTES, // validated default
  },
});

// POST /api/mood/analyze
// 1) Multer saves the file under UPLOADS_DIR (see config/env.js).
// 2) moodController forwards the file to Python Flask POST /analyze, then saves Mood in MongoDB.
// Client: multipart/form-data field name must be `image` (jpg/png).
router.post(
  "/analyze",
  uploadLimiter,
  authMiddleware,
  upload.single("image"),
  analyzeMood,
);

// GET /api/mood/history
router.get("/history", moodLimiter, authMiddleware, getHistory);

module.exports = router;
