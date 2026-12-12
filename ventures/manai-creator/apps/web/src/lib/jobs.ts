import { Queue } from "bullmq";
import { analyzeOpportunity, QUEUE_NAME } from "@manai/ai";
import { loadEnv } from "@manai/config";

let queue: Queue | null = null;

function getQueue() {
  const env = loadEnv();
  if (!env.REDIS_URL) return null;
  if (!queue) {
    queue = new Queue(QUEUE_NAME, { connection: { url: env.REDIS_URL } });
  }
  return queue;
}

export async function enqueueAnalyzeOpportunity(creatorId: string, opportunityId: string) {
  const q = getQueue();
  if (q) {
    try {
      await q.add(
        "analyze-opportunity",
        { creatorId, opportunityId },
        { removeOnComplete: 100, attempts: 2 },
      );
      return { mode: "queued" as const };
    } catch {
      // fall through to in-process execution
    }
  }

  const result = await analyzeOpportunity(creatorId, opportunityId);
  return { mode: "inline" as const, result };
}
