import fs from "fs/promises"
import fsSync from "fs"
import path from "path"
import { execFileSync } from "child_process"
import AdmZip from "adm-zip"
import { buildSimplePdf } from "@/lib/simple-pdf"
import { createRequire } from "module"

const require = createRequire(import.meta.url)

export interface GenerateZipInput {
  gymName: string
  ownerName: string
  phone: string
  email: string
  address?: string
  website?: string
  gstNumber?: string
  logoUrl?: string
  primaryColor?: string
  secondaryColor?: string
  isDemoMode: boolean
  licenseKey: string
  version?: string
  currency?: string
  supportWhatsApp?: string
}

const INSTALL_STEPS = [
  "1. Extract the ZIP file to a folder on your computer.",
  "2. Copy .env.example to .env and keep the default DATABASE_URL (SQLite, no setup needed).",
  "3. Open a terminal in the extracted folder and run: npm install",
  "4. Generate the Prisma client: npx prisma generate",
  "5. Start the app: npm run dev   (or npm run build && npm start for production)",
  "6. Open http://localhost:3000 in your browser.",
  "7. Go to Settings > License and activate using the license key from license.json.",
]

// Paths that must never make it into a shipped customer ZIP, regardless of
// which folder (customer-template/ or shared/) they came from.
const EXCLUDED_SEGMENTS = [
  `${path.sep}node_modules${path.sep}`,
  `${path.sep}.next${path.sep}`,
  `${path.sep}generated${path.sep}`,
  `${path.sep}.git${path.sep}`,
  `${path.sep}uploads${path.sep}`,
]

function isPathIncluded(filePath: string): boolean {
  if (EXCLUDED_SEGMENTS.some((seg) => filePath.includes(seg))) return false
  const base = path.basename(filePath)
  if (base === "dev.db" || base.startsWith("dev.db-")) return false
  if (base === ".env") return false
  if (base === "tsconfig.tsbuildinfo") return false
  return true
}

/**
 * Locates the `prisma` CLI's entrypoint script and runs `db push` against a
 * throwaway schema/datasource so every generated ZIP ships with a real,
 * already-migrated SQLite database — customers never have to run a Prisma
 * command themselves before first launch.
 */
function runPrismaDbPush(schemaPath: string, databaseUrl: string, cwd: string) {
  const prismaPkgJsonPath = require.resolve("prisma/package.json")
  const prismaPkgDir = path.dirname(prismaPkgJsonPath)
  const prismaPkgRaw = fsSync.readFileSync(prismaPkgJsonPath, "utf-8")
  const prismaPkg = JSON.parse(prismaPkgRaw)
  const binField = prismaPkg.bin
  const binRelative = typeof binField === "string" ? binField : binField.prisma
  const prismaBin = path.join(prismaPkgDir, binRelative)

  execFileSync(
    process.execPath,
    [prismaBin, "db", "push", "--schema", schemaPath, "--accept-data-loss"],
    {
      cwd,
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: "pipe",
    }
  )
}

