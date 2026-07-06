import test from "node:test";
import assert from "node:assert/strict";
import { getServerMetadata } from "../lib/server-info.js";

test("returns name and version from package.json", () => {
  const info = getServerMetadata();
  assert.equal(info.name, "simplefin-mcp");
  assert.equal(info.version, "1.0.0");
});

test("returns only name and version keys", () => {
  const info = getServerMetadata();
  assert.deepEqual(Object.keys(info).sort(), ["name", "version"]);
});
