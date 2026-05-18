const { z } = require("zod");

// Validation schemas
const schemas = {
  register: z.object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name must be less than 50 characters"),
    email: z
      .string()
      .email("Invalid email format")
      .min(5, "Email must be at least 5 characters")
      .max(100, "Email must be less than 100 characters"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password must be less than 100 characters")
      .regex(
        /^(?=.*[a-zA-Z])(?=.*\d)/,
        "Password must contain at least one letter and one number",
      ),
  }),

  login: z.object({
    email: z.string().email("Invalid email format").min(1, "Email is required"),
    password: z.string().min(1, "Password is required"),
  }),

  moodAnalysis: z.object({
    // This is for multipart/form-data, validation happens in controller
  }),
};

/**
 * Middleware to validate request body against Zod schema
 */
const validate = (schemaName) => {
  return (req, res, next) => {
    try {
      const schema = schemas[schemaName];
      if (!schema) {
        return res.status(500).json({ message: "Invalid validation schema" });
      }

      // For multipart/form-data, we need to handle differently
      if (req.is("multipart/form-data")) {
        return next(); // Skip validation for file uploads, handle in controller
      }

      const result = schema.safeParse(req.body);
      if (!result.success) {
        const errors = result.error.errors.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        }));
        return res.status(400).json({
          message: "Validation failed",
          errors,
        });
      }

      req.validatedBody = result.data;
      next();
    } catch (error) {
      console.error("Validation middleware error:", error);
      return res
        .status(500)
        .json({ message: "Internal server error during validation" });
    }
  };
};

module.exports = { validate, schemas };