export class WhiteLabelService {
  async generateZip(configData: GenerateZipInput) {
    let stagingDir: string | undefined
    try {
      const zip = new AdmZip()
      const masterDir = process.cwd()
      const workspaceRoot = path.join(masterDir, "..")
      const customerTemplateDir = path.join(workspaceRoot, "apps", "customer")
      const sharedDir = path.join(workspaceRoot, "shared")

      // 1. Bundle ONLY the Customer Template — never the Master project. The
      //    shared Dashboard/Members/Attendance/Payments/Reports/WhatsApp/
      //    Settings modules are flattened in alongside it so the shipped ZIP
      //    is a normal, self-contained Next.js project with no monorepo
      //    dependency (the `@shared/*` alias keeps working because it's
      //    remapped below to point at the copied-in `src/shared` folder).
      zip.addLocalFolder(path.join(customerTemplateDir, "src"), "src", (p) => isPathIncluded(p) && path.basename(p) !== "globals.css")
      zip.addLocalFolder(path.join(sharedDir, "src"), "src/shared", isPathIncluded)
      zip.addLocalFolder(path.join(customerTemplateDir, "public"), "public", isPathIncluded)

      // globals.css is handled separately: the monorepo copy has an explicit
      // `@source "../../../shared/src"` line telling Tailwind where to find
      // the sibling shared/ package. In this flattened ZIP, shared code lives
      // at the local `src/shared/` instead, which Tailwind's own automatic
      // content detection already covers — so that line is dropped here.
      const globalsCssRaw = await fs.readFile(path.join(customerTemplateDir, "src", "app", "globals.css"), "utf-8")
      const zipGlobalsCss = globalsCssRaw.replace(/\n@source "\.\.\/\.\.\/\.\.\/shared\/src";\n/, "\n")
      zip.addFile("src/app/globals.css", Buffer.from(zipGlobalsCss))

      const filesToInclude = ["next.config.ts", "postcss.config.mjs", "components.json"]
      for (const file of filesToInclude) {
        const filePath = path.join(customerTemplateDir, file)
        try {
          await fs.access(filePath)
          zip.addLocalFile(filePath)
        } catch {
          // Ignore if missing
        }
      }

      // package.json — the customer-template's own dependency set (already
      // excludes admin/white-label-only packages), renamed per-gym.
      const pkgRaw = await fs.readFile(path.join(customerTemplateDir, "package.json"), "utf-8")
      const pkg = JSON.parse(pkgRaw)
      pkg.name = configData.gymName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "gym-software"
      delete pkg.scripts?.postinstall // Prisma client isn't shipped generated; customer runs it explicitly (see install guide)
      zip.addFile("package.json", Buffer.from(JSON.stringify(pkg, null, 2)))

      // tsconfig.json — same as the template's, except `@shared/*` now
      // resolves to the locally-copied `src/shared` instead of the monorepo
      // sibling directory.
      const tsconfigRaw = await fs.readFile(path.join(customerTemplateDir, "tsconfig.json"), "utf-8")
      const tsconfig = JSON.parse(tsconfigRaw)
      tsconfig.compilerOptions.paths = {
        "@/*": ["./src/*"],
        "@shared/*": ["./src/shared/*"],
        "@root/*": ["./*"],
      }
      tsconfig.include = ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts", ".next/dev/types/**/*.ts", "**/*.mts"]
      zip.addFile("tsconfig.json", Buffer.from(JSON.stringify(tsconfig, null, 2)))

      // Standalone ESLint flat config (the monorepo's root eslint.config.mjs
      // isn't shipped — this ZIP is no longer part of that workspace).
      const eslintConfig = [
        'import { defineConfig } from "eslint/config";',
        'import nextVitals from "eslint-config-next/core-web-vitals";',
        'import nextTs from "eslint-config-next/typescript";',
        "",
        "export default defineConfig([",
        "  ...nextVitals,",
        "  ...nextTs,",
        "  {",
        '    rules: { "@typescript-eslint/no-explicit-any": "warn" },',
        "  },",
        "]);",
        "",
      ].join("\n")
      zip.addFile("eslint.config.mjs", Buffer.from(eslintConfig))

      // 2. Logo Engine — replace the default logo with the customer's own,
      //    if one was uploaded via /api/upload (served from master's
      //    /public/uploads).
      let logoZipPath = "logo.svg"
      if (configData.logoUrl && configData.logoUrl.startsWith("/uploads/")) {
        try {
          const sourceLogoPath = path.join(masterDir, "public", configData.logoUrl)
          const logoBuffer = await fs.readFile(sourceLogoPath)
          const ext = path.extname(configData.logoUrl) || ".png"
          logoZipPath = `logo${ext}`
          zip.deleteFile("public/logo.svg")
          zip.addFile(`public/${logoZipPath}`, logoBuffer)
        } catch {
          // Uploaded logo missing on disk — fall back to the stock logo already in the zip
        }
      }

      // 3. Config Generator — inject fully populated config.json
      const newConfig = {
        gymName: configData.gymName,
        ownerName: configData.ownerName,
        phone: configData.phone,
        email: configData.email,
        address: configData.address || "",
        website: configData.website || "",
        gstNumber: configData.gstNumber || "",
        logo: `/${logoZipPath}`,
        themeColor: configData.primaryColor || "orange",

        activation: {
          offerTitle: "Launch Offer",
          price: 999,
          currency: configData.currency || "INR",
          priceSuffix: "One-Time Payment",
          supportWhatsApp: configData.supportWhatsApp || "+919876543210",
          benefits: [
            "Unlimited Members",
            "Attendance Tracking",
            "Payments & Billing",
            "Advanced Reports",
            "WhatsApp Automation",
            "Free Future Updates",
          ],
        },
      }
      zip.addFile("config.json", Buffer.from(JSON.stringify(newConfig, null, 2)))

      // 4. License Generator — inject license.json
      const version = configData.version || "1.0.0"
      const licenseConfig = {
        licenseKey: configData.licenseKey,
        customerName: configData.ownerName,
        gymName: configData.gymName,
        version,
        issuedAt: new Date().toISOString(),
      }
      zip.addFile("license.json", Buffer.from(JSON.stringify(licenseConfig, null, 2)))

      // 5. Environment template
      const envExample = ['DATABASE_URL="file:./dev.db"', 'APP_MODE=LIVE'].join("\n")
      zip.addFile(".env.example", Buffer.from(envExample))

      // 6. Prisma schema + a pre-migrated SQLite database, so the customer
      //    never has to run a Prisma command before first launch. The schema
      //    is copied from shared/prisma/schema.prisma (the canonical
      //    operational model set) with its `output` path rewritten to match
      //    this ZIP's own flat (non-monorepo) layout.
      // Staged inside the workspace (not the OS temp root) so Node's
      // ancestor-directory module resolution can still find the workspace's
      // node_modules — required for the Prisma CLI to load a `prisma.config.ts`
      // that imports "prisma/config", which a truly external temp dir can't resolve.
      const zipTmpRoot = path.join(workspaceRoot, ".gymos-zip-tmp")
      await fs.mkdir(zipTmpRoot, { recursive: true })
      stagingDir = await fs.mkdtemp(path.join(zipTmpRoot, "staging-"))
      const sharedSchemaRaw = await fs.readFile(path.join(sharedDir, "prisma", "schema.prisma"), "utf-8")
      const zipSchema = sharedSchemaRaw.replace(
        /output\s*=\s*"[^"]*"/,
        'output   = "../src/generated/prisma"'
      )
      // Nested under stagingDir/prisma/ so the schema's relative `output`
      // path (../src/generated/prisma) resolves to stagingDir/src/... and
      // stays contained inside stagingDir for cleanup, instead of leaking a
      // generated client into the OS temp root.
      await fs.mkdir(path.join(stagingDir, "prisma"), { recursive: true })
      const stagingSchemaPath = path.join(stagingDir, "prisma", "schema.prisma")
      await fs.writeFile(stagingSchemaPath, zipSchema)
      zip.addFile("prisma/schema.prisma", Buffer.from(zipSchema))

      const prismaConfigContents = [
        'import "dotenv/config";',
        'import { defineConfig } from "prisma/config";',
        "",
        "export default defineConfig({",
        '  schema: "prisma/schema.prisma",',
        '  datasource: { url: process.env["DATABASE_URL"] },',
        "});",
        "",
      ].join("\n")
      zip.addFile("prisma.config.ts", Buffer.from(prismaConfigContents))
      // A second, staging-only config (no `dotenv/config` import — the OS
      // temp dir has no node_modules of its own to resolve it from; the
      // DATABASE_URL is passed straight through execFileSync's env instead)
      // so the `prisma db push` call below — which auto-discovers config
      // from its cwd — knows the datasource URL; Prisma 7 schemas no longer
      // declare their own `datasource { url = ... }` block.
      const stagingPrismaConfigContents = [
        'import { defineConfig } from "prisma/config";',
        "",
        "export default defineConfig({",
        '  schema: "prisma/schema.prisma",',
        '  datasource: { url: process.env["DATABASE_URL"] },',
        "});",
        "",
      ].join("\n")
      await fs.writeFile(path.join(stagingDir, "prisma.config.ts"), stagingPrismaConfigContents)

      const stagingDbPath = path.join(stagingDir, "dev.db")
      try {
        runPrismaDbPush(stagingSchemaPath, `file:${stagingDbPath}`, stagingDir)
        const dbBuffer = await fs.readFile(stagingDbPath)
        zip.addFile("dev.db", dbBuffer)
      } catch (dbError) {
        // If the local environment can't run the Prisma CLI (e.g. it hasn't
        // been installed yet), ship without a pre-built database rather than
        // failing the whole generation — the install guide still covers it.
        console.error("WhiteLabelService: prisma db push failed, shipping without a pre-built database", dbError)
        INSTALL_STEPS.splice(4, 0, "4b. Create the local database: npx prisma db push")
      }

      // 7. Installation guide (plain text) + README.pdf
      zip.addFile("INSTALLATION_GUIDE.txt", Buffer.from(INSTALL_STEPS.join("\n")))

      const readmeLines = [
        `Gym: ${configData.gymName}`,
        `Owner: ${configData.ownerName}`,
        `License Key: ${configData.licenseKey}`,
        `Version: ${version}`,
        "",
        "Setup Instructions:",
        ...INSTALL_STEPS,
      ]
      const readmePdf = buildSimplePdf(`${configData.gymName} — GymOS Setup`, readmeLines)
      zip.addFile("README.pdf", readmePdf)

      // 8. Save ZIP to disk
      const uploadsDir = path.join(masterDir, "public", "uploads", "software")
      await fs.mkdir(uploadsDir, { recursive: true })

      const safeName = configData.gymName.replace(/[^a-zA-Z0-9]/g, "") || "Gym"
      const filename = `GymOS-${safeName}-${version}-${Date.now()}.zip`
      const outputPath = path.join(uploadsDir, filename)

      zip.writeZip(outputPath)
      const stats = await fs.stat(outputPath)

      return {
        filename,
        sizeBytes: stats.size,
        path: `/uploads/software/${filename}`,
      }
    } catch (error: any) {
      console.error("WhiteLabelService Error:", error)
      throw new Error(`Failed to generate white-labeled zip: ${error.message}`)
    } finally {
      if (stagingDir) {
        await fs.rm(stagingDir, { recursive: true, force: true }).catch(() => {})
      }
    }
  }
}

export const whiteLabelService = new WhiteLabelService()
