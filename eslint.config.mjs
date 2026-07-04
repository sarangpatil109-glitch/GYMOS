import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Prisma/recharts/react-hook-form call sites frequently deal in
      // library-shaped `any` (query results, chart tooltip formatters,
      // form field values). Downgraded to a warning rather than disabled
      // so real opportunities to tighten types are still surfaced.
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next, applied per-workspace:
    "**/.next/**",
    "**/out/**",
    "**/build/**",
    "**/next-env.d.ts",
    // Generated Prisma clients (one per app, see prisma.config.ts `output`):
    "**/src/generated/**",
  ]),
]);

export default eslintConfig;
