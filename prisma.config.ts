import "dotenv/config";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { defineConfig, env } from "prisma/config";

function resolveDatabaseUrl() {
  const value = env("DATABASE_URL");
  const relativePath = value.match(/^file:(\.\.?\/.*)$/)?.[1];

  if (!relativePath) {
    return value;
  }

  return pathToFileURL(path.resolve(process.cwd(), relativePath)).href;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "npm run db:seed",
  },
  datasource: {
    url: resolveDatabaseUrl(),
  },
});
