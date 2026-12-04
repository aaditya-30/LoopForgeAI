import { Router, Request, Response } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { hasCompanyAccess, parseBody } from "../lib/validation";
import { cacheInvalidateCompany } from "../lib/redis";

const router = Router();

const updateTransactionSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "IN_TRANSIT",
    "DELIVERED",
    "COMPLETED",
    "CANCELLED",
  ]),
});

// GET /api/transactions — list transactions for user's company
router.get("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const companyId = req.user!.companyId;

    const transactions = await prisma.transaction.findMany({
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
      orderBy: { createdAt: "desc" },
    });

    res.json(
      transactions.map((tx) => ({
        id: tx.id,
        quantity: tx.quantity,
        unit: tx.unit,
        pricePerUnit: tx.pricePerUnit,
        totalPrice: tx.totalPrice,
        currency: tx.currency,
        status: tx.status,
        co2Avoided: tx.co2Avoided,
        wasteDiverted: tx.wasteDiverted,
        virginMaterialDisplaced: tx.virginMaterialDisplaced,
        sellerCompany: {
          id: tx.sellerCompany.id,
          name: tx.sellerCompany.name,
        },
        buyerCompany: {
          id: tx.buyerCompany.id,
          name: tx.buyerCompany.name,
        },
        material: {
          id: tx.material.id,
          name: tx.material.name,
          category: tx.material.category,
        },
        createdAt: tx.createdAt,
      }))
    );
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

// GET /api/transactions/:id — get transaction details
router.get("/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    const tx = await prisma.transaction.findUnique({
      where: { id },
      include: {
        sellerCompany: true,
        buyerCompany: true,
        material: true,
        impactRecord: true,
      },
    });

    if (!tx) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }

    if (!hasCompanyAccess(req.user!, tx.sellerCompanyId, tx.buyerCompanyId)) {
      res.status(403).json({ error: "Unauthorized" });
      return;
    }

    res.json({
      id: tx.id,
      matchId: tx.matchId,
      quantity: tx.quantity,
      unit: tx.unit,
      pricePerUnit: tx.pricePerUnit,
      totalPrice: tx.totalPrice,
      currency: tx.currency,
      status: tx.status,
      co2Avoided: tx.co2Avoided,
      wasteDiverted: tx.wasteDiverted,
      virginMaterialDisplaced: tx.virginMaterialDisplaced,
      transportMode: tx.transportMode,
      transportDistance: tx.transportDistance,
      transportEmissions: tx.transportEmissions,
      sellerCompanyId: tx.sellerCompanyId,
      sellerCompany: {
        id: tx.sellerCompany.id,
        name: tx.sellerCompany.name,
      },
      buyerCompanyId: tx.buyerCompanyId,
      buyerCompany: {
        id: tx.buyerCompany.id,
        name: tx.buyerCompany.name,
      },
      material: {
        id: tx.material.id,
        name: tx.material.name,
        category: tx.material.category,
      },
      impactRecord: tx.impactRecord,
      createdAt: tx.createdAt,
      updatedAt: tx.updatedAt,
    });
  } catch (error) {
    console.error("Error fetching transaction:", error);
    res.status(500).json({ error: "Failed to fetch transaction" });
  }
});

// PATCH /api/transactions/:id — update transaction status
router.patch("/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const body = parseBody(updateTransactionSchema, req.body, res);
    if (!body) return;

    const transaction = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }

    if (!hasCompanyAccess(req.user!, transaction.sellerCompanyId, transaction.buyerCompanyId)) {
      res.status(403).json({ error: "Unauthorized" });
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.transaction.update({
        where: { id },
        data: { status: body.status },
      });

      await tx.auditLog.create({
        data: {
          userId: req.user!.id,
          action: "TRANSACTION_STATUS_UPDATED",
          entityType: "TRANSACTION",
          entityId: id,
          details: JSON.stringify({ status: body.status }),
        },
      });

      return result;
    });

    await Promise.all([
      cacheInvalidateCompany(transaction.sellerCompanyId),
      cacheInvalidateCompany(transaction.buyerCompanyId),
    ]);

    res.json({ success: true, transaction: updated });
  } catch (error) {
    console.error("Transaction update error:", error);
    res.status(500).json({ error: "Failed to update transaction" });
  }
});

export default router;
