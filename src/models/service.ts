import { createInsertSchema } from "drizzle-zod";
import { services } from "../db/schema.js";
import { orderSchema, toUpdateSchema } from "./shared.js";

// Offre de la micro-entreprise (section « Micro-entreprise » du site)
export type Service = typeof services.$inferSelect;
export type NewService = typeof services.$inferInsert;

export const createServiceSchema = createInsertSchema(services, {
  order: orderSchema,
}).omit({ id: true });

export const updateServiceSchema = toUpdateSchema(createServiceSchema);
