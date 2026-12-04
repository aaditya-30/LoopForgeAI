"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Building2, Package, Tag, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";

interface Material {
  id: string;
  name: string;
  category: string;
  description: string | null;
  quantityAvailable: number;
  unit: string;
  pricePerUnit: number | null;
  availability: string;
  verificationStatus: string;
  company: {
    id: string;
    name: string;
  };
}

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/materials")
      .then((res) => res.json())
      .then((data) => {
        setMaterials(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load materials:", err);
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
          <h1 className="text-2xl font-bold text-foreground mb-2">My Materials</h1>
          <p className="text-muted-foreground">Verified materials and by-products available in the marketplace.</p>
        </div>
        <Link href="/materials/new" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
          Add Material
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {materials.map((material) => (
          <div key={material.id} className="bg-white rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full w-fit uppercase tracking-wider">
                  {material.category}
                </div>
                <h3 className="font-semibold text-lg">{material.name}</h3>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold">{formatCurrency(material.pricePerUnit || 0)}</div>
                <div className="text-xs text-muted-foreground">per {material.unit}</div>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-6 line-clamp-2">
              {material.description || "No description provided."}
            </p>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Supplier:</span>
                <span className="font-medium text-foreground">{material.company.name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Package className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Available:</span>
                <span className="font-medium text-foreground">{formatNumber(material.quantityAvailable)} {material.unit}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Tag className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Status:</span>
                <span className={`font-medium ${material.availability === 'AVAILABLE' ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {material.availability}
                </span>
              </div>
              {material.verificationStatus === 'MANAGER_VERIFIED' && (
                <div className="flex items-center gap-2 text-sm text-blue-600">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="font-medium">Verified Material</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {materials.length === 0 && (
          <div className="col-span-full py-12 text-center border rounded-xl border-dashed">
            <p className="text-muted-foreground">No materials found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
