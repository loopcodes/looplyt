
import axios from "axios";
import { queuePageSpeedRequest } from "./pageSpeedInsightsQueue";

interface LighthouseAudit {
  numericValue?: number;
}

interface LighthouseCategory {
  score?: number | null;
}

interface PageSpeedResponse {
  lighthouseResult?: {
    categories?: {
      performance?: LighthouseCategory;
      accessibility?: LighthouseCategory;
      seo?: LighthouseCategory;
      "best-practices"?: LighthouseCategory;
    };
    audits?: Record<string, LighthouseAudit>;
  };
}

const PAGESPEED_API_URL =
  "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

export async function runPageSpeedInsights(url: string) {
  const apiKey = process.env.PAGESPEED_API_KEY;

  if (!apiKey) {
    throw new Error("PAGESPEED_API_KEY is not configured");
  }

  return queuePageSpeedRequest(async () => {
    const params = new URLSearchParams();

    params.append("url", url);
    params.append("key", apiKey);
    params.append("strategy", "desktop");

    params.append("category", "performance");
    params.append("category", "accessibility");
    params.append("category", "seo");
    params.append("category", "best-practices");

    try {
      const { data } = await axios.get<PageSpeedResponse>(
        PAGESPEED_API_URL,
        {
          params,
          timeout: 120000,
        }
      );

      const lhr = data.lighthouseResult;

      if (!lhr) {
        throw new Error(
          "Insights returned no results"
        );
      }

      const categories = lhr.categories;
      const audits = lhr.audits;

      const getScore = (score?: number | null) =>
        score != null ? Math.round(score * 100) : null;

      return {
        scores: {
          performance: getScore(categories?.performance?.score),
          accessibility: getScore(categories?.accessibility?.score),
          seo: getScore(categories?.seo?.score),
          ux: getScore(categories?.["best-practices"]?.score),
        },

        metrics: {
          lcp: audits?.["largest-contentful-paint"]?.numericValue ?? null,
          speedIndex: audits?.["speed-index"]?.numericValue ?? null,
          tbt: audits?.["total-blocking-time"]?.numericValue ?? null,
          cls: audits?.["cumulative-layout-shift"]?.numericValue ?? null,
        },
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiMessage = error.response?.data?.error?.message;

        if (error.response?.status === 429) {
          throw new Error(
            "Quota exceeded. Please try again later."
          );
        }

        if (error.code === "ECONNABORTED") {
          throw new Error("Insights request timed out.");
        }

        console.error(
          "Insights error:",
          apiMessage || error.message
        );

        throw new Error(
          apiMessage || "Failed to retrieve Insights results"
        );
      }

      throw error;
    }
  });
}
