import { Router } from "express";
import { getAllHeroLayers } from "../controllers/heroLayers.controller.js";

const router = Router();

router.get("/hero-layers", getAllHeroLayers);

export default router;
