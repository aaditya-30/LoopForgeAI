"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  Building2,
  Package,
  Factory,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Plus,
  X,
} from "lucide-react";

interface RawMaterial {
  name: string;
  quantity: string;
  unit: string;
  source: string;
}

interface ProcessStage {
  name: string;
  description: string;
}

interface ByProduct {
  material: string;
  stage: string;
  estimatedQuantity: number;
  unit: string;
  confidence: number;
}

interface AnalysisResult {
  process: {
    processName: string;
    stages: ProcessStage[];
    rawMaterials: string[];
    wasteSources: string[];
    emissionSources: string[];
  };
  predictions: any[];
}

const STEPS = [
  { id: 1, title: "Company Profile", icon: Building2 },
  { id: 2, title: "Raw Materials", icon: Package },
  { id: 3, title: "Production Process", icon: Factory },
  { id: 4, title: "AI Analysis", icon: Sparkles },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  // Step 1 — Company profile fields
  const [companyProfile, setCompanyProfile] = useState({
    mainProducts: "",
    productionScale: "",
    employeeCount: "",
  });

  // Step 2 — Raw materials
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([
    { name: "", quantity: "", unit: "tonnes/day", source: "" },
  ]);

  // Step 3 — Process description
  const [processDescription, setProcessDescription] = useState("");

  function addRawMaterial() {
    setRawMaterials([...rawMaterials, { name: "", quantity: "", unit: "tonnes/day", source: "" }]);
  }

  function removeRawMaterial(index: number) {
    setRawMaterials(rawMaterials.filter((_, i) => i !== index));
  }

  function updateRawMaterial(index: number, field: keyof RawMaterial, value: string) {
    const updated = [...rawMaterials];
    updated[index] = { ...updated[index], [field]: value };
    setRawMaterials(updated);
  }

  async function runAnalysis() {
    if (!processDescription || processDescription.length < 20) {
      setError("Please provide a detailed process description.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/api/ai/analyze-process", { description: processDescription });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Analysis failed.");
        setLoading(false);
        return;
      }

      const data = await res.json();
      setAnalysisResult(data);
      setStep(4);
    } catch {
      setError("Analysis failed. Please try again.");
    }
    setLoading(false);
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Company Onboarding</h1>
        <p className="text-muted-foreground mt-1">
          Set up your manufacturing profile so AI can analyze your process.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center">
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                step === s.id
                  ? "bg-primary text-primary-foreground"
                  : step > s.id
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {step > s.id ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <s.icon className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">{s.title}</span>
              <span className="sm:hidden">{s.id}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="w-8 h-px bg-border mx-1" />
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm mb-6">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Step 1 — Company Profile */}
      {step === 1 && (
        <div className="bg-white rounded-xl border border-border p-6 space-y-5">
          <h2 className="text-lg font-semibold text-foreground">Company Profile</h2>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Main Products
            </label>
            <input
              type="text"
              value={companyProfile.mainProducts}
              onChange={(e) => setCompanyProfile({ ...companyProfile, mainProducts: e.target.value })}
              placeholder="e.g., Refined sugar, Brown sugar"
              className="w-full px-3 py-2.5 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Production Scale
              </label>
              <input
                type="text"
                value={companyProfile.productionScale}
                onChange={(e) => setCompanyProfile({ ...companyProfile, productionScale: e.target.value })}
                placeholder="e.g., 500 tonnes/day"
                className="w-full px-3 py-2.5 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Number of Employees
              </label>
              <input
                type="number"
                value={companyProfile.employeeCount}
                onChange={(e) => setCompanyProfile({ ...companyProfile, employeeCount: e.target.value })}
                placeholder="e.g., 850"
                className="w-full px-3 py-2.5 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors text-sm"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2 — Raw Materials */}
      {step === 2 && (
        <div className="bg-white rounded-xl border border-border p-6 space-y-5">
          <h2 className="text-lg font-semibold text-foreground">Raw Materials</h2>
          <p className="text-sm text-muted-foreground">
            List the primary raw materials used in your manufacturing process.
          </p>

          <div className="space-y-3">
            {rawMaterials.map((mat, index) => (
              <div key={index} className="grid grid-cols-12 gap-3 items-end">
                <div className="col-span-3">
                  {index === 0 && <label className="block text-xs font-medium text-muted-foreground mb-1">Material</label>}
                  <input
                    type="text"
                    value={mat.name}
                    onChange={(e) => updateRawMaterial(index, "name", e.target.value)}
                    placeholder="Sugarcane"
                    className="w-full px-3 py-2 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-ring/30"
                  />
                </div>
                <div className="col-span-2">
                  {index === 0 && <label className="block text-xs font-medium text-muted-foreground mb-1">Quantity</label>}
                  <input
                    type="text"
                    value={mat.quantity}
                    onChange={(e) => updateRawMaterial(index, "quantity", e.target.value)}
                    placeholder="500"
                    className="w-full px-3 py-2 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-ring/30"
                  />
                </div>
                <div className="col-span-3">
                  {index === 0 && <label className="block text-xs font-medium text-muted-foreground mb-1">Unit</label>}
                  <select
                    value={mat.unit}
                    onChange={(e) => updateRawMaterial(index, "unit", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-ring/30"
                  >
                    <option>tonnes/day</option>
                    <option>tonnes/month</option>
                    <option>kg/day</option>
                    <option>m³/day</option>
                    <option>litres/day</option>
                  </select>
                </div>
                <div className="col-span-3">
                  {index === 0 && <label className="block text-xs font-medium text-muted-foreground mb-1">Source</label>}
                  <input
                    type="text"
                    value={mat.source}
                    onChange={(e) => updateRawMaterial(index, "source", e.target.value)}
                    placeholder="Local farms"
                    className="w-full px-3 py-2 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-ring/30"
                  />
                </div>
                <div className="col-span-1">
                  {rawMaterials.length > 1 && (
                    <button
                      onClick={() => removeRawMaterial(index)}
                      className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={addRawMaterial}
            className="inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline"
          >
            <Plus className="w-4 h-4" /> Add Another Material
          </button>

          <div className="flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-muted text-foreground font-medium rounded-lg hover:bg-muted/80 transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors text-sm"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3 — Process Description */}
      {step === 3 && (
        <div className="bg-white rounded-xl border border-border p-6 space-y-5">
          <h2 className="text-lg font-semibold text-foreground">
            Production Process
          </h2>
          <p className="text-sm text-muted-foreground">
            Describe how your company manufactures its products. Include details
            about raw materials, processing stages, and outputs. The more detail
            you provide, the better the AI analysis.
          </p>

          <textarea
            value={processDescription}
            onChange={(e) => setProcessDescription(e.target.value)}
            placeholder="We process approximately 500 tonnes of sugarcane per day. The cane is crushed to extract juice. The juice is clarified, evaporated and crystallized to produce refined sugar..."
            rows={8}
            className="w-full px-4 py-3 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary resize-none leading-relaxed"
          />
          <div className="text-xs text-muted-foreground">
            {processDescription.length} characters · Minimum 20 required
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-muted text-foreground font-medium rounded-lg hover:bg-muted/80 transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={runAnalysis}
              disabled={loading || processDescription.length < 20}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors text-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing Process...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Run AI Analysis
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Step 4 — AI Analysis Results */}
      {step === 4 && analysisResult && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">
                AI Process Analysis
              </h2>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                AI Estimate
              </span>
            </div>

            <h3 className="font-medium text-foreground mb-3">
              {analysisResult.process.processName}
            </h3>

            {/* Process pipeline */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {analysisResult.process.stages.map((stage, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/10 text-sm font-medium text-foreground">
                    {stage.name}
                  </div>
                  {i < analysisResult.process.stages.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
              ))}
            </div>

            {/* Details grid */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">
                  Raw Materials Identified
                </h4>
                <ul className="space-y-1">
                  {analysisResult.process.rawMaterials.map((rm, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {rm}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">
                  Waste Sources Identified
                </h4>
                <ul className="space-y-1">
                  {analysisResult.process.wasteSources.map((ws, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      {ws}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">
                  Emission Sources Identified
                </h4>
                <ul className="space-y-1">
                  {analysisResult.process.emissionSources.map((es, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                      {es}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Predicted By-Products */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Predicted By-Products
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              {analysisResult.predictions.length} potential by-products identified. Review these in the verification panel.
            </p>

            <div className="space-y-3">
              {analysisResult.predictions.map((pred: any) => (
                <div key={pred.id} className="p-4 rounded-lg border border-border bg-muted/20">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">
                          {pred.materialName}
                        </span>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                          {pred.overallConfidence} confidence
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        Est. {pred.estimatedQuantity} {pred.unit} ·{" "}
                        {Math.round(pred.quantityConfidence * 100)}% quantity confidence
                      </div>
                    </div>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                      {pred.category}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                    {pred.reasoning.substring(0, 200)}
                    {pred.reasoning.length > 200 ? "..." : ""}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-muted text-foreground font-medium rounded-lg text-sm"
              >
                <ArrowLeft className="w-4 h-4" /> Re-analyze
              </button>
              <button
                onClick={() => router.push("/materials/predictions")}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors text-sm"
              >
                Verify Predictions <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
