const mongoose = require("mongoose");
const env = require("./env");

/**
 * Connect to MongoDB using `MONGO_URI` from environment variables.
 * Call this once on server startup.
 */
async function connectDB() {
  const mongoUri = env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI is not set in environment variables.");
  }

  // Recommended options for modern Mongoose.
  await mongoose.connect(mongoUri, { autoIndex: true });

  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err);
  });

  console.log("MongoDB connected.");
}

module.exports = connectDB;
