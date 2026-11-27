import { createInsertSchema } from "drizzle-zod";
import { siteTexts } from "../db/schema.js";
import { toUpdateSchema } from "./shared.js";

// Texte court de l'interface, retrouvé par sa clé
export type SiteText = typeof siteTexts.$inferSelect;
export type NewSiteText = typeof siteTexts.$inferInsert;

export const createSiteTextSchema = createInsertSchema(siteTexts).omit({ id: true });

export const updateSiteTextSchema = toUpdateSchema(createSiteTextSchema);
