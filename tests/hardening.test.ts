import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import jwt from "jsonwebtoken";

const SECRET = "a".repeat(32);
process.env.DATABASE_URL = "postgres://u:p@127.0.0.1:1/db";
process.env.JWT_SECRET = SECRET;
process.env.NODE_ENV = "production";

const { default: app, allowedOrigins } = await import("../src/app.js");
const { verifyToken } = await import("../src/middleware/auth.middleware.js");

test("helmet actif et x-powered-by absent", async () => {
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  const res = await fetch(`http://127.0.0.1:${port}/health`);
  server.close();
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.ok(res.headers.get("strict-transport-security"));
});

test("CORS : pas de localhost en production", () => {
  assert.ok(allowedOrigins.every((o) => !o.includes("localhost")));
  assert.ok(allowedOrigins.includes("https://admin.mael-llado.com"));
});

function check(token: string): number {
  let status = 200;
  const res = { status(c: number) { status = c; return { json() {} }; } };
  verifyToken({ cookies: { token } } as never, res as never, () => {});
  return status;
}

test("jwt.verify refuse un jeton signé avec un autre algorithme", () => {
  const payload = { id: 1, email: "a@b.fr" };
  assert.equal(check(jwt.sign(payload, SECRET, { algorithm: "HS512" })), 401);
  assert.equal(check(jwt.sign({}, "", { algorithm: "none" } as never)), 401);
});
