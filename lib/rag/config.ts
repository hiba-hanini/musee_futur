import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";

export const EMBEDDING_MODEL = "gemini-embedding-001";
export const EMBEDDING_DIMENSION = 1536;
export const EMBEDDING_PROVIDER = "gemini";
export const GROQ_CHAT_MODEL =
  process.env.GROQ_CHAT_MODEL || "llama-3.3-70b-versatile";

export function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY est requis pour les embeddings Gemini.");
  }
  return {
    apiKey,
    model: EMBEDDING_MODEL,
    dimension: EMBEDDING_DIMENSION,
  };
}

export function getGroqConfig() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY est requis pour les générations texte.");
  }
  return {
    apiKey,
    model: GROQ_CHAT_MODEL,
  };
}

export function createGeminiClient() {
  const { apiKey } = getGeminiConfig();
  return new GoogleGenAI({ apiKey });
}

export function createGroqClient() {
  const { apiKey } = getGroqConfig();
  return new Groq({ apiKey });
}
