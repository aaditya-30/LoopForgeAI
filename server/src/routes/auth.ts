import { Router, Request, Response } from "express";
import { hashSync, compareSync } from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { parseBody } from "../lib/validation";

const router = Router();

const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  companyName: z.string().trim().min(1, "Company name is required").max(200),
  industry: z.string().trim().min(1, "Industry is required").max(120),
  companySize: z.string().trim().max(50).optional().nullable(),
  country: z.string().trim().max(100).optional(),
  city: z.string().trim().max(100).optional().nullable(),
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const data = parseBody(loginSchema, req.body, res);
    if (!data) return;

    const email = data.email.toLowerCase();
    const { password } = data;

    // Demo shortcut is strictly restricted to non-production environments
    if (
      process.env.NODE_ENV !== "production" &&
      email === "demo" &&
      password === "demo"
    ) {
      const demoUser = await prisma.user.findFirst({
        where: { email: "manager@greensugar.com" },
        include: { company: true },
      });
      if (demoUser) {
        res.json({
          id: demoUser.id,
          email: demoUser.email,
          name: demoUser.name,
          role: demoUser.role,
          companyId: demoUser.companyId,
          companyName: demoUser.company?.name ?? null,
        });
        return;
      }
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { company: true },
    });

    if (!user || !compareSync(password, user.passwordHash)) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      companyId: user.companyId,
      companyName: user.company?.name ?? null,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

// POST /api/auth/register
router.post("/register", async (req: Request, res: Response) => {
  try {
    const data = parseBody(registerSchema, req.body, res);
    if (!data) return;

    const email = data.email.toLowerCase();

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(409).json({ error: "An account with this email already exists." });
      return;
    }

    const passwordHash = hashSync(data.password, 10);

    const created = await prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          name: data.companyName,
          industry: data.industry,
          companySize: data.companySize || null,
          country: data.country || "India",
          city: data.city || null,
        },
      });

      const user = await tx.user.create({
        data: {
          name: data.name,
          email,
          passwordHash,
          role: "COMPANY_MANAGER",
          companyId: company.id,
        },
      });

      return { company, user };
    });

    res.status(201).json({
      success: true,
      userId: created.user.id,
      companyId: created.company.id,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

export default router;
