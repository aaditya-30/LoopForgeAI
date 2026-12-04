"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { ArrowLeft, Building2, Package, CheckCircle, Leaf, Brain } from "lucide-react";
import Link from "next/link";
import { MatchActions } from "./MatchActions";
import { api } from "@/lib/api";

export default function MatchDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const [match, setMatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/api/matches/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => {
        setMatch(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load match:", err);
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

  if (!match) {
    return (
      <div className="animate-fade-in flex items-center justify-center min-h-[40vh]">
        <p className="text-muted-foreground">Match not found.</p>
      </div>
    );
  }

  let reasons: string[] = [];
  try {
    reasons = JSON.parse(match.reasons || "[]");
  } catch(e) {}

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-6">
      <Link href="/matches" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Matches
      </Link>

      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-foreground">Match Details</h1>
            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-sm font-bold rounded-full">
              {match.overallScore}% Match
            </span>
          </div>
          <p className="text-muted-foreground text-lg">{match.material.name}</p>
          <p className="text-sm text-muted-foreground mt-1">Placed on {new Date(match.createdAt).toLocaleDateString()}</p>
        </div>
        <div className="flex gap-3">
          <MatchActions matchId={match.id} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Parties */}
        <div className="bg-white rounded-xl border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" /> Involved Parties
          </h2>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-muted/30">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Seller</div>
              <div className="font-medium text-lg">{match.sellerCompany.name}</div>
              <div className="text-sm text-muted-foreground mt-1">{match.sellerCompany.industry}</div>
            </div>
            <div className="p-4 rounded-lg bg-muted/30">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Buyer</div>
              <div className="font-medium text-lg">{match.buyerCompany.name}</div>
              <div className="text-sm text-muted-foreground mt-1">{match.buyerCompany.industry}</div>
            </div>
          </div>
        </div>

        {/* Logistics & Impact */}
        <div className="bg-white rounded-xl border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" /> Logistics & Impact
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span className="text-muted-foreground">Volume</span>
              <span className="font-medium">{formatNumber(match.material.quantityAvailable)} {match.material.unit}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span className="text-muted-foreground">Estimated Value</span>
              <span className="font-medium">{formatCurrency(match.estimatedPricePerUnit || match.material.pricePerUnit || 0)} per unit</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span className="text-muted-foreground">Transport Distance</span>
              <span className="font-medium">{formatNumber(match.distanceKm || 0)} km</span>
            </div>
            {match.estimatedCO2Impact && (
              <div className="flex justify-between items-center py-2 text-teal-700">
                <span className="flex items-center gap-1.5"><Leaf className="w-4 h-4" /> Carbon Impact</span>
                <span className="font-medium">{formatNumber(Math.abs(match.estimatedCO2Impact))} t CO₂ avoided</span>
              </div>
            )}
          </div>
        </div>

        {/* AI Analysis */}
        <div className="md:col-span-2 bg-white rounded-xl border border-border p-6">
          <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <Brain className="w-5 h-5 text-primary" /> AI Match Analysis
          </h2>
          
          <div className="bg-primary/5 border border-primary/10 rounded-lg p-4 mb-6">
            <p className="text-sm text-foreground leading-relaxed">
              {match.aiExplanation || "AI analysis confirmed high compatibility across major parameters."}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-3 border rounded-lg bg-muted/20">
              <div className="text-xs text-muted-foreground mb-1">Composition</div>
              <div className="text-xl font-bold">{match.compositionScore}%</div>
            </div>
            <div className="p-3 border rounded-lg bg-muted/20">
              <div className="text-xs text-muted-foreground mb-1">Volume Match</div>
              <div className="text-xl font-bold">{match.quantityScore}%</div>
            </div>
            <div className="p-3 border rounded-lg bg-muted/20">
              <div className="text-xs text-muted-foreground mb-1">Logistics</div>
              <div className="text-xl font-bold">{match.distanceScore}%</div>
            </div>
            <div className="p-3 border rounded-lg bg-muted/20">
              <div className="text-xs text-muted-foreground mb-1">Reliability</div>
              <div className="text-xl font-bold">{match.reliabilityScore}%</div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Matching Reasons</h3>
            <ul className="space-y-2">
              {reasons.map((reason: string, i: number) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
