"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Building2, MapPin, Package, Leaf } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";

interface Match {
  id: string;
  overallScore: number;
  distanceKm: number | null;
  estimatedPricePerUnit: number | null;
  estimatedCO2Impact: number | null;
  status: string;
  sellerCompany: { id: string; name: string };
  buyerCompany: { id: string; name: string };
  material: {
    id: string;
    name: string;
    quantityAvailable: number;
    unit: string;
    pricePerUnit: number | null;
  };
  createdAt: string;
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/matches")
      .then((res) => res.json())
      .then((data) => {
        setMatches(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load matches:", err);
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
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Matches</h1>
        <p className="text-muted-foreground">AI-powered material matches ranked by compatibility.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {matches.map((match) => (
          <div key={match.id} className="bg-white rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-1">
                <div className="text-sm font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full w-fit">
                  {match.overallScore}% Match
                </div>
                <h3 className="font-semibold text-lg">{match.material.name}</h3>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold">{formatCurrency(match.estimatedPricePerUnit || match.material.pricePerUnit || 0)}</div>
                <div className="text-xs text-muted-foreground">per {match.material.unit}</div>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Seller:</span>
                <span className="font-medium text-foreground">{match.sellerCompany.name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Buyer:</span>
                <span className="font-medium text-foreground">{match.buyerCompany.name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Package className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Quantity:</span>
                <span className="font-medium text-foreground">{formatNumber(match.material.quantityAvailable)} {match.material.unit}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Distance:</span>
                <span className="font-medium text-foreground">{formatNumber(match.distanceKm || 0)} km</span>
              </div>
              {match.estimatedCO2Impact && (
                 <div className="flex items-center gap-2 text-sm text-teal-600">
                   <Leaf className="w-4 h-4" />
                   <span className="font-medium">{formatNumber(Math.abs(match.estimatedCO2Impact))} t CO₂ avoided</span>
                 </div>
              )}
            </div>

             <div className="pt-4 border-t border-border flex justify-between items-center gap-3">
              <span className="text-xs text-muted-foreground">Placed on {new Date(match.createdAt).toLocaleDateString()}</span>
              <Link href={`/matches/${match.id}`} className="text-sm font-medium text-primary hover:underline py-2">
                View Details
              </Link>
            </div>
          </div>
        ))}
        {matches.length === 0 && (
          <div className="col-span-full py-12 text-center border rounded-xl border-dashed">
            <p className="text-muted-foreground">No matches found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
