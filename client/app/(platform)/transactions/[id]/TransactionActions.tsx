"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Truck, PackageCheck, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

export function TransactionActions({ 
  txId, 
  status, 
  isSeller 
}: { 
  txId: string, 
  status: string,
  isSeller: boolean 
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function updateStatus(newStatus: string) {
    setLoading(true);
    try {
      const res = await api.patch(`/api/transactions/${txId}`, { status: newStatus });
      if (!res.ok) throw new Error("Failed to update status");
      router.refresh();
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Failed to update transaction status.");
    } finally {
      setLoading(false);
    }
  }

  if (!isSeller) return null; // Only seller can advance the transaction for now

  return (
    <div className="flex gap-3">
      {status === "PENDING" && (
        <button
          onClick={() => updateStatus("CONFIRMED")}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
          Confirm Order
        </button>
      )}
      
      {status === "CONFIRMED" && (
        <button
          onClick={() => updateStatus("IN_TRANSIT")}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />}
          Ship Order
        </button>
      )}

      {status === "IN_TRANSIT" && (
        <button
          onClick={() => updateStatus("DELIVERED")}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PackageCheck className="w-4 h-4" />}
          Mark Delivered
        </button>
      )}
    </div>
  );
}
