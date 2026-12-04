import { Router, Request, Response } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { parseBody } from "../lib/validation";
import { cacheInvalidateCompany } from "../lib/redis";

const router = Router();

const createMaterialSchema = z.object({
  name: z.string().trim().min(1, "Material name is required").max(200),
  category: z.string().trim().min(1, "Category is required").max(100),
  quantity: z.coerce.number().positive("Quantity must be greater than 0"),
  unit: z.string().trim().min(1, "Unit is required").max(50),
  description: z.string().trim().max(2000).optional(),
  pricePerUnit: z.coerce.number().nonnegative().optional().nullable(),
  form: z.string().trim().max(50).optional().nullable(),
});

// GET /api/materials — list all materials (with company info)
router.get("/", requireAuth, async (_req: Request, res: Response) => {
  try {
    const materials = await prisma.material.findMany({
      include: { company: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(
      materials.map((m) => ({
        id: m.id,
        name: m.name,
        category: m.category,
        description: m.description,
        quantityAvailable: m.quantityAvailable,
        unit: m.unit,
        pricePerUnit: m.pricePerUnit,
        currency: m.currency,
        form: m.form,
        availability: m.availability,
        verificationStatus: m.verificationStatus,
        carbonFootprint: m.carbonFootprint,
        company: {
          id: m.company.id,
          name: m.company.name,
          industry: m.company.industry,
        },
        createdAt: m.createdAt,
      }))
    );
  } catch (error) {
    console.error("Error fetching materials:", error);
    res.status(500).json({ error: "Failed to fetch materials" });
  }
});

// POST /api/materials — create a new material
router.post("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const role = req.user!.role;
    if (role !== "COMPANY_MANAGER" && role !== "ADMIN") {
      res.status(403).json({ error: "Only managers can add materials" });
      return;
    }

    const companyId = req.user!.companyId;
    if (!companyId) {
      res.status(400).json({ error: "No company associated" });
      return;
    }

    const body = parseBody(createMaterialSchema, req.body, res);
    if (!body) return;

    const material = await prisma.$transaction(async (tx) => {
      const created = await tx.material.create({
        data: {
          companyId,
          name: body.name,
          category: body.category,
          description: body.description || "Manually added material.",
          quantityAvailable: body.quantity,
          unit: body.unit,
          pricePerUnit: body.pricePerUnit ?? null,
          form: body.form ?? null,
          availability: "AVAILABLE",
          verificationStatus: "MANAGER_VERIFIED",
          carbonFootprint: 0.15,
          virginEquivalentEmissions: 1.5,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: req.user!.id,
          action: "MATERIAL_CREATED",
          entityType: "MATERIAL",
          entityId: created.id,
          details: JSON.stringify({
            material: created.name,
            quantity: created.quantityAvailable,
            unit: created.unit,
            manuallyAdded: true,
          }),
        },
      });

      return created;
    });

    await cacheInvalidateCompany(companyId);
    res.status(201).json({ success: true, materialId: material.id });
  } catch (error) {
    console.error("Material creation error:", error);
    res.status(500).json({ error: "Failed to create material" });
  }
});

export default router;
