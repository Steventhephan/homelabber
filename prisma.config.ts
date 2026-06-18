import path from "node:path";
import { defineConfig, env } from "prisma/config";
import "dotenv/config";

// Prisma 7 config. The datasource URL here is used by Migrate / introspection / `db seed`.
// The runtime PrismaClient connects via a driver adapter instead (see lib/db.ts).
export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  datasource: {
    url: env("DATABASE_URL"),
  },
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
});
