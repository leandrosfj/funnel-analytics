import { defineEventHandler, createError } from "h3";
import { checkDatabase } from "../utils/database";
export default defineEventHandler(async () => {
  try {
    await checkDatabase();
    return { status: "ok" };
  } catch {
    throw createError({
      statusCode: 503,
      statusMessage: "Required storage is unavailable.",
    });
  }
});
