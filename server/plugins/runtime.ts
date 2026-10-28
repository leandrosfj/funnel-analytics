import { useRuntimeConfig } from "#imports";
import { checkDatabase, closeDatabase } from "../utils/database";
export default defineNitroPlugin(async (nitro) => {
  const c = useRuntimeConfig();
  if (
    Buffer.byteLength(c.sessionSecret) < 32 ||
    !c.databaseUrl ||
    !c.metricsUrl ||
    !c.metricsKey ||
    c.demoPassword.length < 12 ||
    new URL(c.publicOrigin).origin !== c.publicOrigin
  )
    throw new Error(
      "Required private runtime configuration is missing or invalid.",
    );
  await checkDatabase();
  nitro.hooks.hook("close", closeDatabase);
  console.info(
    JSON.stringify({
      event: "funnel_studio_ready",
      identityMode: "synthetic-local-demo",
    }),
  );
});
