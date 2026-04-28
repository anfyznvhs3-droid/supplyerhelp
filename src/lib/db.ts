import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";

const DEFAULT_DATABASE_URL = "file:../data/dev.db";
const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

function resolveDatabaseUrl(databaseUrl: string) {
  if (!databaseUrl.startsWith("file:")) {
    return databaseUrl;
  }

  const sqlitePath = databaseUrl.slice("file:".length);
  if (sqlitePath === ":memory:" || path.isAbsolute(sqlitePath)) {
    return databaseUrl;
  }

  // Keep runtime aligned with prisma.config.ts, which is resolved from the repo root.
  const absolutePath = path.resolve(REPO_ROOT, sqlitePath);
  return `file:${absolutePath.replace(/\\/g, "/")}`;
}

function createPrismaClient() {
  const databaseUrl = resolveDatabaseUrl(
    process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL,
  );

  if (databaseUrl.startsWith("file:")) {
    const sqlitePath = databaseUrl.slice("file:".length);
    if (sqlitePath !== ":memory:") {
      fs.mkdirSync(path.dirname(sqlitePath), { recursive: true });
    }
  }

  const adapter = new PrismaBetterSqlite3({ url: databaseUrl });

  return new PrismaClient({ adapter });
}

const globalForDb = globalThis as typeof globalThis & {
  db?: PrismaClient;
};

export const db = globalForDb.db ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}
