import { Router } from "express";
import { getAllSiteTexts } from "../controllers/siteTexts.controller.js";

const router = Router();

router.get("/site-texts", getAllSiteTexts);

export default router;
