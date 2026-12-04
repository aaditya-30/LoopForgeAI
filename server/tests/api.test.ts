import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { hashSync } from "bcryptjs";

// Set test environment variables before importing app
process.env.NODE_ENV = "test";
process.env.NEXTAUTH_SECRET = "test-nextauth-secret-at-least-32-characters";
process.env.FRONTEND_URL = "https://loopforge.vercel.app";
delete process.env.REDIS_URL;

const mockPrisma = vi.hoisted(() => ({
  $queryRaw: vi.fn(),
  $transaction: vi.fn(),
  $disconnect: vi.fn(),
  user: {
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
  },
  company: {
    create: vi.fn(),
    findUnique: vi.fn(),
  },
  material: {
    findMany: vi.fn(),
    create: vi.fn(),
  },
  match: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    count: vi.fn(),
  },
  transaction: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
  auditLog: {
    create: vi.fn(),
  },
  impactRecord: {
    findMany: vi.fn(),
  },
  notification: {
    findMany: vi.fn(),
  },
}));

vi.mock("../src/lib/prisma", () => ({
  prisma: mockPrisma,
}));

import { createApp } from "../src/app";

const SECRET = process.env.NEXTAUTH_SECRET!;

function signToken(claims: {
  sub: string;
  email: string;
  role: string;
  companyId: string | null;
  companyName?: string | null;
}): string {
  return jwt.sign(claims, SECRET, { algorithm: "HS256", expiresIn: "1h" });
}

