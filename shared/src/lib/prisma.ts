// Resolved per-app: each consuming app (master/customer-template) generates
// its own Prisma Client into its own `src/generated/prisma` — see the
// `output` field in that app's schema.prisma. This file is shared source,
// but the `@/*` alias always resolves to the *consuming* app's own `src/`
// (not shared/src/), so master and customer-template each get their own
// generated client without colliding in a shared node_modules/@prisma/client.
import { PrismaClient } from '@/generated/prisma'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const prismaClientSingleton = () => {
  const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' })
  return new PrismaClient({ adapter })
}

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma
