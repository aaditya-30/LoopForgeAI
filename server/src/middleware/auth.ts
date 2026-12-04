import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  companyId: string | null;
  companyName: string | null;
}

// Extend Express Request to include the authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/**
 * Middleware that verifies the signed JWT issued by the frontend /api/auth/token route.
 * Both services must share the same NEXTAUTH_SECRET.
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing or invalid authorization header" });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ error: "Missing or invalid authorization header" });
    return;
  }

  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) {
    console.error("NEXTAUTH_SECRET is not configured");
    res.status(500).json({ error: "Server misconfigured" });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    }) as jwt.JwtPayload;

    const userId = typeof decoded.sub === "string" ? decoded.sub : decoded.id;
    if (
      typeof userId !== "string" ||
      !userId ||
      typeof decoded.email !== "string" ||
      typeof decoded.role !== "string"
    ) {
      res.status(401).json({ error: "Invalid token claims" });
      return;
    }

    req.user = {
      id: userId,
      email: decoded.email,
      role: decoded.role,
      companyId: typeof decoded.companyId === "string" ? decoded.companyId : null,
      companyName: typeof decoded.companyName === "string" ? decoded.companyName : null,
    };

    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
