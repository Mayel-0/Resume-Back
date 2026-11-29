import { createInsertSchema } from "drizzle-zod";
import { heroLayers } from "../db/schema.js";
import { orderSchema, toUpdateSchema } from "./shared.js";

// Ligne « couche + outils » de la liste du hero
export type HeroLayer = typeof heroLayers.$inferSelect;
export type NewHeroLayer = typeof heroLayers.$inferInsert;

export const createHeroLayerSchema = createInsertSchema(heroLayers, {
  order: orderSchema,
}).omit({ id: true });

export const updateHeroLayerSchema = toUpdateSchema(createHeroLayerSchema);
