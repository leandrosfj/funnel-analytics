import pg from "pg";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
const client = new pg.Client({
  connectionString: process.env.ADMIN_DATABASE_URL,
  connectionTimeoutMillis: 3000,
});
try {
  await client.connect();
  await client.query("SELECT pg_advisory_lock(184726)");
  await client.query(
    "CREATE TABLE IF NOT EXISTS schema_migrations(name text PRIMARY KEY,checksum text NOT NULL,applied_at timestamptz NOT NULL DEFAULT now())",
  );
  for (const name of (await readdir("migrations"))
    .filter((n) => n.endsWith(".sql"))
    .sort()) {
    const sql = await readFile("migrations/" + name, "utf8"),
      checksum = createHash("sha256").update(sql).digest("hex");
    const old = await client.query(
      "SELECT checksum FROM schema_migrations WHERE name=$1",
      [name],
    );
    if (old.rowCount) {
      if (old.rows[0].checksum !== checksum)
        throw new Error("Applied migration checksum changed: " + name);
      continue;
    }
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query(
        "INSERT INTO schema_migrations(name,checksum) VALUES($1,$2)",
        [name, checksum],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }
  await client.query("BEGIN");
  await client.query(await readFile("seed/demo.sql", "utf8"));
  await client.query("COMMIT");
  console.log(
    JSON.stringify({ event: "migrations_and_synthetic_seed_complete" }),
  );
} catch (error) {
  console.error(
    JSON.stringify({
      event: "migration_failed",
      message:
        error instanceof Error ? error.message : "Unknown migration failure",
    }),
  );
  process.exitCode = 1;
} finally {
  await client.end();
}
