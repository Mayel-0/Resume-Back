import { Router } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { projects, projectTags, projectTechStack } from "../db/schema.js";
import { sendError } from "../lib/http.js";
import { idSchema, saveProjectFullSchema } from "../models/index.js";

const router = Router();

/**
 * PUT /projects/:id/full — enregistre un projet, ses tags et sa stack
 * dans une seule transaction : tout est enregistré, ou rien.
 */
router.put("/projects/:id/full", async (req, res) => {
  try {
    const id = idSchema.parse(req.params.id);
    const { project, tags, techStack } = saveProjectFullSchema.parse(req.body);

    const saved = await db.transaction(async (tx) => {
      const [updated] = await tx.update(projects).set(project).where(eq(projects.id, id)).returning();
      if (!updated) return null;

      await tx.delete(projectTags).where(eq(projectTags.projectId, id));
      await tx.delete(projectTechStack).where(eq(projectTechStack.projectId, id));
      const savedTags = tags.length
        ? await tx.insert(projectTags).values(tags.map((tag) => ({ projectId: id, tag }))).returning()
        : [];
      const savedStack = techStack.length
        ? await tx
            .insert(projectTechStack)
            .values(techStack.map((item) => ({ ...item, projectId: id })))
            .returning()
        : [];

      return { project: updated, tags: savedTags, techStack: savedStack };
    });

    if (!saved) {
      res.status(404).json({ error: "Projet introuvable" });
      return;
    }
    res.json(saved);
  } catch (error) {
    sendError(res, error, "Erreur lors de l'enregistrement du projet");
  }
});

export default router;
