import pg from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { useRuntimeConfig } from "#imports";
import * as schema from "./schema";
let pool: pg.Pool | undefined;
let db: NodePgDatabase<typeof schema> | undefined;
export function database() {
  if (!pool) {
    const config = useRuntimeConfig();
    pool = new pg.Pool({
      connectionString: config.databaseUrl,
      max: 10,
      connectionTimeoutMillis: 3000,
      idleTimeoutMillis: 30000,
      query_timeout: 3000,
    });
    db = drizzle(pool, { schema });
  }
  return db!;
}
export async function tenantDb<T>(
  tenantId: string,
  action: (
    tx: Parameters<
      Parameters<ReturnType<typeof database>["transaction"]>[0]
    >[0],
  ) => Promise<T>,
): Promise<T> {
  if (!z.uuid().safeParse(tenantId).success)
    throw new Error("A valid authenticated tenant is required.");
  return database().transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('app.tenant_id',${tenantId},true)`);
    return action(tx);
  });
}
export async function checkDatabase() {
  const result = await database().execute<{
    rolsuper: boolean;
    rolbypassrls: boolean;
  }>(
    sql`SELECT rolsuper,rolbypassrls FROM pg_roles WHERE rolname=current_user`,
  );
  if (
    result.rows[0]?.rolsuper !== false ||
    result.rows[0]?.rolbypassrls !== false
  )
    throw new Error("Runtime role must not bypass row security.");
  return true;
}
export async function closeDatabase() {
  await pool?.end();
  pool = undefined;
  db = undefined;
}
