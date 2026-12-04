"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";

export function MatchActions({ matchId }: { matchId: string }) {
  const router = useRouter();
  const [loadingAction, setLoadingAction] = useState<"accept" | "reject" | null>(null);

  async function handleAction(action: "accept" | "reject") {
    setLoadingAction(action);
    try {
      const res = await api.post(`/api/matches/${matchId}/${action}`);

      if (!res.ok) {
        throw new Error("Failed to process action");
      }

      if (action === "accept") {
        router.push("/transactions");
      } else {
        router.push("/matches");
      }
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoadingAction(null);
    }
  }

  return (
    <div className="flex gap-3">
      <button
        onClick={() => handleAction("reject")}
        disabled={loadingAction !== null}
        className="px-4 py-2 bg-muted text-foreground font-medium rounded-lg hover:bg-muted/80 transition-colors disabled:opacity-50 flex items-center justify-center min-w-[120px]"
      >
        {loadingAction === "reject" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reject Match"}
      </button>
      <button
        onClick={() => handleAction("accept")}
        disabled={loadingAction !== null}
        className="px-4 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center min-w-[220px]"
      >
        {loadingAction === "accept" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Accept & Initiate Transaction"}
      </button>
    </div>
  );
}
