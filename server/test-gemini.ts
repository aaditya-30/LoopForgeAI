import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { AI_CONFIG } from "./src/lib/ai/config";

async function main() {
  try {
    console.log("Model:", AI_CONFIG.model);
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: AI_CONFIG.model,
      contents: "Hello",
    });
    console.log(response.text);
  } catch (error) {
    console.error("Gemini error:", error);
  }
}
main();
