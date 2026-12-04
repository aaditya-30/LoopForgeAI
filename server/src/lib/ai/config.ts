// AI Service Configuration
// Automatically falls back to mock mode when GEMINI_API_KEY is not set

export type AIProvider = "gemini" | "mock";

export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER;
  if (provider === "gemini" && process.env.GEMINI_API_KEY) {
    return "gemini";
  }
  return "mock";
}

export function isAIMockMode(): boolean {
  return getAIProvider() === "mock";
}

export const AI_CONFIG = {
  model: "gemini-3.6-flash",
  temperature: 0.3,
  maxTokens: 4000,
};
