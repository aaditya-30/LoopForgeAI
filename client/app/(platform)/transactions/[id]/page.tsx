"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { formatCurrency, formatNumber, formatRelativeTime } from "@/lib/utils";
import { ArrowLeft, Building2, Leaf } from "lucide-react";
import Link from "next/link";
import { TransactionActions } from "./TransactionActions";
import { api } from "@/lib/api";

export default function TransactionDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: session } = useSession();
  const companyId = (session?.user as any)?.companyId;
  const [tx, setTx] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/api/transactions/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => {
        setTx(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load transaction:", err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="animate-fade-in flex items-center justify-center min-h-[40vh]">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!tx) {
    return (
      <div className="animate-fade-in flex items-center justify-center min-h-[40vh]">
        <p className="text-muted-foreground">Transaction not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-6">
      <Link href="/transactions" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Transactions
      </Link>

      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-foreground">Transaction Details</h1>
            <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-bold rounded-full uppercase tracking-wider">
              {tx.status.replace("_", " ")}
            </span>
          </div>
          <p className="text-muted-foreground text-lg">{tx.material.name}</p>
        </div>
        <TransactionActions 
          txId={tx.id} 
          status={tx.status} 
          isSeller={tx.sellerCompanyId === companyId} 
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Summary */}
        <div className="bg-white rounded-xl border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold">Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-medium font-mono text-sm">{tx.id}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span className="text-muted-foreground">Created</span>
              <span className="font-medium">{formatRelativeTime(tx.createdAt)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span className="text-muted-foreground">Volume Transacted</span>
              <span className="font-medium">{formatNumber(tx.quantity)} {tx.unit}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span className="text-muted-foreground">Total Value</span>
              <span className="font-bold text-lg">{formatCurrency(tx.totalPrice)}</span>
            </div>
          </div>
        </div>

        {/* Parties */}
        <div className="bg-white rounded-xl border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" /> Parties
          </h2>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-muted/30">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Seller</div>
              <div className="font-medium text-lg">{tx.sellerCompany.name}</div>
            </div>
            <div className="p-4 rounded-lg bg-muted/30">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Buyer</div>
              <div className="font-medium text-lg">{tx.buyerCompany.name}</div>
            </div>
          </div>
        </div>
        
        {/* Environmental Impact */}
        {tx.co2Avoided && (
          <div className="md:col-span-2 bg-white rounded-xl border border-border p-6">
             <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Leaf className="w-5 h-5 text-teal-600" /> Environmental Impact
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 bg-teal-50 rounded-lg">
                <div className="text-sm text-teal-800 mb-1">CO₂ Avoided</div>
                <div className="text-2xl font-bold text-teal-700">{formatNumber(tx.co2Avoided)} t</div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-lg">
                <div className="text-sm text-emerald-800 mb-1">Waste Diverted</div>
                <div className="text-2xl font-bold text-emerald-700">{formatNumber(tx.wasteDiverted || 0)} t</div>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-sm text-blue-800 mb-1">Virgin Material Saved</div>
                <div className="text-2xl font-bold text-blue-700">{formatNumber(tx.virginMaterialDisplaced || 0)} t</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
