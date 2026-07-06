export function decodeSetupToken(setupToken) {
  const claimUrl = Buffer.from(setupToken, "base64").toString("utf-8");
  if (!claimUrl.startsWith("https://")) {
    throw new Error("Invalid setup token: decoding did not produce an https URL.");
  }
  return claimUrl;
}
