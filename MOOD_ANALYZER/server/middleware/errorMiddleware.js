const multer = require("multer");

function errorMiddleware(err, req, res, next) {
  // Pass through 404s to not-found middleware (if any).
  if (!err) return next();

  // Multer: invalid file type
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ message: "File too large." });
    }
    return res.status(400).json({ message: err.message || "Upload error." });
  }

  // Multer: custom fileFilter error
  if (err && typeof err.message === "string" && err.message.startsWith("Invalid file type")) {
    return res.status(400).json({ message: err.message });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || "Internal Server Error";

  if (process.env.NODE_ENV !== "production") {
    return res.status(statusCode).json({
      message,
      details: err?.stack,
    });
  }

  return res.status(statusCode).json({ message });
}

module.exports = errorMiddleware;

