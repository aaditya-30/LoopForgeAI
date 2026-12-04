import { getAIProvider, AI_CONFIG } from "./config";
import { getMockParsedRequirement, type ParsedRequirement } from "./mockResponses";

export async function parseRequirement(
  naturalLanguageInput: string
): Promise<ParsedRequirement> {
  const provider = getAIProvider();

  if (provider === "gemini") {
    return parseRequirementWithGemini(naturalLanguageInput);
  }

  await new Promise((resolve) => setTimeout(resolve, 1000));
  return getMockParsedRequirement(naturalLanguageInput);
}

async function parseRequirementWithGemini(
  input: string
): Promise<ParsedRequirement> {
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const response = await ai.models.generateContent({
    model: AI_CONFIG.model,
    config: {
      temperature: AI_CONFIG.temperature,
      responseMimeType: "application/json",
      systemInstruction: `You are a material requirement parser. Convert natural language material requirements into structured properties.

Return a JSON object:
{
  "materialClass": "fiber|mineral|metal|polymer|chemical|biomass|general",
  "category": "BIOMASS|METALS|PLASTICS|CHEMICALS|MINERALS|TEXTILES|PAPER_FIBER|FOOD|CONSTRUCTION|OTHER",
  "quantity": number,
  "unit": "string",
  "physicalForm": "SOLID|LIQUID|GAS|POWDER|FIBER|GRANULAR|SLURRY" or null,
  "minPurity": number or null,
  "maxMoisture": number or null,
  "requiredComposition": {"key": value} or null,
  "particleSize": "string" or null,
  "application": "string"
}

Extract as much structured information as possible from the natural language input.`,
    },
    contents: input,
  });

  const content = response.text;
  if (!content) throw new Error("No response from Gemini");

  return JSON.parse(content) as ParsedRequirement;
}
