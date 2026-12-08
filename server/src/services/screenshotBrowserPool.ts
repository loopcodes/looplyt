import puppeteer, { Browser } from "puppeteer";

const MAX_QUEUE_SIZE = 10;

type ReleaseFn = () => Promise<void>;

let browserInUse = false;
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

export async function getBrowser(): Promise<{
  browser: Browser;
  release: ReleaseFn;
}> {
  await acquireSlot();

  let browser: Browser | null = null;
  let released = false;

  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
      ],
    });

    console.log(
      "[BrowserPool] Chrome launched:",
      await browser.version()
    );

    const release: ReleaseFn = async () => {
      if (released) return;
      released = true;

      try {
        await browser?.close();
      } catch (error) {
        console.error("[BrowserPool] Browser cleanup failed:", error);
      } finally {
        releaseSlot();
      }
    };

    return { browser, release };
  } catch (error) {
    // If Chrome launched but a later step failed, close it too.
    try {
      await browser?.close();
    } catch (cleanupError) {
      console.error(
        "[BrowserPool] Failed to clean up after launch error:",
        cleanupError
      );
    } finally {
      releaseSlot();
    }

    throw error;
  }
}