
import puppeteer, { Browser } from "puppeteer";

const MAX_QUEUE_SIZE = 10;
const MAX_BROWSER_REQUESTS = 20;

type ReleaseFn = () => Promise<void>;

let browser: Browser | null = null;
let browserInUse = false;
let browserRequestCount = 0;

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

async function launchBrowser(): Promise<Browser> {
  const instance = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
  });

  instance.on("disconnected", () => {
    if (browser === instance) {
      browser = null;
      browserRequestCount = 0;
    }
  });

  console.log("[BrowserPool] Chrome launched:", await instance.version());

  return instance;
}

async function getOrCreateBrowser(): Promise<Browser> {
  if (browser?.connected) {
    return browser;
  }

  browser = await launchBrowser();
  browserRequestCount = 0;

  return browser;
}

async function closeBrowser(): Promise<void> {
  const instance = browser;
  browser = null;
  browserRequestCount = 0;

  if (instance?.connected) {
    try {
      await instance.close();
    } catch (error) {
      console.error("[BrowserPool] Browser cleanup failed:", error);
    }
  }
}

export async function getBrowser(): Promise<{
  browser: Browser;
  release: ReleaseFn;
}> {
  await acquireSlot();

  let released = false;

  try {
    const instance = await getOrCreateBrowser();

    const release: ReleaseFn = async () => {
      if (released) return;
      released = true;

      try {
        browserRequestCount++;

        if (browserRequestCount >= MAX_BROWSER_REQUESTS) {
          await closeBrowser();
          console.log("[BrowserPool] Chrome restarted after request limit.");
        }
      } finally {
        releaseSlot();
      }
    };

    return { browser: instance, release };
  } catch (error) {
    releaseSlot();
    throw error;
  }
}

export async function closeBrowserPool(): Promise<void> {
  await closeBrowser();
}
