#!/usr/bin/env node
// One-time setup: claims a SimpleFin Setup Token and stores the resulting
// Access URL in credentials.json (mode 600). Run this yourself with your
// own token - it is never run on your behalf by an agent.
//
// Usage: npm run claim -- "<base64 setup token from your SimpleFin bridge>"

import { writeFileSync, chmodSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { decodeSetupToken } from "./lib/token.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const credentialsPath = join(__dirname, "credentials.json");

async function main() {
  const setupToken = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
  if (!setupToken) {
    console.error("Usage: npm run claim -- \"<setup token>\"");
    console.error("Get a setup token from your SimpleFin bridge, e.g. https://bridge.simplefin.org/simplefin/create");
    console.error("Optional: pass --dry-run to verify a token decodes without claiming it.");
    process.exit(1);
  }

  let claimUrl;
  try {
    claimUrl = decodeSetupToken(setupToken);
  } catch (err) {
    console.error("That doesn't look like a valid setup token - decoding it did not produce a URL.");
    console.error(err.message);
    process.exit(1);
  }

  if (process.argv.includes("--dry-run")) {
    console.log(`Dry run: token decodes to a claim URL on host ${new URL(claimUrl).host}. No claim attempted.`);
    process.exit(0);
  }

  const response = await fetch(claimUrl, { method: "POST" });
  if (!response.ok) {
    console.error(`Claim failed: HTTP ${response.status} ${response.statusText}`);
    console.error("Setup tokens are single-use - if this token was already claimed, generate a new one from your bridge.");
    process.exit(1);
  }

  const accessUrl = (await response.text()).trim();
  writeFileSync(credentialsPath, JSON.stringify({ accessUrl }, null, 2), { mode: 0o600 });
  chmodSync(credentialsPath, 0o600);

  console.log(`Access URL claimed and stored at ${credentialsPath} (mode 600).`);
  console.log("This file is git-ignored. Do not commit it or paste its contents anywhere.");
}

main().catch((err) => {
  console.error("Claim failed:", err.message);
  process.exit(1);
});
