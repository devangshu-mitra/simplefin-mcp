# simplefin-mcp

Minimal, read-only MCP server for [SimpleFin](https://www.simplefin.org/) - lists account
balances and transactions. Built from scratch instead of adopting an existing community
server, since this handles live banking credentials and the existing options had no
license, no visible activity, and an unclaimed maintainer listing.

## What this does not do

Read-only. There is no write/transfer capability anywhere in this code, and the SimpleFin
protocol itself has no write operations to expose. This server cannot move money.

## Setup

1. Get a Setup Token from your SimpleFin bridge (e.g. `https://bridge.simplefin.org/simplefin/create`,
   or `https://beta-bridge.simplefin.org` for the newer bridge). This is a one-time claim
   token tied to your own bank connection - generate it yourself, do not share it.
2. Install dependencies: `npm install`
3. Claim the token: `npm run claim -- "<your setup token>"`
   This writes `credentials.json` (mode 600, git-ignored) with your permanent Access URL.
   The setup token is single-use - if this fails because it was already claimed, generate
   a fresh one from your bridge. Pass `--dry-run` to verify a token decodes to a claim URL
   without actually claiming it (prints the host only, makes no network call).
4. Register this server in your MCP client config (e.g. Claude Code's `.mcp.json` or
   `claude mcp add`), pointing at `node index.js` in this directory.

## Tools exposed

- `list_accounts` - balances only, no transaction data.
- `get_transactions` - transactions for one or more accounts, with optional
  `startDate`/`endDate` (Unix epoch) and `includePending` filters.

## Testing without a real bank account

SimpleFin publishes a demo Access URL for testing the protocol without linking real
credentials - check the [developer guide](https://beta-bridge.simplefin.org/info/developers)
for the current demo URL if you want to verify this server works before claiming your
own token.

## Security notes

- `credentials.json` is git-ignored and mode 600. Never commit it, paste it into chat,
  or place it anywhere outside this directory.
- The Access URL functions as a live banking credential - treat it exactly like a password.
- This server makes GET requests only, over HTTPS, straight to your SimpleFin bridge.
  Nothing is proxied through a third party.
