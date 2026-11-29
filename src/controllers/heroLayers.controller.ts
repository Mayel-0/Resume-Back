import type { RequestHandler } from "express";
import { db } from "../db/index.js";
import { heroLayers } from "../db/schema.js";

export const getAllHeroLayers: RequestHandler = async (_req, res) => {
  try {
    const layers = await db.select().from(heroLayers).orderBy(heroLayers.order);
    res.status(200).json(layers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur lors de la récupération des couches du hero" });
  }
};
