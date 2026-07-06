export function decodeSetupToken(setupToken) {
  const claimUrl = Buffer.from(setupToken, "base64").toString("utf-8");
  if (!claimUrl.startsWith("http")) {
    throw new Error("Invalid setup token: decoding did not produce a URL.");
  }
  return claimUrl;
}
