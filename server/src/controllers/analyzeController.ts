
import { scrapeWebsite, type SiteData } from "../services/scraper";
import { captureScreenshots } from "../services/screenshot";
import { runLighthouse } from "../services/lighthouse";
import { getOpenPageRank } from "../services/openPageRank";
import { generateAIAnalysis } from "../services/gemini";
import { calculatePageSpeed } from "../services/pageSpeed";
import type { Screenshot } from "../services/screenshot";
import { analysisCache } from "../cache";

export async function analyzeController(url: string) {
  const cached = analysisCache.get(url);

  if (cached) {
    return cached;
  }

  try {
    const domain = new URL(url).hostname;

    // Phase 1: Scrape website
    const siteData = await scrapeWebsite(url) as SiteData;

    // Phase 2: Capture screenshots and release Chrome
    let screenshots: Screenshot[] = [];

try {
  screenshots = await captureScreenshots(url);
} catch (error) {
  console.error("[Screenshot] Capture failed:", error);
}

    // Phase 3: Get domain authority
    const authority = await getOpenPageRank(domain);

    // Phase 4: Run Lighthouse after screenshot capture
    const lighthouseResult = await runLighthouse(url);

    const pageSpeed = calculatePageSpeed(
      lighthouseResult.metrics
    );

    const scores = lighthouseResult.scores;
    const metrics = lighthouseResult.metrics;

    let aiAnalysis: {
      suggestions: string[];
      roadmap: {
        task: string;
        impact: "High" | "Medium" | "Low";
      }[];
    } = {
      suggestions: ["AI suggestions are temporarily unavailable."],
      roadmap: [],
    };

    try {
      aiAnalysis = await generateAIAnalysis({
        siteData,
        scores,
        authority,
        url,
      });
    } catch (aiError) {
      console.error("Gemini failed:", aiError);
    }

    const result = {
      analysis: {
        scores,
        authority,
        metrics,
        pageSpeed,
        suggestions: aiAnalysis.suggestions,
        roadmap: aiAnalysis.roadmap,
      },
      screenshots,
    };

    analysisCache.set(url, result);

    return result;
  } catch (err) {
    console.error("Analysis failed:", err);
    throw err;
  }
}
