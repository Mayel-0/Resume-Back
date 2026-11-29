import { test } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "express";
import { requireAllowedOrigin } from "./csrf.middleware.js";

const ADMIN = "https://admin.mael-llado.com";
const guard = requireAllowedOrigin([ADMIN]);

const run = (method: string, origin?: string) => {
  let status = 200;
  let nextCalled = false;
  const req = { method, get: () => origin } as unknown as Request;
  const res = {
    status(code: number) {
      status = code;
      return this;
    },
    json() {
      return this;
    },
  } as unknown as Response;
  guard(req, res, () => {
    nextCalled = true;
  });
  return { status, nextCalled };
};

test("laisse passer une écriture venant de l'admin", () => {
  assert.equal(run("POST", ADMIN).nextCalled, true);
});

test("refuse une écriture d'une autre origine", () => {
  for (const method of ["POST", "PATCH", "PUT", "DELETE"]) {
    const result = run(method, "https://evil.mael-llado.com");
    assert.deepEqual(result, { status: 403, nextCalled: false });
  }
});

test("refuse une écriture sans en-tête Origin", () => {
  assert.deepEqual(run("DELETE"), { status: 403, nextCalled: false });
});

test("laisse passer les lectures sans contrôle", () => {
  assert.equal(run("GET", "https://evil.example").nextCalled, true);
});
