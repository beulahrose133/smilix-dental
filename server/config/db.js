import mongoose from 'mongoose';
import { env } from './env.js';
import { activateMemoryFallback } from './memoryFallback.js';

/**
 * Connects to MongoDB via MONGO_URI (MongoDB Atlas or local mongod).
 * In development, falls back gracefully to an in-memory store if local MongoDB is not running.
 */
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: env.nodeEnv === 'development' ? 2000 : 8000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return { usingFallback: false };
  } catch (err) {
    if (env.nodeEnv === 'production') {
      console.error(`MongoDB connection failed (${env.mongoUri}): ${err.message}`);
      throw err;
    }
    console.warn(`Local MongoDB not reachable (${err.message}). Starting zero-config dev store...`);
    await activateMemoryFallback();
    return { usingFallback: true };
  }
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
