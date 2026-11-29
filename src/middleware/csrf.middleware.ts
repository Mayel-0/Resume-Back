import type { RequestHandler } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// Le cookie `token` est partagé sur .mael-llado.com : un autre sous-domaine
// pourrait déclencher une requête authentifiée. On n'accepte donc une
// écriture que si le navigateur déclare qu'elle vient de l'admin.
export const requireAllowedOrigin = (allowedOrigins: readonly string[]): RequestHandler =>
  (req, res, next) => {
    if (SAFE_METHODS.has(req.method)) {
      next();
      return;
    }
    const origin = req.get("origin");
    if (origin === undefined || !allowedOrigins.includes(origin)) {
      res.status(403).json({ error: "Origine non autorisée." });
      return;
    }
    next();
  };
