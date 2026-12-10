
import { scrapeWebsite, type SiteData } from "../services/scraper";
import { captureScreenshots } from "../services/screenshot";
import { runPageSpeedInsights } from "../services/pageSpeedInsights";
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

    // Run independent tasks concurrently
    const [
      siteData,
      screenshots,
      authority,
      pageSpeedResult,
    ] = await Promise.all([
      scrapeWebsite(url).then((data) => data as SiteData),

      captureScreenshots(url).catch((error) => {
        console.error("[Screenshot] Capture failed:", error);
        return [] as Screenshot[];
      }),

      getOpenPageRank(domain),

      runPageSpeedInsights(url),
    ]);

    const pageSpeed = calculatePageSpeed(pageSpeedResult.metrics);

    const scores = pageSpeedResult.scores;
    const metrics = pageSpeedResult.metrics;

    let aiAnalysis: {
      suggestions: string[];
      roadmap: {
        task: string;
        impact: "High" | "Medium" | "Low";
      }[];
    } = {
      suggestions: ["Our AI is feeling the heat 😮‍💨"],
      roadmap: [],
    };

    // AI analysis depends on the completed results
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
