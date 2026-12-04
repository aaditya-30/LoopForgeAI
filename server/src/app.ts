import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { prisma } from "./lib/prisma";
import { parseAllowedOrigins } from "./lib/env";
import { getRedisStatus, SafeRedisRateLimitStore } from "./lib/redis";
import authRoutes from "./routes/auth";
import predictionsRoutes from "./routes/predictions";
import materialsRoutes from "./routes/materials";
import matchesRoutes from "./routes/matches";
import transactionsRoutes from "./routes/transactions";
import aiRoutes from "./routes/ai";
import dashboardRoutes from "./routes/dashboard";

class CorsError extends Error {
  status = 403;
  constructor(origin: string) {
    super(`CORS: origin ${origin} not allowed`);
    this.name = "CorsError";
  }
}

export function createApp(): express.Express {
  const app = express();

  // Render and most PaaS reverse proxies set X-Forwarded-For
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(express.json({ limit: "2mb" }));

  const allowedOrigins = parseAllowedOrigins();

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow non-browser clients (curl, server-to-server, healthchecks) with no Origin header
        if (!origin) {
          callback(null, true);
          return;
        }
        try {
          const normalized = new URL(origin).origin;
          if (allowedOrigins.has(normalized)) {
            callback(null, true);
            return;
          }
        } catch {
          // Invalid Origin header
        }
        callback(new CorsError(origin));
      },
      credentials: true,
    })
  );

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.AUTH_RATE_LIMIT_MAX || 30),
    standardHeaders: true,
    legacyHeaders: false,
    store: new SafeRedisRateLimitStore("rl:auth:"),
    message: { error: "Too many authentication attempts, please try again later." },
  });

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.API_RATE_LIMIT_MAX || 300),
    standardHeaders: true,
    legacyHeaders: false,
    store: new SafeRedisRateLimitStore("rl:api:"),
    message: { error: "Too many requests, please try again later." },
  });

  // Healthcheck verifies live PostgreSQL connectivity (Redis is optional with safe fallback)
  app.get("/health", async (_req, res) => {
    const redisStatus = getRedisStatus();
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({
        status: "ok",
        database: "connected",
        redis: redisStatus,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Health check failed:", error);
      res.status(503).json({
        status: "error",
        database: "disconnected",
        redis: redisStatus,
        timestamp: new Date().toISOString(),
      });
    }
  });

  app.use("/api/auth", authLimiter, authRoutes);
  app.use("/api/predictions", apiLimiter, predictionsRoutes);
  app.use("/api/materials", apiLimiter, materialsRoutes);
  app.use("/api/matches", apiLimiter, matchesRoutes);
  app.use("/api/transactions", apiLimiter, transactionsRoutes);
  app.use("/api/ai", apiLimiter, aiRoutes);
  app.use("/api/dashboard", apiLimiter, dashboardRoutes);

  // Global error handler — never leak stack traces or internal details
  app.use(
    (
      err: Error & { status?: number; type?: string },
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      if (err instanceof CorsError) {
        res.status(403).json({ error: "Origin not allowed" });
        return;
      }

      if (err instanceof SyntaxError && err.type === "entity.parse.failed") {
        res.status(400).json({ error: "Invalid JSON payload" });
        return;
      }

      console.error("Unhandled error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  );

  return app;
}

const app = createApp();
export default app;
