import { Router, Request, Response } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { hasCompanyAccess, parseBody, safeJsonParse } from "../lib/validation";
import { cacheInvalidateCompany } from "../lib/redis";

const router = Router();

const updatePredictionSchema = z.object({
  action: z.enum(["APPROVE", "EDITED", "REJECT"]),
  editedData: z
    .object({
      name: z.string().trim().min(1).max(200).optional(),
      category: z.string().trim().min(1).max(100).optional(),
      quantity: z.coerce.number().positive().optional(),
      unit: z.string().trim().min(1).max(50).optional(),
      pricePerUnit: z.coerce.number().nonnegative().optional().nullable(),
      composition: z.unknown().optional(),
      purity: z.coerce.number().min(0).max(100).optional().nullable(),
      moisture: z.coerce.number().min(0).max(100).optional().nullable(),
      properties: z.record(z.unknown()).optional(),
      applications: z.array(z.string()).optional(),
      carbonFootprint: z.coerce.number().nonnegative().optional(),
      virginEquivalentEmissions: z.coerce.number().nonnegative().optional(),
      notes: z.string().trim().max(1000).optional(),
    })
    .optional(),
});

// GET /api/predictions — fetch predictions for user's company
router.get("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const companyId = req.user!.companyId;
    if (!companyId) {
      res.status(400).json({ error: "No company" });
      return;
    }

    const predictions = await prisma.byProductPrediction.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    });

    res.json(
      predictions.map((p) => ({
        id: p.id,
        materialName: p.materialName,
        category: p.category,
        estimatedQuantity: p.estimatedQuantity,
        unit: p.unit,
        quantityConfidence: p.quantityConfidence,
        overallConfidence: p.overallConfidence,
        properties: safeJsonParse<Record<string, unknown>>(p.properties, {}),
        potentialApplications: safeJsonParse<string[]>(p.potentialApplications, []),
        reasoning: p.reasoning,
        status: p.status,
        reviewedAt: p.reviewedAt,
        reviewNotes: p.reviewNotes,
        createdAt: p.createdAt,
      }))
    );
  } catch (error) {
    console.error("Error fetching predictions:", error);
    res.status(500).json({ error: "Failed to fetch predictions" });
  }
});

// PATCH /api/predictions/:id — approve, edit, or reject a prediction
router.patch("/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const role = req.user!.role;
    if (role !== "COMPANY_MANAGER" && role !== "ADMIN") {
      res.status(403).json({ error: "Only managers can verify predictions" });
      return;
    }

    const body = parseBody(updatePredictionSchema, req.body, res);
    if (!body) return;

    const id = req.params.id as string;
    const { action, editedData } = body;

    const prediction = await prisma.byProductPrediction.findUnique({
      where: { id },
    });

    if (!prediction) {
      res.status(404).json({ error: "Prediction not found" });
      return;
    }

    if (!hasCompanyAccess(req.user!, prediction.companyId)) {
      res.status(403).json({ error: "Unauthorized" });
      return;
    }

    if (action === "APPROVE" || action === "EDITED") {
      const parsedProps = safeJsonParse<Record<string, unknown>>(prediction.properties, {});
      const parsedApps = safeJsonParse<string[]>(prediction.potentialApplications, []);

      const material = await prisma.$transaction(async (tx) => {
        const created = await tx.material.create({
          data: {
            companyId: prediction.companyId,
            name: editedData?.name || prediction.materialName,
            category: editedData?.category || prediction.category,
            description: prediction.reasoning,
            quantityAvailable: editedData?.quantity ?? prediction.estimatedQuantity,
            unit: editedData?.unit || prediction.unit,
            pricePerUnit: editedData?.pricePerUnit ?? null,
            form:
              typeof editedData?.properties?.form === "string"
                ? editedData.properties.form
                : typeof parsedProps.form === "string"
                ? parsedProps.form
                : null,
            composition: editedData?.composition
              ? JSON.stringify(editedData.composition)
              : prediction.properties,
            purity: editedData?.purity ?? null,
            moisture: editedData?.moisture ?? null,
            properties: JSON.stringify(editedData?.properties || parsedProps),
            applications: JSON.stringify(editedData?.applications || parsedApps),
            availability: "AVAILABLE",
            verificationStatus: "MANAGER_VERIFIED",
            carbonFootprint: editedData?.carbonFootprint ?? 0.15,
            virginEquivalentEmissions: editedData?.virginEquivalentEmissions ?? 1.5,
          },
        });

        await tx.byProductPrediction.update({
          where: { id },
          data: {
            status: action === "EDITED" ? "EDITED" : "APPROVED",
            reviewedBy: req.user!.id,
            reviewedAt: new Date(),
            reviewNotes: editedData?.notes || null,
            materialId: created.id,
          },
        });

        await tx.auditLog.create({
          data: {
            userId: req.user!.id,
            action: action === "EDITED" ? "PREDICTION_EDITED" : "PREDICTION_APPROVED",
            entityType: "MATERIAL",
            entityId: created.id,
            details: JSON.stringify({
              predictionId: id,
              material: created.name,
              quantity: created.quantityAvailable,
              unit: created.unit,
            }),
          },
        });

        return created;
      });

      await cacheInvalidateCompany(prediction.companyId);
      res.json({ success: true, materialId: material.id, status: action });
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.byProductPrediction.update({
        where: { id },
        data: {
          status: "REJECTED",
          reviewedBy: req.user!.id,
          reviewedAt: new Date(),
          reviewNotes: editedData?.notes || "Rejected by manager",
        },
      });

      await tx.auditLog.create({
        data: {
          userId: req.user!.id,
          action: "PREDICTION_REJECTED",
          entityType: "PREDICTION",
          entityId: id,
          details: JSON.stringify({
            material: prediction.materialName,
            reason: editedData?.notes || "Rejected",
          }),
        },
      });
    });

    res.json({ success: true, status: "REJECTED" });
  } catch (error) {
    console.error("Prediction update error:", error);
    res.status(500).json({ error: "Failed to update prediction" });
  }
});

