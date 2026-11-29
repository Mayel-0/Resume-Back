import { z } from "zod";

// Messages d'erreur de validation en français
z.config(z.locales.fr());

/** Identifiant passé dans l'URL (`/projects/:id`) ou dans un formulaire. */
export const idSchema = z.coerce.number().int().positive();

/** Position d'affichage. Les formulaires l'envoient parfois en texte. */
export const orderSchema = z.coerce.number().int().min(0);

/**
 * Schéma de modification à partir d'un schéma de création : tous les champs
 * deviennent facultatifs, mais il en faut au moins un.
 */
export function toUpdateSchema<Shape extends z.ZodRawShape>(schema: z.ZodObject<Shape>) {
  return schema
    .partial()
    .refine((data) => Object.keys(data).length > 0, { message: "Aucun champ à modifier" });
}

/**
 * Lien affiché sur le site : http(s), mailto: ou chemin /uploads/... uniquement.
 * Refuse `javascript:`, `data:` et tout autre schéma (XSS stocké via href).
 */
export const safeUrlSchema = z
  .string()
  .max(500)
  .refine(isSafeUrl, { message: "URL non autorisée (http, https, mailto ou /uploads/ uniquement)" });

export function isSafeUrl(value: string): boolean {
  if (value.startsWith("/uploads/")) return !value.includes("..");
  try {
    return ["http:", "https:", "mailto:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
