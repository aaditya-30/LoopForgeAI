/**
 * Normalizes FRONTEND_URL (supports comma-separated list) into exact URL origins
 * to prevent prefix-spoofing attacks (e.g. https://app.vercel.app.evil.com).
 */
export function parseAllowedOrigins(
  frontendUrl: string | undefined = process.env.FRONTEND_URL,
  nodeEnv: string | undefined = process.env.NODE_ENV
): Set<string> {
  const origins = new Set<string>();

  if (frontendUrl) {
    for (const raw of frontendUrl.split(",")) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      try {
        const parsed = new URL(trimmed);
        origins.add(parsed.origin);
      } catch {
        console.warn(`Ignoring invalid FRONTEND_URL origin: ${trimmed}`);
      }
    }
  }

  if (nodeEnv !== "production") {
    origins.add("http://localhost:3000");
  }

  return origins;
}

/**
 * Validates critical runtime configuration at server startup.
 */
export function validateRuntimeEnv(): void {
  if (!process.env.NEXTAUTH_SECRET) {
    console.warn("WARNING: NEXTAUTH_SECRET is not set. Authenticated requests will fail.");
  } else if (process.env.NODE_ENV === "production" && process.env.NEXTAUTH_SECRET.length < 32) {
    console.warn("WARNING: NEXTAUTH_SECRET should be at least 32 characters in production.");
  }

  if (process.env.NODE_ENV === "production" && !process.env.FRONTEND_URL) {
    console.warn("WARNING: FRONTEND_URL is not set in production; browser CORS requests will be blocked.");
  }
}
