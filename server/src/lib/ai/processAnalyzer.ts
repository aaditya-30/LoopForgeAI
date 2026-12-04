import { getAIProvider, AI_CONFIG } from "./config";
import {
  getMockProcessAnalysis,
  getMockByProductPredictions,
  type ProcessAnalysis,
  type ByProductPrediction,
} from "./mockResponses";

export async function analyzeProcess(
  description: string
): Promise<ProcessAnalysis> {
  const provider = getAIProvider();

  if (provider === "gemini") {
    return analyzeProcessWithGemini(description);
  }

  // Simulate a small delay to feel realistic
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return getMockProcessAnalysis(description);
}

export async function predictByProducts(
  description: string
): Promise<ByProductPrediction[]> {
  const provider = getAIProvider();

  if (provider === "gemini") {
    return predictByProductsWithGemini(description);
  }

  await new Promise((resolve) => setTimeout(resolve, 2000));
  return getMockByProductPredictions(description);
}

// ─── Gemini Implementations ────────────────────────────────────────────────────

async function analyzeProcessWithGemini(
  description: string
): Promise<ProcessAnalysis> {
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const response = await ai.models.generateContent({
    model: AI_CONFIG.model,
    config: {
      temperature: AI_CONFIG.temperature,
      responseMimeType: "application/json",
      systemInstruction: `You are an industrial process analyst. Analyze the given manufacturing process description and identify the production pipeline, raw materials, processing stages, likely by-products, waste sources, and emission sources.

Return a JSON object with this structure:
{
  "processName": "string",
  "rawMaterials": ["string"],
  "stages": [{"name": "string", "description": "string"}],
  "byProducts": [{"material": "string", "stage": "string", "estimatedQuantity": number, "unit": "string", "confidence": number}],
  "wasteSources": ["string"],
  "emissionSources": ["string"]
}

Be specific and quantitative where possible. Use confidence values between 0 and 1. Base estimates on standard industrial yields and engineering data.`,
    },
    contents: `Analyze this manufacturing process:\n\n${description}`,
  });

  const content = response.text;
  if (!content) throw new Error("No response from Gemini");

  return JSON.parse(content) as ProcessAnalysis;
}

async function predictByProductsWithGemini(
  description: string
): Promise<ByProductPrediction[]> {
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const response = await ai.models.generateContent({
    model: AI_CONFIG.model,
    config: {
      temperature: AI_CONFIG.temperature,
      responseMimeType: "application/json",
      systemInstruction: `You are an industrial by-product specialist. Given a manufacturing process description, predict the likely by-products with their properties and potential applications.

Return a JSON object with structure:
{
  "predictions": [
    {
      "material": "string",
      "category": "BIOMASS|METALS|PLASTICS|CHEMICALS|MINERALS|TEXTILES|PAPER_FIBER|FOOD|CONSTRUCTION|OTHER",
      "estimatedQuantity": number,
      "unit": "string",
      "quantityConfidence": number (0-1),
      "overallConfidence": "HIGH|MEDIUM|LOW",
      "properties": {"key": "value"},
      "potentialApplications": ["string"],
      "reasoning": "string explaining the estimate"
    }
  ]
}

Be specific about material properties. Never present estimates as guaranteed facts. Include confidence levels. Base quantities on standard industrial yields.`,
    },
    contents: `Predict by-products for this process:\n\n${description}`,
  });

  const content = response.text;
  if (!content) throw new Error("No response from Gemini");

  const data = JSON.parse(content);
  return data.predictions as ByProductPrediction[];
}
