"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatNumber, formatRelativeTime } from "@/lib/utils";
import { Building2, ArrowRightCircle } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  CONFIRMED: "bg-blue-50 text-blue-700 border-blue-200",
  IN_TRANSIT: "bg-indigo-50 text-indigo-700 border-indigo-200",
  DELIVERED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  COMPLETED: "bg-green-50 text-green-700 border-green-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

interface Transaction {
  id: string;
  quantity: number;
  unit: string;
  totalPrice: number;
  status: string;
  sellerCompany: { id: string; name: string };
  buyerCompany: { id: string; name: string };
  material: { id: string; name: string; category: string };
  createdAt: string;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/transactions")
      .then((res) => res.json())
      .then((data) => {
        setTransactions(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load transactions:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="animate-fade-in flex items-center justify-center min-h-[40vh]">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Transactions</h1>
          <p className="text-muted-foreground">Manage your circular material transactions and tracking.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="p-4 font-semibold text-sm text-muted-foreground">Material</th>
                <th className="p-4 font-semibold text-sm text-muted-foreground">Parties</th>
                <th className="p-4 font-semibold text-sm text-muted-foreground">Volume & Value</th>
                <th className="p-4 font-semibold text-sm text-muted-foreground">Status</th>
                <th className="p-4 font-semibold text-sm text-muted-foreground">Date</th>
                <th className="p-4 font-semibold text-sm text-muted-foreground text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 align-top">
                    <div className="font-medium text-foreground">{tx.material.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">{tx.material.category}</div>
                  </td>
                  <td className="p-4 align-top">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-sm">
                        <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-muted-foreground">From:</span>
                        <span className="font-medium">{tx.sellerCompany.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-muted-foreground">To:</span>
                        <span className="font-medium">{tx.buyerCompany.name}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 align-top">
                    <div className="font-medium text-foreground">{formatNumber(tx.quantity)} {tx.unit}</div>
                    <div className="text-sm text-muted-foreground mt-1">{formatCurrency(tx.totalPrice)}</div>
                  </td>
                  <td className="p-4 align-top">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[tx.status] || "bg-gray-50 text-gray-700 border-gray-200"}`}>
                      {tx.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-4 align-top text-sm text-muted-foreground">
                    {formatRelativeTime(tx.createdAt)}
                  </td>
                  <td className="p-4 align-top text-right">
                    <Link href={`/transactions/${tx.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                      View <ArrowRightCircle className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground border-dashed border-t">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
