
import PQueue from "p-queue";

const MAX_WAITING_REQUESTS = 10;

export const pageSpeedInsightsQueue = new PQueue({
  concurrency: 1,
});

export class PageSpeedQueueFullError extends Error {
  constructor() {
    super("Insights queue is full. Please retry shortly.");
    this.name = "PageSpeedQueueFullError";
  }
}

export function queuePageSpeedRequest<T>(
  task: () => Promise<T>
): Promise<T> {
  if (pageSpeedInsightsQueue.size >= MAX_WAITING_REQUESTS) {
    throw new PageSpeedQueueFullError();
  }

  return pageSpeedInsightsQueue.add(task);
}
