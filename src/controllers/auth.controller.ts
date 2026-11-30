import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { CookieOptions, RequestHandler } from "express";
import { db } from "../db/index.js";
import { admins, otpCodes } from "../db/schema.js";
import { eq, and, gt, lt, sql } from "drizzle-orm";
import { env } from "../env.js";
import { sendError } from "../lib/http.js";
import { sendOtpEmail } from "../lib/mailer.js";
import { OTP_MAX_ATTEMPTS, OTP_TTL_MS, generateOtp, hashOtp, otpHashesEqual } from "../lib/otp.js";
import { loginSchema, verifyOtpSchema, type AdminTokenPayload } from "../models/index.js";

// Mêmes options à la pose et à la suppression, sinon le navigateur
// ne retrouve pas le cookie à effacer.
const sessionCookie: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  domain: ".mael-llado.com",
};

// Hash bcrypt (coût 10) d'un mot de passe jamais utilisé.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomUUID(), 10);

export const login: RequestHandler = async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const adminList = await db
      .select()
      .from(admins)
      .where(eq(admins.email, email));
    const admin = adminList[0];

    // bcrypt tourne aussi quand l'e-mail est inconnu : même durée de réponse,
    // pas de moyen de deviner quels e-mails existent.
    const isPasswordValid = await bcrypt.compare(
      password,
      admin?.passwordHash ?? DUMMY_HASH,
    );
    if (!admin || !isPasswordValid) {
      res.status(401).json({ error: "Email ou mot de passe incorrect" });
      return;
    }

    const code = generateOtp();
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    // Invalider les anciens codes non utilisés
    await db.delete(otpCodes).where(eq(otpCodes.email, email));

    // Stocker le nouveau code
    await db
      .insert(otpCodes)
      .values({ email, code: hashOtp(env.JWT_SECRET, email, code), expiresAt });

    // Envoyer l'email
    await sendOtpEmail(email, code);

    res.status(200).json({ message: "Code envoyé sur votre email." });
  } catch (error) {
    sendError(res, error, "Erreur lors de la connexion");
  }
};

export const verifyOtp: RequestHandler = async (req, res) => {
  try {
    const { email, code } = verifyOtpSchema.parse(req.body);
    const now = new Date();

    // Le compteur est incrémenté AVANT la comparaison, en une seule requête
    // atomique : des essais parallèles ne dépassent jamais OTP_MAX_ATTEMPTS.
    const [otp] = await db
      .update(otpCodes)
      .set({ attempts: sql`${otpCodes.attempts} + 1` })
      .where(
        and(
          eq(otpCodes.email, email),
          eq(otpCodes.used, false),
          gt(otpCodes.expiresAt, now),
          lt(otpCodes.attempts, OTP_MAX_ATTEMPTS),
        ),
      )
      .returning();

    if (!otp || !otpHashesEqual(otp.code, hashOtp(env.JWT_SECRET, email, code))) {
      res.status(401).json({ error: "Code invalide ou expiré." });
      return;
    }

    // Usage unique : si une requête concurrente l'a déjà consommé, on refuse.
    const consumed = await db
      .update(otpCodes)
      .set({ used: true })
      .where(and(eq(otpCodes.id, otp.id), eq(otpCodes.used, false)))
      .returning({ id: otpCodes.id });
    if (consumed.length === 0) {
      res.status(401).json({ error: "Code invalide ou expiré." });
      return;
    }

    const adminList = await db
      .select()
      .from(admins)
      .where(eq(admins.email, email));
    const admin = adminList[0];

    if (!admin) {
      res.status(401).json({ error: "Code invalide ou expiré." });
      return;
    }

    const payload: AdminTokenPayload = { id: admin.id, email: admin.email };
    const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: "1h" });

    res.cookie("token", token, { ...sessionCookie, maxAge: 60 * 60 * 1000 });

    res.status(200).json({ message: "Connexion réussie !" });
  } catch (error) {
    sendError(res, error, "Erreur lors de la vérification");
  }
};

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie("token", sessionCookie);
  res.status(200).json({ message: "Déconnecté" });
};
