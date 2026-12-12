import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "node:path";
import { env } from "./env.js";

import apiRoutes from "./routes/index.js";
import projectRoutes from "./routes/projects.route.js";
import socialRoutes from "./routes/socials.route.js";
import profilRoutes from "./routes/profil.route.js";
import sectionsRoutes from "./routes/sections.route.js";
import heroLayersRoutes from "./routes/heroLayers.route.js";
import servicesRoutes from "./routes/services.route.js";
import siteTextsRoutes from "./routes/siteTexts.route.js";
import timelineRoutes from "./routes/timeline.route.js";
import skillCategoriesRoutes from "./routes/skillCategories.route.js";
import skillItemsRoutes from "./routes/skillItems.route.js";
import projectTagsRoutes from "./routes/projectTags.route.js";
import projectTechStackRoutes from "./routes/projectTechStack.route.js";
import authRoutes from "./routes/auth.route.js";
import briefsRoutes from "./routes/brief.route.js";

import adminRoutes from "./routes/admin.route.js";

import {
  notFoundHandler,
  errorHandler,
} from "./middleware/error.middleware.js";
import { requireAllowedOrigin } from "./middleware/csrf.middleware.js";

// Les origines locales de dev ne sont autorisées qu'hors production.
export const allowedOrigins = [
  "https://mael-llado.com",
  "https://www.mael-llado.com",
  "https://admin.mael-llado.com",
  ...(env.NODE_ENV === "production"
    ? []
    : ["http://localhost:5173", "http://localhost:5174"]),
];

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

// ── Middlewares globaux ──────────────────────────────────────
// Les images/PDF sont servis à d'autres origines (front, admin).
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json());

// ── Routes statiques ────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", message: "Resume Back API is running" });
});
// Images uploadées depuis l'admin. Les noms sont générés côté serveur et ne
// sont jamais réutilisés : le cache peut être long sans risque.
app.use(
  "/uploads",
  express.static(env.UPLOADS_DIR, {
    maxAge: "30d",
    immutable: true,
    index: false,
    dotfiles: "deny",
    setHeaders: (res) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  }),
);
app.use("/images", express.static(path.join(process.cwd(), "public/images")));

app.use(
  "/documents",
  express.static(path.join(process.cwd(), "public/documents"), {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".pdf")) {
        res.setHeader("Content-Type", "application/pdf");
      }
      res.setHeader("Content-Disposition", "attachment");
    },
  }),
);

app.use("/svg", express.static(path.join(process.cwd(), "public/svg")));

// ── Routes API ───────────────────────────────────────────────
app.use("/api/auth", authRoutes); // ← auth en premier
app.use("/api", apiRoutes);
app.use("/api", projectRoutes);
app.use("/api", socialRoutes);
app.use("/api", profilRoutes);
app.use("/api", sectionsRoutes);
app.use("/api", timelineRoutes);
app.use("/api", heroLayersRoutes);
app.use("/api", servicesRoutes);
app.use("/api", siteTextsRoutes);
app.use("/api", skillCategoriesRoutes);
app.use("/api", skillItemsRoutes);
app.use("/api", projectTagsRoutes);
app.use("/api", projectTechStackRoutes);
app.use("/api", briefsRoutes);

const ADMIN_ORIGINS =
  env.NODE_ENV === "production"
    ? ["https://admin.mael-llado.com"]
    : ["https://admin.mael-llado.com", "http://localhost:5174"];
app.use("/api/admin", requireAllowedOrigin(ADMIN_ORIGINS), adminRoutes);

// ── Gestion d'erreurs ────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
