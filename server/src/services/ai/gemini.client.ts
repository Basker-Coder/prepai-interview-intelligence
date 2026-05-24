import { GoogleGenAI } from "@google/genai";
import { env } from "../../config/env";
import { logger } from "../../config/logger";

let client: GoogleGenAI | null = null;

export const isGeminiConfigured = (): boolean => Boolean(env.GEMINI_API_KEY);

export const getGeminiClient = (): GoogleGenAI => {
  if (!env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    logger.info(`Gemini AI client initialized (model: ${env.GEMINI_MODEL})`);
  }
  return client;
};

export const getGeminiModel = (): string => env.GEMINI_MODEL;
