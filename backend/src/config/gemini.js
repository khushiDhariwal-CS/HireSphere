import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from './env.js';

let genAI = null;

export const isGeminiConfigured = () => Boolean(env.enableExternalAI && env.geminiApiKey && env.geminiApiKey.trim().length > 10);

export const getGeminiModel = (modelName = env.geminiModel) => {
  if (!isGeminiConfigured()) return null;
  if (!genAI) {
    genAI = new GoogleGenerativeAI(env.geminiApiKey);
  }
  return genAI.getGenerativeModel({ model: modelName });
};
