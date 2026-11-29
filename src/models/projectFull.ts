import { z } from "zod";
import { createProjectTagSchema } from "./projectTag.js";
import { createProjectTechStackSchema } from "./projectTechStack.js";
import { updateProjectSchema } from "./project.js";

/**
 * Enregistrement complet d'un projet en une fois : ses champs, la liste
 * de ses tags et sa stack technique. Les listes remplacent celles qui
 * existent (un tag absent de la liste est supprimé).
 */
export const saveProjectFullSchema = z.object({
  project: updateProjectSchema,
  tags: z.array(createProjectTagSchema.shape.tag).max(50),
  techStack: z.array(createProjectTechStackSchema.omit({ projectId: true })).max(50),
});

export type SaveProjectFull = z.infer<typeof saveProjectFullSchema>;
