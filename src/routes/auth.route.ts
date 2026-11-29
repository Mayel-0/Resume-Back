import { Router } from "express";
import { login, logout, verifyOtp } from "../controllers/auth.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import rateLimit from "express-rate-limit";

const router = Router();

const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Trop de tentatives. Réessayez dans 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limite par e-mail en plus de la limite par IP : un attaquant qui change
// d'IP ne peut pas multiplier ses essais sur un même compte.
const emailRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyGenerator: (req) =>
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "no-email",
  message: { error: "Trop de tentatives. Réessayez dans 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/login", loginRateLimit, emailRateLimit, login);
router.post("/verify-otp", loginRateLimit, emailRateLimit, verifyOtp);
router.post("/logout", logout);

router.get("/me", verifyToken, (req, res) => {
  // verifyToken garantit la présence de req.admin ; la vérification
  // reste là pour TypeScript et en cas de changement d'ordre des middlewares.
  if (!req.admin) {
    res.status(401).json({ error: "Accès refusé. Jeton manquant." });
    return;
  }
  res.status(200).json({ id: req.admin.id, email: req.admin.email });
});

export default router;