describe("LoopForge AI API integration tests", () => {
  const app = createApp();

  beforeAll(() => {
    mockPrisma.$transaction.mockImplementation(async (cb: (tx: typeof mockPrisma) => unknown) =>
      cb(mockPrisma)
    );
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.$transaction.mockImplementation(async (cb: (tx: typeof mockPrisma) => unknown) =>
      cb(mockPrisma)
    );
  });

  describe("GET /health", () => {
    it("returns 200 and connected status when PostgreSQL responds to SELECT 1", async () => {
      mockPrisma.$queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);

      const res = await request(app).get("/health");

      expect(res.status).toBe(200);
      expect(res.body.status).toBe("ok");
      expect(res.body.database).toBe("connected");
      expect(res.body.redis).toBe("disabled");
      expect(typeof res.body.timestamp).toBe("string");
    });

    it("returns 503 when PostgreSQL is unreachable", async () => {
      mockPrisma.$queryRaw.mockRejectedValueOnce(new Error("connection refused"));

      const res = await request(app).get("/health");

      expect(res.status).toBe(503);
      expect(res.body.status).toBe("error");
      expect(res.body.database).toBe("disconnected");
    });
  });

  describe("CORS & Auth security", () => {
    it("rejects spoofed prefix-matching CORS origins with 403", async () => {
      const res = await request(app)
        .get("/health")
        .set("Origin", "https://loopforge.vercel.app.evil.com");

      expect(res.status).toBe(403);
      expect(res.body.error).toBe("Origin not allowed");
    });

    it("allows configured FRONTEND_URL origin", async () => {
      mockPrisma.$queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);

      const res = await request(app)
        .get("/health")
        .set("Origin", "https://loopforge.vercel.app");

      expect(res.status).toBe(200);
      expect(res.headers["access-control-allow-origin"]).toBe(
        "https://loopforge.vercel.app"
      );
    });

    it("rejects forged/unsigned JWTs (no jwt.decode bypass)", async () => {
      const forgedToken = jwt.sign(
        { sub: "admin-1", email: "attacker@evil.com", role: "ADMIN", companyId: "comp-1" },
        "wrong-secret"
      );

      const res = await request(app)
        .get("/api/materials")
        .set("Authorization", `Bearer ${forgedToken}`);

      expect(res.status).toBe(401);
      expect(res.body.error).toBe("Invalid or expired token");
    });

    it("handles malformed JSON payloads with 400 without leaking stack traces", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .set("Content-Type", "application/json")
        .send("{bad-json");

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Invalid JSON payload");
      expect(JSON.stringify(res.body)).not.toContain("SyntaxError");
    });
  });

  describe("Auth signup & login (/api/auth)", () => {
    it("returns 400 Zod validation error for invalid signup payload", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "",
        email: "not-an-email",
        password: "123",
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Validation failed");
      expect(Array.isArray(res.body.details)).toBe(true);
      expect(res.body.details.length).toBeGreaterThanOrEqual(3);
    });

    it("creates a company and manager user on valid signup", async () => {
      mockPrisma.user.findUnique.mockResolvedValueOnce(null);
      mockPrisma.company.create.mockResolvedValueOnce({
        id: "comp-new",
        name: "EcoPaper Mill",
        industry: "Paper & Packaging",
      });
      mockPrisma.user.create.mockResolvedValueOnce({
        id: "user-new",
        email: "founder@ecopaper.com",
        role: "COMPANY_MANAGER",
        companyId: "comp-new",
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Asha Rao",
        email: "Founder@EcoPaper.com",
        password: "securePassword123",
        companyName: "EcoPaper Mill",
        industry: "Paper & Packaging",
        city: "Pune",
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.companyId).toBe("comp-new");
      expect(res.body.userId).toBe("user-new");
    });

    it("returns 409 when registering with an already existing email", async () => {
      mockPrisma.user.findUnique.mockResolvedValueOnce({ id: "existing-user" });

      const res = await request(app).post("/api/auth/register").send({
        name: "Asha Rao",
        email: "existing@ecopaper.com",
        password: "securePassword123",
        companyName: "EcoPaper Mill",
        industry: "Paper & Packaging",
      });

      expect(res.status).toBe(409);
      expect(res.body.error).toContain("already exists");
    });

    it("logs in a user with valid credentials and rejects wrong password", async () => {
      const passwordHash = hashSync("demo123", 10);
      mockPrisma.user.findUnique.mockResolvedValue({
        id: "user-1",
        email: "manager@greensugar.com",
        name: "Rajesh Sharma",
        passwordHash,
        role: "COMPANY_MANAGER",
        companyId: "comp-1",
        company: { name: "GreenSugar Industries" },
      });

      const okRes = await request(app).post("/api/auth/login").send({
        email: "manager@greensugar.com",
        password: "demo123",
      });

      expect(okRes.status).toBe(200);
      expect(okRes.body.id).toBe("user-1");
      expect(okRes.body.companyId).toBe("comp-1");

      const badRes = await request(app).post("/api/auth/login").send({
        email: "manager@greensugar.com",
        password: "wrong-password",
      });

      expect(badRes.status).toBe(401);
      expect(badRes.body.error).toBe("Invalid credentials");
    });
  });

  describe("Materials endpoints (/api/materials)", () => {
    const managerToken = signToken({
      sub: "user-1",
      email: "manager@greensugar.com",
      role: "COMPANY_MANAGER",
      companyId: "comp-1",
      companyName: "GreenSugar Industries",
    });

    const viewerToken = signToken({
      sub: "user-2",
      email: "viewer@greensugar.com",
      role: "COMPANY_USER",
      companyId: "comp-1",
    });

    it("lists materials when authenticated", async () => {
      mockPrisma.material.findMany.mockResolvedValueOnce([
        {
          id: "mat-1",
          name: "Sugarcane Bagasse",
          category: "BIOMASS",
          description: "Dry fibrous residue",
          quantityAvailable: 500,
          unit: "tonnes",
          pricePerUnit: 1800,
          currency: "INR",
          form: "FIBER",
          availability: "AVAILABLE",
          verificationStatus: "MANAGER_VERIFIED",
          carbonFootprint: 0.15,
          company: {
            id: "comp-1",
            name: "GreenSugar Industries",
            industry: "Sugar Manufacturing",
          },
          createdAt: new Date("2026-11-01T00:00:00Z"),
        },
      ]);

      const res = await request(app)
        .get("/api/materials")
        .set("Authorization", `Bearer ${managerToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].name).toBe("Sugarcane Bagasse");
    });

    it("rejects non-manager material creation with 403", async () => {
      const res = await request(app)
        .post("/api/materials")
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({
          name: "Bagasse",
          category: "BIOMASS",
          quantity: 100,
          unit: "tonnes",
        });

      expect(res.status).toBe(403);
    });

    it("returns 400 Zod validation error for negative quantity on material creation", async () => {
      const res = await request(app)
        .post("/api/materials")
        .set("Authorization", `Bearer ${managerToken}`)
        .send({
          name: "Bagasse",
          category: "BIOMASS",
          quantity: -10,
          unit: "tonnes",
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Validation failed");
    });

    it("creates material for manager with valid payload", async () => {
      mockPrisma.material.create.mockResolvedValueOnce({
        id: "mat-new",
        name: "Fly Ash",
        quantityAvailable: 250,
        unit: "tonnes",
      });
      mockPrisma.auditLog.create.mockResolvedValueOnce({ id: "log-1" });

      const res = await request(app)
        .post("/api/materials")
        .set("Authorization", `Bearer ${managerToken}`)
        .send({
          name: "Fly Ash",
          category: "MINERALS",
          quantity: 250,
          unit: "tonnes",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.materialId).toBe("mat-new");
    });
  });

  describe("Matches endpoints (/api/matches)", () => {
    const buyerToken = signToken({
      sub: "user-buyer",
      email: "buyer@punjabpaper.com",
      role: "COMPANY_MANAGER",
      companyId: "comp-buyer",
    });

    const outsiderToken = signToken({
      sub: "user-other",
      email: "other@unrelated.com",
      role: "COMPANY_MANAGER",
      companyId: "comp-outsider",
    });

    it("lists matches for the authenticated user's company", async () => {
      mockPrisma.match.findMany.mockResolvedValueOnce([
        {
          id: "match-1",
          overallScore: 91,
          compatibilityScore: 92,
          compositionScore: 90,
          purityScore: 88,
          moistureScore: 85,
          quantityScore: 100,
          distanceScore: 80,
          carbonScore: 95,
          reliabilityScore: 90,
          distanceKm: 120,
          estimatedPricePerUnit: 1700,
          estimatedCO2Impact: -450,
          reasons: "[]",
          aiExplanation: "Strong fiber compatibility",
          status: "PENDING",
          sellerCompany: { id: "comp-seller", name: "GreenSugar", industry: "Sugar" },
          buyerCompany: { id: "comp-buyer", name: "Punjab Paper", industry: "Paper" },
          material: {
            id: "mat-1",
            name: "Bagasse",
            category: "BIOMASS",
            quantityAvailable: 300,
            unit: "tonnes",
            pricePerUnit: 1700,
          },
          createdAt: new Date("2026-11-01T00:00:00Z"),
        },
      ]);

      const res = await request(app)
        .get("/api/matches")
        .set("Authorization", `Bearer ${buyerToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].id).toBe("match-1");
    });

    it("blocks unrelated companies from viewing or accepting another company's match", async () => {
      mockPrisma.match.findUnique.mockResolvedValue({
        id: "match-1",
        sellerCompanyId: "comp-seller",
        buyerCompanyId: "comp-buyer",
        materialId: "mat-1",
        status: "PENDING",
        estimatedPricePerUnit: 1700,
        sellerCompany: { id: "comp-seller", name: "GreenSugar", industry: "Sugar" },
        buyerCompany: { id: "comp-buyer", name: "Punjab Paper", industry: "Paper" },
        material: {
          id: "mat-1",
          name: "Bagasse",
          category: "BIOMASS",
          quantityAvailable: 300,
          unit: "tonnes",
          pricePerUnit: 1700,
        },
        requirement: null,
        reasons: "[]",
        limitations: null,
        overallScore: 91,
        compatibilityScore: 92,
        compositionScore: 90,
        purityScore: 88,
        moistureScore: 85,
        quantityScore: 100,
        distanceScore: 80,
        carbonScore: 95,
        reliabilityScore: 90,
        distanceKm: 120,
        estimatedCO2Impact: -450,
        aiExplanation: "Strong match",
        createdAt: new Date("2026-11-01T00:00:00Z"),
      });

      const getRes = await request(app)
        .get("/api/matches/match-1")
        .set("Authorization", `Bearer ${outsiderToken}`);
      expect(getRes.status).toBe(403);

      const acceptRes = await request(app)
        .post("/api/matches/match-1/accept")
        .set("Authorization", `Bearer ${outsiderToken}`);
      expect(acceptRes.status).toBe(403);
    });

    it("accepts a match and creates a transaction for a participating company", async () => {
      mockPrisma.match.findUnique.mockResolvedValueOnce({
        id: "match-1",
        sellerCompanyId: "comp-seller",
        buyerCompanyId: "comp-buyer",
        materialId: "mat-1",
        status: "PENDING",
        estimatedPricePerUnit: 1700,
        material: {
          id: "mat-1",
          quantityAvailable: 300,
          unit: "tonnes",
          pricePerUnit: 1700,
        },
      });
      mockPrisma.transaction.findUnique.mockResolvedValueOnce(null);
      mockPrisma.transaction.create.mockResolvedValueOnce({ id: "tx-1" });
      mockPrisma.match.update.mockResolvedValueOnce({ id: "match-1", status: "APPROVED" });

      const res = await request(app)
        .post("/api/matches/match-1/accept")
        .set("Authorization", `Bearer ${buyerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.transactionId).toBe("tx-1");
    });
  });

  describe("Reverse proxy awareness", () => {
    it("sets X-Forwarded-For trust proxy and RateLimit headers on API responses", async () => {
      mockPrisma.material.findMany.mockResolvedValueOnce([]);
      const token = signToken({
        sub: "user-proxy",
        email: "proxy@test.com",
        role: "COMPANY_MANAGER",
        companyId: "comp-1",
      });

      const res = await request(app)
        .get("/api/materials")
        .set("X-Forwarded-For", "203.0.113.42")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.headers["ratelimit-limit"]).toBeDefined();
      expect(res.headers["ratelimit-remaining"]).toBeDefined();
    });
  });
});
