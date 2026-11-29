import { Router, raw } from "express";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../env.js";

/** Types acceptés → extension écrite sur le disque (jamais celle du client). */
const EXTENSION_BY_MIME: Readonly<Record<string, string>> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/avif": "avif",
};

const router = Router();

// Le fichier arrive tel quel dans le corps de la requête (pas de multipart),
// avec son type MIME en Content-Type. La taille est plafonnée par express.
router.post(
  "/uploads",
  raw({ type: Object.keys(EXTENSION_BY_MIME), limit: env.UPLOAD_MAX_BYTES }),
  async (req, res) => {
    const mime = req.headers["content-type"]?.split(";")[0]?.trim() ?? "";
    const extension = EXTENSION_BY_MIME[mime];

    if (!extension || !Buffer.isBuffer(req.body) || req.body.length === 0) {
      res.status(415).json({ error: "Image attendue : webp, png, jpg ou avif." });
      return;
    }

    try {
      const fileName = `${randomUUID()}.${extension}`;
      await mkdir(env.UPLOADS_DIR, { recursive: true });
      await writeFile(path.join(env.UPLOADS_DIR, fileName), req.body);
      res.status(201).json({ url: `/uploads/${fileName}` });
    } catch (error) {
      console.error("Échec de l'upload :", error);
      res.status(500).json({ error: "Impossible d'enregistrer l'image." });
    }
  },
);

export default router;
