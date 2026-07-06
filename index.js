#!/usr/bin/env node
// Minimal, read-only MCP server for SimpleFin. Exposes two tools:
// list_accounts (balances only) and get_transactions (with date/pending
// filters). Never writes to SimpleFin - the protocol itself is GET-only.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { buildSearchParams } from "./lib/params.js";
import { getServerMetadata } from "./lib/server-info.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const credentialsPath = join(__dirname, "credentials.json");

function loadAccessUrl() {
  let raw;
  try {
    raw = readFileSync(credentialsPath, "utf-8");
  } catch {
    throw new Error(
      `No credentials.json found at ${credentialsPath}. Run "npm run claim -- <your setup token>" first.`
    );
  }
  const { accessUrl } = JSON.parse(raw);
  if (!accessUrl) throw new Error("credentials.json exists but has no accessUrl field.");
  return accessUrl;
}

async function simplefinGet(path, params = {}) {
  const accessUrl = loadAccessUrl();
  const parsed = new URL(accessUrl);
  const auth = Buffer.from(`${parsed.username}:${parsed.password}`).toString("base64");

  const target = new URL(parsed.origin + parsed.pathname + path);
  target.search = buildSearchParams(params).toString();

  const response = await fetch(target, {
    headers: { Authorization: `Basic ${auth}` },
  });

  if (!response.ok) {
    throw new Error(`SimpleFin request failed: HTTP ${response.status} ${response.statusText}`);
  }
  return response.json();
}

const server = new McpServer({
  name: "simplefin-mcp",
  version: "1.0.0",
});

server.tool(
  "list_accounts",
  "List SimpleFin-linked accounts with current balances. Read-only, no transactions.",
  {},
  async () => {
    const data = await simplefinGet("/accounts", { "balances-only": 1 });
    return {
      content: [{ type: "text", text: JSON.stringify(data.accounts, null, 2) }],
    };
  }
);

server.tool(
  "get_transactions",
  "Get transactions for one or more accounts within an optional date range.",
  {
    startDate: z.number().int().optional().describe("Unix epoch timestamp - only transactions on or after this date"),
    endDate: z.number().int().optional().describe("Unix epoch timestamp - only transactions before this date"),
    includePending: z.boolean().optional().describe("Include pending transactions (default: excluded)"),
    accountIds: z.array(z.string()).optional().describe("Restrict to these account IDs (default: all accounts)"),
  },
  async ({ startDate, endDate, includePending, accountIds }) => {
    const data = await simplefinGet("/accounts", {
      "start-date": startDate,
      "end-date": endDate,
      pending: includePending ? 1 : undefined,
      account: accountIds,
    });
    return {
      content: [{ type: "text", text: JSON.stringify(data.accounts, null, 2) }],
    };
  }
);

server.tool(
  "get_server_info",
  "Return this server's name and version.",
  {},
  () => {
    const info = getServerMetadata();
    return {
      content: [{ type: "text", text: JSON.stringify(info, null, 2) }],
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
