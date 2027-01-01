import mongoose from 'mongoose';
import { env } from './env.js';

let connecting;
export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (connecting) return connecting;
  connecting = (async () => {
    try {
      const conn = await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 10000, maxPoolSize: 10 });
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      console.error('MongoDB connection error:', error.message);
      throw error;
    } finally {
      connecting = undefined;
    }
  })();
  return connecting;
};
