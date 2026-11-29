import assert from "node:assert/strict";
import { test } from "node:test";
import { OTP_MAX_ATTEMPTS, generateOtp, hashOtp, otpHashesEqual } from "./otp.js";

const SECRET = "x".repeat(32);

test("generateOtp renvoie toujours 6 chiffres, zéros initiaux compris", () => {
  for (let i = 0; i < 2000; i++) assert.match(generateOtp(), /^\d{6}$/);
});

test("hashOtp ne contient pas le code et dépend de l'e-mail et du secret", () => {
  const h = hashOtp(SECRET, "a@b.fr", "123456");
  assert.ok(!h.includes("123456"));
  assert.notEqual(h, hashOtp(SECRET, "c@d.fr", "123456"));
  assert.notEqual(h, hashOtp("y".repeat(32), "a@b.fr", "123456"));
});

test("otpHashesEqual accepte l'égalité et refuse le reste", () => {
  const h = hashOtp(SECRET, "a@b.fr", "123456");
  assert.equal(otpHashesEqual(h, hashOtp(SECRET, "a@b.fr", "123456")), true);
  assert.equal(otpHashesEqual(h, hashOtp(SECRET, "a@b.fr", "654321")), false);
  assert.equal(otpHashesEqual(h, "court"), false);
});

test("le nombre d'essais est borné à 5", () => {
  assert.equal(OTP_MAX_ATTEMPTS, 5);
});
