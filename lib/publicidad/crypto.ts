import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function key() {
  const raw = process.env.SOCIAL_TOKEN_KEY;
  if (!raw) throw new Error("Falta SOCIAL_TOKEN_KEY");
  const buf = Buffer.from(raw, "base64");
  if (buf.length !== 32)
    throw new Error("SOCIAL_TOKEN_KEY debe ser 32 bytes en base64");
  return buf;
}

export function encryptToken(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return {
    token_enc: enc.toString("base64"),
    token_iv: iv.toString("base64"),
    token_tag: cipher.getAuthTag().toString("base64"),
  };
}

export function decryptToken(secret: {
  token_enc: string;
  token_iv: string;
  token_tag: string;
}) {
  const decipher = createDecipheriv(
    "aes-256-gcm",
    key(),
    Buffer.from(secret.token_iv, "base64"),
  );
  decipher.setAuthTag(Buffer.from(secret.token_tag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(secret.token_enc, "base64")),
    decipher.final(),
  ]).toString("utf8");
}
