import crypto from "node:crypto";

export const OTP_MAX_ATTEMPTS = 5;
export const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_DIGITS = 6;

/** Code à 6 chiffres, 000000 à 999999 inclus. */
export const generateOtp = (): string =>
  crypto.randomInt(0, 10 ** OTP_DIGITS).toString().padStart(OTP_DIGITS, "0");

/** Empreinte HMAC du code : la base ne contient jamais le code en clair. */
export const hashOtp = (secret: string, email: string, code: string): string =>
  crypto.createHmac("sha256", secret).update(`${email}:${code}`).digest("hex");

export const otpHashesEqual = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
};
