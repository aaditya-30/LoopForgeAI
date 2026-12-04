"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Check, X, Edit2, Save } from "lucide-react";
import { api } from "@/lib/api";

export function PredictionCard({ prediction }: { prediction: any }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState<"APPROVE" | "REJECT" | null>(null);

  const [formData, setFormData] = useState({
    name: prediction.materialName,
    category: prediction.category,
    quantity: prediction.estimatedQuantity,
    unit: prediction.unit,
  });

  async function handleAction(action: "APPROVE" | "REJECT") {
    setLoading(action);
    try {
      const res = await api.patch(`/api/predictions/${prediction.id}`, {
        action: action,
        editedData: isEditing || action === "APPROVE" ? {
          name: formData.name,
          category: formData.category,
          quantity: parseFloat(formData.quantity as string) || 0,
          unit: formData.unit,
        } : undefined
      });

      if (!res.ok) throw new Error("Failed to process prediction");
      
      router.refresh();
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="bg-white rounded-xl border border-border p-5 mb-4 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div className="w-full mr-4">
          {isEditing ? (
            <input 
              className="text-lg font-bold border rounded px-3 py-1.5 mb-1 w-full bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          ) : (
            <h3 className="text-lg font-bold flex items-center gap-2">
              {formData.name}
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                AI Prediction
              </span>
            </h3>
          )}

          <div className="mt-2 text-sm text-muted-foreground leading-relaxed">
            {prediction.reasoning}
          </div>
        </div>
        
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className={`p-2 rounded-lg transition-colors flex-shrink-0 ${isEditing ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
          title={isEditing ? "Stop editing" : "Edit fields"}
        >
          {isEditing ? <Save className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-3 bg-muted/30 rounded-lg">
          <div className="text-xs text-muted-foreground mb-1">Category</div>
          {isEditing ? (
            <input 
              className="w-full bg-white border rounded px-2 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
            />
          ) : (
            <div className="font-medium">{formData.category}</div>
          )}
        </div>
        <div className="p-3 bg-muted/30 rounded-lg">
          <div className="text-xs text-muted-foreground mb-1">Est. Quantity</div>
          {isEditing ? (
            <input 
              type="number"
              className="w-full bg-white border rounded px-2 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={formData.quantity}
              onChange={e => setFormData({...formData, quantity: e.target.value})}
            />
          ) : (
            <div className="font-medium">{formData.quantity}</div>
          )}
        </div>
        <div className="p-3 bg-muted/30 rounded-lg">
          <div className="text-xs text-muted-foreground mb-1">Unit</div>
          {isEditing ? (
            <input 
              className="w-full bg-white border rounded px-2 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
              value={formData.unit}
              onChange={e => setFormData({...formData, unit: e.target.value})}
            />
          ) : (
            <div className="font-medium">{formData.unit}</div>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-border">
        <button
          onClick={() => handleAction("REJECT")}
          disabled={loading !== null}
          className="px-4 py-2 bg-destructive/10 text-destructive font-medium rounded-lg hover:bg-destructive/20 transition-colors flex items-center gap-2"
        >
          {loading === "REJECT" ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
          Reject
        </button>
        <button
          onClick={() => handleAction("APPROVE")}
          disabled={loading !== null}
          className="px-4 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          {loading === "APPROVE" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          Approve & Publish
        </button>
      </div>
    </div>
  );
}
