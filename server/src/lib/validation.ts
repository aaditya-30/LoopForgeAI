import { Response } from "express";
import { z } from "zod";

/**
 * Parses a JSON string safely without throwing on malformed payloads.
 */
export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/**
 * Validates request payloads with Zod and sends a uniform 400 response on failure.
 */
export function parseBody<T extends z.ZodTypeAny>(
  schema: T,
  body: unknown,
  res: Response
): z.infer<T> | null {
  const result = schema.safeParse(body);
  if (!result.success) {
    res.status(400).json({
      error: "Validation failed",
      details: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return null;
  }
  return result.data;
}

/**
 * Checks whether the authenticated user's company is a party to a record (or is ADMIN).
 */
export function hasCompanyAccess(
  user: { role: string; companyId: string | null },
  ...allowedCompanyIds: Array<string | null | undefined>
): boolean {
  if (user.role === "ADMIN") return true;
  if (!user.companyId) return false;
  return allowedCompanyIds.includes(user.companyId);
}
