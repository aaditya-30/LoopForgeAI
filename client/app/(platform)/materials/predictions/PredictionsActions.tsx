"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, Plus, Loader2, X, Save } from "lucide-react";
import { api } from "@/lib/api";

export function PredictionsActions({ hasPending }: { hasPending: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    category: "BIOMASS",
    quantity: "",
    unit: "tonnes/month",
  });

  async function handleApproveAll() {
    if (!confirm("Are you sure you want to approve all pending predictions?")) return;
    
    setLoading(true);
    try {
      const res = await api.post("/api/predictions/approve-all");
      if (!res.ok) throw new Error("Failed to approve all");
      router.refresh();
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Failed to approve all predictions.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddMaterial(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/api/materials", {
        name: formData.name,
        category: formData.category,
        quantity: parseFloat(formData.quantity) || 0,
        unit: formData.unit,
      });
      
      if (!res.ok) throw new Error("Failed to add material");
      
      setShowAddForm(false);
      setFormData({ name: "", category: "BIOMASS", quantity: "", unit: "tonnes/month" });
      router.refresh();
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Failed to add material.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mb-6 space-y-4">
      <div className="flex gap-3">
        {hasPending && (
          <button
            onClick={handleApproveAll}
            disabled={loading}
            className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCheck className="w-4 h-4" />}
            Approve All Pending
          </button>
        )}
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-primary/10 text-primary font-medium rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-2"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddForm ? "Cancel" : "Add Custom Material"}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddMaterial} className="bg-white rounded-xl border border-border p-5 shadow-sm animate-in slide-in-from-top-2">
          <h3 className="text-lg font-bold mb-4">Add Custom Material</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Material Name</label>
              <input 
                required
                className="w-full bg-white border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={formData.name}
                placeholder="e.g., Boiler Ash"
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Category</label>
              <select 
                className="w-full bg-white border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
              >
                <option value="BIOMASS">Biomass</option>
                <option value="MINERALS">Minerals</option>
                <option value="PLASTICS">Plastics</option>
                <option value="METALS">Metals</option>
                <option value="FOOD">Food/Organic</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Quantity</label>
              <input 
                required
                type="number"
                className="w-full bg-white border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={formData.quantity}
                placeholder="0"
                onChange={e => setFormData({...formData, quantity: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Unit</label>
              <select 
                className="w-full bg-white border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={formData.unit}
                onChange={e => setFormData({...formData, unit: e.target.value})}
              >
                <option value="tonnes/day">tonnes/day</option>
                <option value="tonnes/month">tonnes/month</option>
                <option value="kg/day">kg/day</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Material
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
