
import puppeteer, { Browser } from "puppeteer";

const MAX_QUEUE_SIZE = 10;

let browserInUse = false;
const activeBrowsers = new Set<Browser>();
const waitQueue: (() => void)[] = [];

export class BrowserPoolSaturatedError extends Error {
  constructor(maxQueue: number) {
    super(`Browser pool saturated. Max queue size (${maxQueue}) reached.`);
    this.name = "BrowserPoolSaturatedError";
  }
}

async function acquireSlot(): Promise<void> {
  if (!browserInUse) {
    browserInUse = true;
    return;
  }

  if (waitQueue.length >= MAX_QUEUE_SIZE) {
    throw new BrowserPoolSaturatedError(MAX_QUEUE_SIZE);
  }

  await new Promise<void>((resolve) => {
    waitQueue.push(resolve);
  });
}

function releaseSlot() {
  const next = waitQueue.shift();

  if (next) {
    next();
  } else {
    browserInUse = false;
  }
}

async function createBrowser(): Promise<Browser> {
  return puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--no-first-run",
    ],
  });
}

export async function acquireLighthouseBrowser(): Promise<Browser> {
  await acquireSlot();

  try {
    const browser = await createBrowser();

    activeBrowsers.add(browser);

    console.log(
      "[LighthousePool] Chrome launched:",
      await browser.version()
    );

    return browser;
  } catch (error) {
    releaseSlot();
    throw error;
  }
}

export async function releaseLighthouseBrowser(
  browser: Browser
): Promise<void> {
  if (!activeBrowsers.has(browser)) return;

  activeBrowsers.delete(browser);

  try {
    await browser.close();
  } catch (error) {
    console.error("[LighthousePool] Browser cleanup failed:", error);
  } finally {
    releaseSlot();
  }
}

export async function closeLighthousePool(): Promise<void> {
  const browsers = [...activeBrowsers];

  await Promise.all(
    browsers.map((browser) => releaseLighthouseBrowser(browser))
  );
}

export function getLighthousePoolStats() {
  return {
    active: activeBrowsers.size,
    queued: waitQueue.length,
    maxBrowsers: 1,
    maxQueue: MAX_QUEUE_SIZE,
  };
}