// POST /api/predictions/approve-all — bulk approve all pending predictions
router.post("/approve-all", requireAuth, async (req: Request, res: Response) => {
  try {
    const role = req.user!.role;
    if (role !== "COMPANY_MANAGER" && role !== "ADMIN") {
      res.status(403).json({ error: "Only managers can verify predictions" });
      return;
    }

    const companyId = req.user!.companyId;
    if (!companyId) {
      res.status(400).json({ error: "No company" });
      return;
    }

    const pendingPredictions = await prisma.byProductPrediction.findMany({
      where: { companyId, status: "PENDING" },
    });

    if (pendingPredictions.length === 0) {
      res.json({ success: true, count: 0 });
      return;
    }

    await prisma.$transaction(
      async (tx) => {
        for (const prediction of pendingPredictions) {
          const material = await tx.material.create({
            data: {
              companyId: prediction.companyId,
              name: prediction.materialName,
              category: prediction.category,
              description: prediction.reasoning,
              quantityAvailable: prediction.estimatedQuantity,
              unit: prediction.unit,
              composition: prediction.properties,
              properties: prediction.properties,
              applications: prediction.potentialApplications,
              availability: "AVAILABLE",
              verificationStatus: "MANAGER_VERIFIED",
              carbonFootprint: 0.15,
              virginEquivalentEmissions: 1.5,
            },
          });

          await tx.byProductPrediction.update({
            where: { id: prediction.id },
            data: {
              status: "APPROVED",
              reviewedBy: req.user!.id,
              reviewedAt: new Date(),
              materialId: material.id,
            },
          });

          await tx.auditLog.create({
            data: {
              userId: req.user!.id,
              action: "PREDICTION_APPROVED",
              entityType: "MATERIAL",
              entityId: material.id,
              details: JSON.stringify({
                predictionId: prediction.id,
                material: material.name,
                quantity: material.quantityAvailable,
                bulkApproved: true,
              }),
            },
          });
        }
      },
      { maxWait: 5000, timeout: 30000 }
    );

    await cacheInvalidateCompany(companyId);
    res.json({ success: true, count: pendingPredictions.length });
  } catch (error) {
    console.error("Bulk approve error:", error);
    res.status(500).json({ error: "Failed to approve all predictions" });
  }
});

export default router;
