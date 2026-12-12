import { Worker } from "bullmq";
import { loadEnv } from "@manai/config";
import { analyzeOpportunity } from "@manai/ai";

const env = loadEnv();

if (!env.REDIS_URL) {
  console.error("REDIS_URL is required for the worker process");
  process.exit(1);
}

const connection = { url: env.REDIS_URL };

const worker = new Worker(
  "manai-jobs",
  async (job) => {
    if (job.name === "analyze-opportunity" || job.name === "generate-draft") {
      const { creatorId, opportunityId } = job.data as {
        creatorId: string;
        opportunityId: string;
      };
      return analyzeOpportunity(creatorId, opportunityId);
    }

    throw new Error(`Unknown job ${job.name}`);
  },
  { connection, concurrency: 2 },
);

worker.on("completed", (job) => {
  console.log(`completed ${job.name} ${job.id}`);
});

worker.on("failed", (job, error) => {
  console.error(`failed ${job?.name} ${job?.id}`, error);
});

console.log("MANAI worker listening on manai-jobs");
