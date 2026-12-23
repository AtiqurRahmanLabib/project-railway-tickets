import "dotenv/config";
import { createHmac, randomBytes } from "node:crypto";

// Used only when no configured secret exists (e.g. local development or tests).
// A process-lifetime fallback keeps hashes stable within a run without
// hard-coding a secret in source control.
const FALLBACK_KEY = randomBytes(32).toString("hex");

function getHashKey(): string {
  return (
    process.env.PII_HASH_SECRET ||
    process.env.BETTER_AUTH_SECRET ||
    FALLBACK_KEY
  );
}

/**
 * Keyed hash for write-only identifiers such as traveller document numbers.
 * The raw identifier is never persisted or returned (API_SPECIFICATION §10.1).
 */
export function hashIdNumber(value: string): string {
  return createHmac("sha256", getHashKey()).update(value).digest("hex");
}
