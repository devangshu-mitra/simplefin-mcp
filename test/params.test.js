import test from "node:test";
import assert from "node:assert/strict";
import { buildSearchParams } from "../lib/params.js";

test("sets scalar params and skips undefined", () => {
  const sp = buildSearchParams({ "start-date": 1751760000, pending: undefined });
  assert.equal(sp.get("start-date"), "1751760000");
  assert.equal(sp.has("pending"), false);
});

test("appends array params once per value", () => {
  const sp = buildSearchParams({ account: ["a1", "a2"] });
  assert.deepEqual(sp.getAll("account"), ["a1", "a2"]);
});
