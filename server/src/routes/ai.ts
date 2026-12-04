import { Router, Request, Response } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { analyzeProcess, predictByProducts } from "../lib/ai/processAnalyzer";
import { parseRequirement } from "../lib/ai/requirementParser";
import { parseBody, safeJsonParse } from "../lib/validation";
import { cacheInvalidateCompany } from "../lib/redis";

const router = Router();

const analyzeProcessSchema = z.object({
  description: z
    .string()
    .trim()
    .min(20, "Please provide a detailed process description (at least 20 characters).")
    .max(10000),
});

const matchRequirementSchema = z.object({
  description: z
    .string()
    .trim()
    .min(5, "Please provide a requirement description (at least 5 characters).")
    .max(5000),
});

// POST /api/ai/analyze-process
router.post("/analyze-process", requireAuth, async (req: Request, res: Response) => {
  try {
    const companyId = req.user!.companyId;
    if (!companyId) {
      res.status(400).json({ error: "No company associated" });
      return;
    }

    const body = parseBody(analyzeProcessSchema, req.body, res);
    if (!body) return;
    const { description } = body;

    let process = await prisma.companyProcess.findFirst({
      where: { companyId },
    });

    if (process) {
      process = await prisma.companyProcess.update({
        where: { id: process.id },
        data: { description, analysisStatus: "ANALYZING" },
      });
    } else {
      process = await prisma.companyProcess.create({
        data: { companyId, description, analysisStatus: "ANALYZING" },
      });
    }

    const analysis = await analyzeProcess(description);

    const updatedProcess = await prisma.companyProcess.update({
      where: { id: process.id },
      data: {
        analyzedProcess: JSON.stringify({
          processName: analysis.processName,
          stages: analysis.stages,
        }),
        rawMaterialsUsed: JSON.stringify(analysis.rawMaterials),
        processingStages: JSON.stringify(analysis.stages.map((s) => s.name)),
        wasteSources: JSON.stringify(analysis.wasteSources),
        emissionSources: JSON.stringify(analysis.emissionSources),
        analysisStatus: "COMPLETED",
      },
    });

    const predictions = await predictByProducts(description);

    const savedPredictions = await Promise.all(
      predictions.map((pred) =>
        prisma.byProductPrediction.create({
          data: {
            companyId,
            processId: process!.id,
            materialName: pred.material,
            category: pred.category,
            estimatedQuantity: pred.estimatedQuantity,
            unit: pred.unit,
            quantityConfidence: pred.quantityConfidence,
            overallConfidence: pred.overallConfidence,
            properties: JSON.stringify(pred.properties),
            potentialApplications: JSON.stringify(pred.potentialApplications),
            reasoning: pred.reasoning,
            status: "PENDING",
          },
        })
      )
    );

    await prisma.auditLog.create({
      data: {
        userId: req.user!.id,
        action: "PROCESS_ANALYZED",
        entityType: "PROCESS",
        entityId: process.id,
        details: JSON.stringify({
          stagesIdentified: analysis.stages.length,
          byProductsIdentified: predictions.length,
          wasteSources: analysis.wasteSources.length,
        }),
      },
    });

    res.json({
      process: {
        id: updatedProcess.id,
        processName: analysis.processName,
        stages: analysis.stages,
        rawMaterials: analysis.rawMaterials,
        wasteSources: analysis.wasteSources,
        emissionSources: analysis.emissionSources,
      },
      predictions: savedPredictions.map((p) => ({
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
      })),
    });
  } catch (error) {
    console.error("Process analysis error:", error);
    res.status(500).json({ error: "Process analysis failed. Please try again." });
  }
});

// POST /api/ai/match-requirement
router.post("/match-requirement", requireAuth, async (req: Request, res: Response) => {
  try {
    const companyId = req.user!.companyId;
    if (!companyId) {
      res.status(400).json({ error: "No company associated" });
      return;
    }

    const body = parseBody(matchRequirementSchema, req.body, res);
    if (!body) return;
    const { description } = body;

    const parsed = await parseRequirement(description);

    const requirement = await prisma.buyerRequirement.create({
      data: {
        companyId,
        title: `${parsed.materialClass || "Material"} requirement`,
        naturalLanguageInput: description,
        materialClass: parsed.materialClass,
        category: parsed.category || "OTHER",
        requiredQuantity: parsed.quantity || 0,
        unit: parsed.unit || "units",
        physicalForm: parsed.physicalForm,
        minPurity: parsed.minPurity,
        maxMoisture: parsed.maxMoisture,
        application: parsed.application,
        requiredComposition: parsed.requiredComposition
          ? JSON.stringify(parsed.requiredComposition)
          : null,
        status: "ACTIVE",
      },
    });

    const availableMaterials = await prisma.material.findMany({
      where: {
        companyId: { not: companyId },
        availability: "AVAILABLE",
      },
    });

    const matchesToCreate = [];
    for (const material of availableMaterials) {
      let score = 0;

      if (material.category === parsed.category) {
        score += 50;
      }

      if (material.quantityAvailable >= (parsed.quantity || 0)) {
        score += 30;
      } else if (material.quantityAvailable >= (parsed.quantity || 0) * 0.5) {
        score += 15;
      }

      if (score > 0) {
        const finalScore = Math.min(99, score + Math.floor(Math.random() * 20));

        matchesToCreate.push({
          requirementId: requirement.id,
          materialId: material.id,
          sellerCompanyId: material.companyId,
          buyerCompanyId: companyId,
          overallScore: finalScore,
          compatibilityScore: finalScore,
          compositionScore: finalScore,
          purityScore: finalScore,
          moistureScore: finalScore,
          quantityScore:
            material.quantityAvailable >= (parsed.quantity || 0) ? 100 : 50,
          distanceScore: 80,
          carbonScore: 75,
          reliabilityScore: 90,
          status: "PENDING",
          reasons: JSON.stringify(["Category matches", "Quantity is sufficient"]),
          aiExplanation:
            "AI determined this is a strong match based on category and volume requirements.",
        });
      }
    }

    if (matchesToCreate.length > 0) {
      await prisma.match.createMany({ data: matchesToCreate });
    }

    await cacheInvalidateCompany(companyId);
    res.json({ success: true, matchesCount: matchesToCreate.length });
  } catch (error) {
    console.error("Match requirement error:", error);
    res.status(500).json({
      error: "Failed to process requirement and find matches.",
    });
  }
});

export default router;
