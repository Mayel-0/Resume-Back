import type { RequestHandler } from "express";
import { db } from "../db/index.js";
import { siteTexts } from "../db/schema.js";

/** Les textes sous forme d'objet { clé: valeur }, prêt à être lu par le Front. */
export const getAllSiteTexts: RequestHandler = async (_req, res) => {
  try {
    const rows = await db.select().from(siteTexts);
    res.status(200).json(Object.fromEntries(rows.map(({ key, value }) => [key, value])));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur lors de la récupération des textes du site" });
  }
};
