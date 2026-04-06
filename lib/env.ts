import path from "node:path";
import { pathToFileURL } from "node:url";

function normalizeSqliteUrl(value: string) {
  const relativePath = value.match(/^file:(\.\.?\/.*)$/)?.[1];

  if (!relativePath) {
    return value;
  }

  return pathToFileURL(path.resolve(/*turbopackIgnore: true*/ process.cwd(), relativePath)).href;
}

export function getDatabaseUrl() {
  return normalizeSqliteUrl(process.env.DATABASE_URL ?? "file:./prisma/dev.db");
}

export function getAuthSecret() {
  return process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET ?? "dev-auth-secret";
}

export function getGeminiApiKey() {
  return process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? process.env.GEMINI_API_KEY ?? "";
}

export function hasGeminiApiKey() {
  return getGeminiApiKey().length > 0;
}
