import type { RequestHandler } from "express";
import { db } from "../db/index.js";
import { services } from "../db/schema.js";

export const getAllServices: RequestHandler = async (_req, res) => {
  try {
    const rows = await db.select().from(services).orderBy(services.order);
    res.status(200).json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur lors de la récupération des offres" });
  }
};
