
import { Router } from "express";
import { analyzeController } from "../controllers/analyzeController";
import { analysisQueue } from "./analyzeQueue";

import {
  BrowserPoolSaturatedError as ScreenshotPoolError,
} from "../services/screenshotBrowserPool";

import {
  BrowserPoolSaturatedError as LighthousePoolError,
} from "../services/lighthouseBrowserPool";

export const analyzeRouter = Router();

const MAX_WAITING_ANALYSES = 10;

analyzeRouter.post("/", async (req, res) => {
  const { url } = req.body;

  // Validate input
  if (!url || typeof url !== "string") {
    return res.status(400).json({
      error: "Please provide a valid URL.",
    });
  }

  // Normalize and validate URL
  let normalizedUrl: string;

  try {
    const parsedUrl = new URL(
      /^https?:\/\//i.test(url.trim())
        ? url.trim()
        : `https://${url.trim()}`
    );

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Unsupported protocol");
    }

    normalizedUrl = parsedUrl.toString();
  } catch {
    return res.status(400).json({
      error: "Please enter a valid website URL.",
    });
  }

  // Prevent unlimited waiting requests
  if (analysisQueue.size >= MAX_WAITING_ANALYSES) {
    return res.status(503).json({
      error: "Server is currently busy. Please try again shortly.",
    });
  }

  try {
    const result = await analysisQueue.add(() =>
      analyzeController(normalizedUrl)
    );

    return res.json(result);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : String(err);

    if (
      err instanceof ScreenshotPoolError ||
      err instanceof LighthousePoolError
    ) {
      console.error("Browser pool saturated:", message);

      return res.status(503).json({
        error: "Server is currently busy. Please retry shortly.",
      });
    }

    console.error("Analysis failed:", message);

    return res.status(500).json({
      error: "Unable to analyze this website right now. Please try again.",
    });
  }
});
