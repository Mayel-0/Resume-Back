import { createInsertSchema } from "drizzle-zod";
import { socials } from "../db/schema.js";
import { orderSchema, safeUrlSchema, toUpdateSchema } from "./shared.js";

// Lien de contact ; `path` et `viewbox` décrivent l'icône SVG
export type Social = typeof socials.$inferSelect;
export type NewSocial = typeof socials.$inferInsert;

export const createSocialSchema = createInsertSchema(socials, {
  order: orderSchema,
  href: safeUrlSchema,
}).omit({ id: true });

export const updateSocialSchema = toUpdateSchema(createSocialSchema);
