import getGeminiClient from "../config/gemini.js";
import logger from "../utils/logger.js";

/**
 * Analyzes website text content using Gemini 1.5 Flash.
 * Returns structured lead enrichment data.
 */
const analyzeWebsiteContent = async (businessName, websiteText) => {
  const defaultResult = {
    businessCategory: "Unknown",
    services: [],
    summary: "No website content available for analysis.",
    leadQuality: "Low",
    leadScore: 20,
  };

  if (!websiteText || websiteText.length < 50) return defaultResult;

  try {
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are a B2B lead qualification expert. Analyze the following business website content and return ONLY a valid JSON object with no markdown, no code blocks, no extra text.

Business Name: ${businessName}
Website Content: ${websiteText.slice(0, 2500)}

Return this exact JSON structure:
{
  "businessCategory": "single category string (e.g. Healthcare, Legal, Restaurant)",
  "services": ["service1", "service2", "service3"],
  "summary": "2-3 sentence business summary",
  "leadQuality": "High or Medium or Low",
  "leadScore": number between 0 and 100
}

Scoring criteria:
- High (70-100): Clear services, professional website, established business
- Medium (40-69): Some info available, moderate web presence
- Low (0-39): Minimal info, unclear business, poor web presence`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Strip any accidental markdown code fences
    const cleaned = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return {
      businessCategory: parsed.businessCategory || "Unknown",
      services: Array.isArray(parsed.services) ? parsed.services.slice(0, 8) : [],
      summary: parsed.summary || "",
      leadQuality: ["High", "Medium", "Low"].includes(parsed.leadQuality) ? parsed.leadQuality : "Low",
      leadScore: Math.min(100, Math.max(0, Number(parsed.leadScore) || 0)),
    };
  } catch (error) {
    logger.error(`AI analysis failed for ${businessName}: ${error.message}`);
    return defaultResult;
  }
};

export default analyzeWebsiteContent;
