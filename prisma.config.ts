import { defineConfig } from "prisma/config";

const DEFAULT_SQLITE_URL = "file:../data/dev.db";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DATABASE_URL ?? DEFAULT_SQLITE_URL,
  },
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
});
