import { Router, Request, Response } from "express";
import { requireAuth } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { hasCompanyAccess } from "../lib/validation";
import { cacheGetJson, cacheInvalidateCompany, cacheSetJson } from "../lib/redis";

const router = Router();

// GET /api/matches — list matches for user's company
router.get("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const companyId = req.user!.companyId;
    const cacheKey = `cache:matches:${companyId || "all"}`;

    const cached = await cacheGetJson<unknown[]>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const matches = await prisma.match.findMany({
      where: companyId
        ? {
            OR: [
              { sellerCompanyId: companyId },
              { buyerCompanyId: companyId },
            ],
          }
        : undefined,
      include: {
        sellerCompany: true,
        buyerCompany: true,
        material: true,
      },
      orderBy: { overallScore: "desc" },
    });

    const payload = matches.map((m) => ({
      id: m.id,
      overallScore: m.overallScore,
      compatibilityScore: m.compatibilityScore,
      compositionScore: m.compositionScore,
      purityScore: m.purityScore,
      moistureScore: m.moistureScore,
      quantityScore: m.quantityScore,
      distanceScore: m.distanceScore,
      carbonScore: m.carbonScore,
      reliabilityScore: m.reliabilityScore,
      distanceKm: m.distanceKm,
      estimatedPricePerUnit: m.estimatedPricePerUnit,
      estimatedCO2Impact: m.estimatedCO2Impact,
      reasons: m.reasons,
      aiExplanation: m.aiExplanation,
      status: m.status,
      sellerCompany: {
        id: m.sellerCompany.id,
        name: m.sellerCompany.name,
        industry: m.sellerCompany.industry,
      },
      buyerCompany: {
        id: m.buyerCompany.id,
        name: m.buyerCompany.name,
        industry: m.buyerCompany.industry,
      },
      material: {
        id: m.material.id,
        name: m.material.name,
        category: m.material.category,
        quantityAvailable: m.material.quantityAvailable,
        unit: m.material.unit,
        pricePerUnit: m.material.pricePerUnit,
      },
      createdAt: m.createdAt,
    }));

    await cacheSetJson(cacheKey, payload, 30);
    res.json(payload);
  } catch (error) {
    console.error("Error fetching matches:", error);
    res.status(500).json({ error: "Failed to fetch matches" });
  }
});

// GET /api/matches/:id — get match details
router.get("/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        sellerCompany: true,
        buyerCompany: true,
        material: true,
        requirement: true,
      },
    });

    if (!match) {
      res.status(404).json({ error: "Match not found" });
      return;
    }

    if (!hasCompanyAccess(req.user!, match.sellerCompanyId, match.buyerCompanyId)) {
      res.status(403).json({ error: "Unauthorized" });
      return;
    }

    res.json({
      id: match.id,
      overallScore: match.overallScore,
      compatibilityScore: match.compatibilityScore,
      compositionScore: match.compositionScore,
      purityScore: match.purityScore,
      moistureScore: match.moistureScore,
      quantityScore: match.quantityScore,
      distanceScore: match.distanceScore,
      carbonScore: match.carbonScore,
      reliabilityScore: match.reliabilityScore,
      distanceKm: match.distanceKm,
      estimatedPricePerUnit: match.estimatedPricePerUnit,
      estimatedCO2Impact: match.estimatedCO2Impact,
      reasons: match.reasons,
      limitations: match.limitations,
      aiExplanation: match.aiExplanation,
      status: match.status,
      sellerCompany: {
        id: match.sellerCompany.id,
        name: match.sellerCompany.name,
        industry: match.sellerCompany.industry,
      },
      buyerCompany: {
        id: match.buyerCompany.id,
        name: match.buyerCompany.name,
        industry: match.buyerCompany.industry,
      },
      material: {
        id: match.material.id,
        name: match.material.name,
        category: match.material.category,
        quantityAvailable: match.material.quantityAvailable,
        unit: match.material.unit,
        pricePerUnit: match.material.pricePerUnit,
      },
      requirement: match.requirement
        ? {
            id: match.requirement.id,
            title: match.requirement.title,
            naturalLanguageInput: match.requirement.naturalLanguageInput,
          }
        : null,
      createdAt: match.createdAt,
    });
  } catch (error) {
    console.error("Error fetching match:", error);
    res.status(500).json({ error: "Failed to fetch match" });
  }
});

// POST /api/matches/:id/accept — accept a match
router.post("/:id/accept", requireAuth, async (req: Request, res: Response) => {
  try {
    const matchId = req.params.id as string;
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: { material: true },
    });

    if (!match) {
      res.status(404).json({ error: "Match not found" });
      return;
    }

    if (!hasCompanyAccess(req.user!, match.sellerCompanyId, match.buyerCompanyId)) {
      res.status(403).json({ error: "Unauthorized" });
      return;
    }

    if (match.status === "REJECTED") {
      res.status(409).json({ error: "Match has already been rejected" });
      return;
    }

    const existingTx = await prisma.transaction.findUnique({
      where: { matchId },
    });

    if (existingTx) {
      res.json({ success: true, transactionId: existingTx.id });
      return;
    }

    const pricePerUnit = match.estimatedPricePerUnit || match.material.pricePerUnit || 0;

    const transaction = await prisma.$transaction(async (tx) => {
      const createdTx = await tx.transaction.create({
        data: {
          matchId: match.id,
          materialId: match.materialId,
          sellerCompanyId: match.sellerCompanyId,
          buyerCompanyId: match.buyerCompanyId,
          quantity: match.material.quantityAvailable,
          unit: match.material.unit,
          pricePerUnit,
          totalPrice: match.material.quantityAvailable * pricePerUnit,
          status: "PENDING",
        },
      });

      await tx.match.update({
        where: { id: match.id },
        data: { status: "APPROVED" },
      });

      return createdTx;
    });

    await Promise.all([
      cacheInvalidateCompany(match.sellerCompanyId),
      cacheInvalidateCompany(match.buyerCompanyId),
    ]);

    res.json({ success: true, transactionId: transaction.id });
  } catch (error) {
    console.error("Failed to accept match:", error);
    res.status(500).json({ error: "Failed to accept match" });
  }
});

// POST /api/matches/:id/reject — reject a match
router.post("/:id/reject", requireAuth, async (req: Request, res: Response) => {
  try {
    const matchId = req.params.id as string;

    const match = await prisma.match.findUnique({
      where: { id: matchId },
    });

    if (!match) {
      res.status(404).json({ error: "Match not found" });
      return;
    }

    if (!hasCompanyAccess(req.user!, match.sellerCompanyId, match.buyerCompanyId)) {
      res.status(403).json({ error: "Unauthorized" });
      return;
    }

    if (match.status === "APPROVED") {
      res.status(409).json({ error: "Cannot reject an already approved match" });
      return;
    }

    await prisma.match.update({
      where: { id: matchId },
      data: { status: "REJECTED" },
    });

    await Promise.all([
      cacheInvalidateCompany(match.sellerCompanyId),
      cacheInvalidateCompany(match.buyerCompanyId),
    ]);

    res.json({ success: true });
  } catch (error) {
    console.error("Failed to reject match:", error);
    res.status(500).json({ error: "Failed to reject match" });
  }
});

export default router;
