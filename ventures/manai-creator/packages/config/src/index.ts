import { config as loadDotenv } from "dotenv";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

function loadDotenvFiles() {
  const candidates = [
    resolve(process.cwd(), ".env"),
    resolve(process.cwd(), ".env.local"),
    resolve(process.cwd(), "../../.env"),
    resolve(process.cwd(), "../../.env.local"),
  ];
  for (const file of candidates) {
    if (existsSync(file)) {
      loadDotenv({ path: file, override: false });
    }
  }
}

loadDotenvFiles();

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional().default(""),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional().default(""),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(""),
  DEV_AUTH: z.enum(["true", "false"]).optional().default("false"),
  AI_PROVIDER: z.string().optional().default("openai"),
  AI_API_KEY: z.string().optional().default(""),
  AI_BASE_URL: z.string().optional().default("https://api.openai.com/v1"),
  AI_MODEL: z.string().optional().default("gpt-4o-mini"),
  REDIS_URL: z.string().optional().default(""),
  NEXT_PUBLIC_APP_URL: z.string().optional().default("http://localhost:3000"),
});

export type AppEnv = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  return envSchema.parse({
    DATABASE_URL: source.DATABASE_URL,
    NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: source.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: source.SUPABASE_SERVICE_ROLE_KEY,
    DEV_AUTH: source.DEV_AUTH,
    AI_PROVIDER: source.AI_PROVIDER,
    AI_API_KEY: source.AI_API_KEY,
    AI_BASE_URL: source.AI_BASE_URL,
    AI_MODEL: source.AI_MODEL,
    REDIS_URL: source.REDIS_URL,
    NEXT_PUBLIC_APP_URL: source.NEXT_PUBLIC_APP_URL,
  });
}

export function isDevAuth(env: AppEnv = loadEnv()): boolean {
  return env.DEV_AUTH === "true";
}
