
import { getBrowser } from "./screenshotBrowserPool";
import type { Page } from "puppeteer";
import { validatePublicUrl } from "../utils/urlSafety";

export type Screenshot = {
  type: "desktop";
  image: string;
};



async function preparePage(page: Page, url: string) {
  await page.setViewport({
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
  });

  try {
    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "TimeoutError"
    ) {
      console.warn(
        "[Screenshot] Navigation timed out. Attempting to capture the partially loaded page:",
        url
      );
    } else {
      throw error;
    }
  }

  await page.addStyleTag({
    content: `
      *,
      *::before,
      *::after {
        animation: none !important;
        transition: none !important;
        scroll-behavior: auto !important;
      }
    `,
  }).catch(() => {
    console.warn("[Screenshot] Could not inject animation styles.");
  });

  await page.evaluate(async () => {
    if (document.fonts) {
      await document.fonts.ready;
    }
  }).catch(() => {});
}



async function captureDesktop(page: Page, url: string) {
  await preparePage(page, url);

  const screenshot = await page.screenshot({
    type: "jpeg",
    quality: 65,
    encoding: "base64",
    fullPage: false,
  });

  return {
    type: "desktop" as const,
    image: screenshot as string,
  };
}

export async function captureScreenshots(url: string) {
  const { browser, release } = await getBrowser();

  try {
    const page = await browser.newPage();

    try {
      page.setDefaultNavigationTimeout(45000);

      const desktop = await captureDesktop(page, url);

      return [desktop];
    } finally {
      await page.close().catch(() => {});
    }
  } finally {
    await release();
  }
}
