"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";

export default function MarketplaceRequestPage() {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleMatch() {
    if (description.length < 10) {
      setError("Please provide a more detailed requirement.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/api/ai/match-requirement", { description });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to process requirement.");
      }

      // Automatically redirect to the matches page to view results
      router.push("/matches");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Material Request</h1>
        <p className="text-muted-foreground">Describe your material requirement in plain English, and our AI will extract the parameters and find the best matches.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-border p-6 shadow-sm space-y-4">
        <label className="block text-sm font-medium text-foreground">
          What kind of material do you need?
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Example: We need 500 tonnes of cellulose-rich biomass per month for our packaging plant, ideally under 10% moisture."
          rows={6}
          className="w-full px-4 py-3 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary resize-none leading-relaxed"
        />
        <div className="flex justify-end">
          <button
            onClick={handleMatch}
            disabled={loading || description.length < 10}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors text-sm disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing & Matching...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Find Matches
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
