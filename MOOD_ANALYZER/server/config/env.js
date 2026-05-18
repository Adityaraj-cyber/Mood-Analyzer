const path = require("path");
const { z } = require("zod");

const uploadsDirDefault = path.join(__dirname, "..", "uploads");

// Validate environment variables once at startup.
const EnvSchema = z.object({
  NODE_ENV: z.string().optional().default("development"),
  PORT: z.coerce.number().int().positive().optional().default(5001),
  MONGO_URI: z.string().min(1, "MONGO_URI is required"),
  JWT_SECRET: z.string().min(20, "JWT_SECRET should be a long random string"),
  PYTHON_API_URL: z
    .string()
    .min(1)
    .optional()
    .default("http://localhost:5002/analyze"),
  CORS_ORIGIN: z
    .string()
    .optional()
    // Comma-separated list allowed; empty means reflect allowed origins.
    .default("http://localhost:3000"),
  UPLOADS_DIR: z.string().optional().default(uploadsDirDefault),
  MAX_UPLOAD_BYTES: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .default(5 * 1024 * 1024), // 5 MB
  RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .default(15 * 60 * 1000), // 15 minutes
  RATE_LIMIT_MAX: z.coerce.number().int().positive().optional().default(100),
});

const env = EnvSchema.safeParse(process.env);
if (!env.success) {
  // eslint-disable-next-line no-console
  console.error(
    "Invalid environment variables:",
    env.error.flatten().fieldErrors,
  );
  throw new Error("Environment validation failed. Check .env values.");
}

module.exports = env.data;
