const rateLimit = require('express-rate-limit');

/**
 * Create rate limiters for different endpoints
 */
const createRateLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message,
      retryAfter: Math.ceil(windowMs / 1000) // seconds
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
  });
};

// Different limiters for different endpoints
const authLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutes
  5, // max 5 attempts
  'Too many authentication attempts. Please try again later.'
);

const moodLimiter = createRateLimiter(
  60 * 1000, // 1 minute
  10, // max 10 analyses per minute
  'Too many mood analysis requests. Please try again later.'
);

const uploadLimiter = createRateLimiter(
  60 * 1000, // 1 minute
  3, // max 3 uploads per minute
  'Too many upload requests. Please try again later.'
);

module.exports = {
  authLimiter,
  moodLimiter,
  uploadLimiter,
  createRateLimiter
};
