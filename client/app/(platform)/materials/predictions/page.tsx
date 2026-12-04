"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PredictionCard } from "./PredictionCard";
import { PredictionsActions } from "./PredictionsActions";
import { api } from "@/lib/api";

export default function PredictionsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      api
        .get("/api/predictions")
        .then((res) => res.json())
        .then((data) => {
          // Filter to show only pending predictions
          const pending = data.filter((p: any) => p.status === "PENDING");
          setPredictions(pending);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to load predictions:", err);
          setLoading(false);
        });
    }
  }, [status, router]);

  if (status === "loading" || loading) {
    return (
      <div className="animate-fade-in flex items-center justify-center min-h-[40vh]">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">AI Predictions</h1>
        <p className="text-muted-foreground">Review, edit, and verify AI-predicted by-products from your manufacturing process.</p>
      </div>

      <PredictionsActions hasPending={predictions.length > 0} />

      {predictions.length === 0 ? (
        <div className="mt-8 text-center py-16 bg-white rounded-xl border border-border">
          <p className="text-muted-foreground">No pending predictions to review.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {predictions.map(pred => (
            <PredictionCard key={pred.id} prediction={pred} />
          ))}
        </div>
      )}
    </div>
  );
}
