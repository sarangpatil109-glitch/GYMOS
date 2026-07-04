// Customer Template intentionally has no schema of its own — it points
// directly at shared/prisma/schema.prisma (the operational models every
// generated customer instance needs) so the two can never drift apart.
// The White Label Engine copies this resolved schema into each generated
// ZIP as a normal, self-contained prisma/schema.prisma file.
import "dotenv/config";
import path from "path";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: path.join(__dirname, "../shared/prisma/schema.prisma"),
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
