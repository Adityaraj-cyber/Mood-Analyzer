const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sanitize } = require("sanitize-html");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Sanitize user input to prevent XSS
 */
const sanitizeInput = (data) => {
  if (typeof data !== "object") {
    return sanitize(data);
  }

  const sanitized = {};
  for (const key in data) {
    if (typeof data[key] === "string") {
      sanitized[key] = sanitize(data[key]);
    } else {
      sanitized[key] = data[key];
    }
  }
  return sanitized;
};

function signToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
}

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = sanitizeInput(req.body);

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "name, email, and password are required." });
  }

  // Additional validation
  if (name.length < 2 || name.length > 50) {
    return res
      .status(400)
      .json({ message: "Name must be between 2 and 50 characters." });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Invalid email format." });
  }

  if (password.length < 8 || password.length > 100) {
    return res
      .status(400)
      .json({ message: "Password must be between 8 and 100 characters." });
  }

  // Simple password validation - at least 8 characters with letters and numbers
  if (!/^(?=.*[a-zA-Z])(?=.*\d)/.test(password)) {
    return res.status(400).json({
      message: "Password must contain at least one letter and one number.",
    });
  }

  const normalizedEmail = String(email).toLowerCase().trim();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ message: "Email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Extra safety: only allow default role "user"
  let user;
  try {
    user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: passwordHash,
      role: "user",
    });
  } catch (err) {
    // Handle rare race condition where email is inserted between the "existing" check and create().
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Email already exists." });
    }
    throw err;
  }

  const token = signToken(user);

  return res.status(201).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = sanitizeInput(req.body);

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "email and password are required." });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Invalid email format." });
  }

  const normalizedEmail = String(email).toLowerCase().trim();

  // password is stored with `select: false`, so we explicitly include it
  const user = await User.findOne({ email: normalizedEmail }).select(
    "+password",
  );
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  const token = signToken(user);

  return res.status(200).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
});

module.exports = { register, login };
