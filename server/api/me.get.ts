import { defineEventHandler } from "h3";
import { requireIdentity } from "../utils/auth";
export default defineEventHandler((event) => requireIdentity(event));
