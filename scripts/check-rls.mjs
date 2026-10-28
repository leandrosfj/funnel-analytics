import assert from "node:assert/strict";
import pg from "pg";
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
  connectionTimeoutMillis: 3000,
});
const a = "11111111-1111-4111-8111-111111111111",
  b = "22222222-2222-4222-8222-222222222222";
let checks = 0;
const pass = () => checks++;
try {
  const role = await pool.query(
    "SELECT rolsuper,rolbypassrls FROM pg_roles WHERE rolname=current_user",
  );
  assert.equal(role.rows[0].rolsuper, false);
  assert.equal(role.rows[0].rolbypassrls, false);
  pass();
  assert.equal(
    (await pool.query("SELECT count(*)::int n FROM sources")).rows[0].n,
    0,
  );
  pass();
  for (const tenant of [a, b]) {
    const c = await pool.connect();
    try {
      await c.query("BEGIN");
      await c.query("SELECT set_config('app.tenant_id',$1,true)", [tenant]);
      const data = await c.query("SELECT tenant_id FROM sources");
      assert.equal(data.rowCount, 2);
      assert.ok(data.rows.every((row) => row.tenant_id === tenant));
      pass();
      assert.equal(
        (
          await c.query(
            "SELECT count(*)::int n FROM sources WHERE tenant_id=$1",
            [tenant === a ? b : a],
          )
        ).rows[0].n,
        0,
      );
      pass();
      await c.query("COMMIT");
    } finally {
      c.release();
    }
  }
  assert.equal(
    (await pool.query("SELECT count(*)::int n FROM sources")).rows[0].n,
    0,
  );
  pass();
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query("SELECT set_config('app.tenant_id',$1,true)", [a]);
    const result = await c.query(
      "UPDATE funnels SET name='forbidden' WHERE tenant_id=$1",
      [b],
    );
    assert.equal(result.rowCount, 0);
    pass();
    let denied = false;
    try {
      await c.query(
        "INSERT INTO funnels(id,tenant_id,name,canvas) VALUES(gen_random_uuid(),$1,'forbidden','{}')",
        [b],
      );
    } catch (error) {
      denied = error.code === "42501";
    }
    assert.ok(denied);
    pass();
    await c.query("ROLLBACK");
  } finally {
    c.release();
  }
  assert.equal(
    (await pool.query("SELECT count(*)::int n FROM funnels")).rows[0].n,
    0,
  );
  pass();
  const policies = await pool.query(
    "SELECT count(*)::int tables, bool_and(c.relrowsecurity AND c.relforcerowsecurity AND c.relowner != (SELECT oid FROM pg_roles WHERE rolname=current_user)) enabled FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname IN ('tenants','sources','funnels')",
  );
  assert.equal(policies.rows[0].tables, 3);
  assert.equal(policies.rows[0].enabled, true);
  pass();
  console.log(
    JSON.stringify({
      event: "runtime_role_rls_checks_passed",
      checks,
      superuser: false,
      bypassRls: false,
    }),
  );
} catch (error) {
  console.error(
    JSON.stringify({
      event: "rls_check_failed",
      message: error instanceof Error ? error.message : "Unknown failure",
    }),
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
