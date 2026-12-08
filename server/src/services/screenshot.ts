
import { getBrowser } from "./screenshotBrowserPool";
import type { Page } from "puppeteer";
import { validatePublicUrl } from "../utils/urlSafety";

export type Screenshot = {
  type: "desktop";
  image: string;
};


async function preparePage(page: Page, input: string) {
  const safeUrl = await validatePublicUrl(input);

  await page.setRequestInterception(true);

  page.on("request", async (request) => {
    try {
      const resourceUrl = request.url();

      if (
        resourceUrl.startsWith("data:") ||
        resourceUrl.startsWith("blob:")
      ) {
        await request.continue();
        return;
      }

      await validatePublicUrl(resourceUrl);
      await request.continue();
    } catch {
      await request.abort().catch(() => {});
    }
  });

  await page.setViewport({
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
  });

  await page.goto(safeUrl.toString(), {
    waitUntil: "domcontentloaded",
    timeout: 45000,
  });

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
  });

  await page.evaluate(async () => {
    if (document.fonts) {
      await document.fonts.ready;
    }
  });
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
