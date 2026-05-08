import { GoogleGenerativeAI } from "@google/generative-ai";
import logger from "../utils/logger.js";

let genAI;

const getGeminiClient = () => {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY) {
      logger.error("GEMINI_API_KEY is not set");
      throw new Error("Gemini API key missing");
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    logger.info("Gemini AI client initialized");
  }
  return genAI;
};

export default getGeminiClient;
