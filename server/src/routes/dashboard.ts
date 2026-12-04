import { Router, Request, Response } from "express";
import { requireAuth } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { cacheGetJson, cacheSetJson } from "../lib/redis";

const router = Router();

// GET /api/dashboard — aggregate dashboard data in a single call
router.get("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const companyId = req.user!.companyId;
    const userId = req.user!.id;
    const cacheKey = `cache:dashboard:${companyId || "none"}:${userId}`;

    const cached = await cacheGetJson<Record<string, unknown>>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    // Fetch company data
    const company = companyId
      ? await prisma.company.findUnique({
          where: { id: companyId },
          include: {
            materials: { where: { verificationStatus: "MANAGER_VERIFIED" } },
            predictions: { where: { status: "PENDING" } },
            sellerTransactions: { orderBy: { createdAt: "desc" }, take: 5 },
            buyerTransactions: { orderBy: { createdAt: "desc" }, take: 5 },
            carbonRecommendations: { where: { status: "SUGGESTED" }, take: 3 },
          },
        })
      : null;

    // Fetch impact metrics
    const impactRecords = companyId
      ? await prisma.impactRecord.findMany({ where: { companyId } })
      : [];

    // Aggregate impact
    const totalWasteDiverted = impactRecords.reduce(
      (sum, r) => sum + r.wasteDiverted,
      0
    );
    const totalCO2Avoided = impactRecords.reduce(
      (sum, r) => sum + r.co2Avoided,
      0
    );
    const totalCircularValue = impactRecords.reduce(
      (sum, r) => sum + r.circularValue,
      0
    );
    const totalVirginDisplaced = impactRecords.reduce(
      (sum, r) => sum + r.virginMaterialDisplaced,
      0
    );

    // Count pending approvals
    const pendingApprovals = companyId
      ? await prisma.match.count({
          where: { buyerCompanyId: companyId, status: "PENDING" },
        })
      : 0;

    // Recent notifications
    const notifications = await prisma.notification.findMany({
      where: { userId, read: false },
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    // Merge seller and buyer transactions
    const recentTransactions = [
      ...(company?.sellerTransactions || []),
      ...(company?.buyerTransactions || []),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5);

    const payload = {
      company: company
        ? {
            id: company.id,
            name: company.name,
            industry: company.industry,
            circularityScore: company.circularityScore,
            materialsCount: company.materials.length,
            pendingPredictions: company.predictions.length,
            carbonRecommendations: company.carbonRecommendations.map((cr) => ({
              id: cr.id,
              title: cr.title,
              estimatedReduction: cr.estimatedReduction,
              category: cr.category,
            })),
          }
        : null,
      metrics: {
        wasteDiverted: totalWasteDiverted,
        co2Avoided: totalCO2Avoided,
        circularValue: totalCircularValue,
        virginDisplaced: totalVirginDisplaced,
        pendingApprovals,
        transactionsCount: recentTransactions.length,
      },
      notifications: notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        createdAt: n.createdAt.toISOString(),
      })),
      recentTransactions: recentTransactions.map((t) => ({
        id: t.id,
        quantity: t.quantity,
        unit: t.unit,
        status: t.status,
        totalPrice: t.totalPrice,
        createdAt: t.createdAt.toISOString(),
      })),
    };

    await cacheSetJson(cacheKey, payload, 30);
    res.json(payload);
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ error: "Failed to load dashboard" });
  }
});

export default router;
