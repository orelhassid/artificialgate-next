import { GoogleGenerativeAI } from "@google/generative-ai";

let _client: GoogleGenerativeAI | null = null;

export function getGeminiClient(): GoogleGenerativeAI {
  if (!_client) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY is not set");
    _client = new GoogleGenerativeAI(key);
  }
  return _client;
}

export const TEXT_MODEL = "gemini-2.0-flash";
export const IMAGE_MODEL = "gemini-2.0-flash";
