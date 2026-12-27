import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as usersSchema from "./schema/users";
import * as ordersSchema from "./schema/orders";

const schema = { ...usersSchema, ...ordersSchema };

const globalDb = globalThis as unknown as { roseRiftPool?: Pool };

export function getDb() {
  if (!process.env.DATABASE_URL) throw new Error("Database connection is not configured");
  const pool = globalDb.roseRiftPool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 10000, statement_timeout: 15000, idleTimeoutMillis: 30000, allowExitOnIdle: true });
  globalDb.roseRiftPool = pool;
  return drizzle({ client: pool, schema });
}
