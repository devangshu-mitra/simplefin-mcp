import test from "node:test";
import assert from "node:assert/strict";
import { decodeSetupToken } from "../lib/token.js";

test("decodes a base64 claim URL", () => {
  const url = "https://example.org/simplefin/claim/ABC";
  assert.equal(decodeSetupToken(Buffer.from(url).toString("base64")), url);
});

test("rejects non-URL tokens", () => {
  assert.throws(() => decodeSetupToken(Buffer.from("not a url").toString("base64")));
});

test("rejects plaintext http URLs", () => {
  const url = "http://example.org/simplefin/claim/ABC";
  assert.throws(() => decodeSetupToken(Buffer.from(url).toString("base64")));
});
