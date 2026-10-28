import {
  pgTable,
  uuid,
  varchar,
  integer,
  jsonb,
  timestamp,
} from "drizzle-orm/pg-core";
import type { Canvas } from "../../shared/canvas";
export const tenants = pgTable("tenants", {
  id: uuid("id").primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
});
export const sources = pgTable("sources", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  channel: varchar("channel", { length: 40 }).notNull(),
});
export const funnels = pgTable("funnels", {
  id: uuid("id").primaryKey(),
  tenantId: uuid("tenant_id").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  revision: integer("revision").notNull(),
  canvas: jsonb("canvas").$type<Canvas>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});
