// Mock AI Responses — Deterministic demo responses for all AI functions
// These provide realistic, internally consistent responses for the seeded companies

export interface ProcessAnalysis {
  processName: string;
  rawMaterials: string[];
  stages: { name: string; description: string }[];
  byProducts: {
    material: string;
    stage: string;
    estimatedQuantity: number;
    unit: string;
    confidence: number;
  }[];
  wasteSources: string[];
  emissionSources: string[];
}

export interface ByProductPrediction {
  material: string;
  category: string;
  estimatedQuantity: number;
  unit: string;
  quantityConfidence: number;
  overallConfidence: "HIGH" | "MEDIUM" | "LOW";
  properties: Record<string, any>;
  potentialApplications: string[];
  reasoning: string;
}

export interface ParsedRequirement {
  materialClass: string;
  category: string;
  quantity: number;
  unit: string;
  physicalForm: string | null;
  minPurity: number | null;
  maxMoisture: number | null;
  requiredComposition: Record<string, any> | null;
  particleSize: string | null;
  application: string;
}

export interface CarbonRecommendation {
  title: string;
  description: string;
  currentState: string;
  recommendedChange: string;
  estimatedReduction: number;
  estimatedCostSaving: number;
  implementationCost: "LOW" | "MEDIUM" | "HIGH";
  complexity: "LOW" | "MEDIUM" | "HIGH";
  confidence: "HIGH" | "MEDIUM" | "LOW";
  reasoning: string;
  category: "ENERGY" | "MATERIAL" | "TRANSPORT" | "PROCESS" | "WASTE";
}

// ─── Process Analysis Mocks ────────────────────────────────────────────────────

const SUGAR_PROCESS: ProcessAnalysis = {
  processName: "Sugarcane to Refined Sugar",
  rawMaterials: ["Sugarcane", "Lime", "Water", "Process chemicals"],
  stages: [
    { name: "Receiving & Cleaning", description: "Sugarcane is received, weighed, cleaned, and cut into smaller pieces for processing" },
    { name: "Crushing", description: "Sugarcane is crushed through a series of heavy-duty roller mills to extract the juice, leaving behind fibrous residue (bagasse)" },
    { name: "Juice Clarification", description: "Raw juice is treated with lime (calcium hydroxide) and heated to precipitate impurities, which are filtered out as press mud" },
    { name: "Evaporation", description: "Clarified juice is concentrated through multi-effect evaporators, removing water to produce a thick syrup" },
    { name: "Crystallization", description: "The concentrated syrup undergoes vacuum pan crystallization, where sugar crystals are formed under controlled conditions" },
    { name: "Centrifugation", description: "Sugar crystals are separated from the remaining liquid (molasses) using high-speed centrifuges" },
    { name: "Drying & Grading", description: "Sugar crystals are dried, cooled, and graded by particle size before packaging" },
  ],
  byProducts: [
    { material: "Bagasse", stage: "Crushing", estimatedQuantity: 150, unit: "tonnes/day", confidence: 0.82 },
    { material: "Molasses", stage: "Centrifugation", estimatedQuantity: 40, unit: "tonnes/day", confidence: 0.88 },
    { material: "Press Mud", stage: "Juice Clarification", estimatedQuantity: 25, unit: "tonnes/day", confidence: 0.75 },
    { material: "Boiler Ash", stage: "Steam Generation", estimatedQuantity: 12, unit: "tonnes/day", confidence: 0.65 },
  ],
  wasteSources: [
    "Bagasse from crushing (fibrous residue)",
    "Press mud from juice clarification (filter cake)",
    "Molasses from centrifugation (residual sugars)",
    "Boiler ash from bagasse combustion",
    "Wastewater from washing and processing",
  ],
  emissionSources: [
    "Boiler combustion (bagasse/coal) for steam generation",
    "Process heat for evaporation and crystallization",
    "Transportation of sugarcane from farms",
    "Wastewater treatment plant",
    "Fugitive emissions from fermentation",
  ],
};

const STEEL_PROCESS: ProcessAnalysis = {
  processName: "Integrated Steel Manufacturing",
  rawMaterials: ["Iron Ore", "Coking Coal", "Limestone", "Steel Scrap", "Ferro-alloys"],
  stages: [
    { name: "Raw Material Preparation", description: "Iron ore is sintered and coke is produced from coking coal in coke ovens" },
    { name: "Blast Furnace", description: "Iron ore, coke, and limestone are charged into the blast furnace to produce molten iron (hot metal)" },
    { name: "BOF Steelmaking", description: "Molten iron is refined in a Basic Oxygen Furnace by blowing oxygen to remove carbon and impurities" },
    { name: "Secondary Metallurgy", description: "Liquid steel is further refined in a ladle furnace to achieve precise composition" },
    { name: "Continuous Casting", description: "Molten steel is cast into semi-finished slabs, blooms, or billets" },
    { name: "Hot Rolling", description: "Semi-finished products are heated and rolled into final shapes — coils, sheets, bars, sections" },
  ],
  byProducts: [
    { material: "Steel Slag", stage: "BOF Steelmaking", estimatedQuantity: 200, unit: "tonnes/day", confidence: 0.90 },
    { material: "Fly Ash", stage: "Power Generation", estimatedQuantity: 100, unit: "tonnes/day", confidence: 0.85 },
    { material: "Blast Furnace Slag", stage: "Blast Furnace", estimatedQuantity: 300, unit: "tonnes/day", confidence: 0.88 },
    { material: "Mill Scale", stage: "Hot Rolling", estimatedQuantity: 15, unit: "tonnes/day", confidence: 0.78 },
  ],
  wasteSources: [
    "BOF slag from steelmaking",
    "Blast furnace slag",
    "Fly ash from power plant",
    "Mill scale from hot rolling",
    "Dust from sintering and BF operations",
  ],
  emissionSources: [
    "Coke oven emissions",
    "Blast furnace gas (CO, CO2)",
    "BOF gas",
    "Power plant stack emissions",
    "Transportation of raw materials",
  ],
};

const RICE_PROCESS: ProcessAnalysis = {
  processName: "Rice Processing & Milling",
  rawMaterials: ["Paddy Rice", "Water"],
  stages: [
    { name: "Receiving & Cleaning", description: "Paddy rice is received, cleaned, and destoned to remove foreign matter" },
    { name: "Parboiling", description: "Paddy is soaked in hot water, steamed under pressure, and dried to gelatinize the starch" },
    { name: "Dehusking", description: "The outer husk (hull) is removed using rubber roll shellers, producing brown rice and rice husk" },
    { name: "Whitening", description: "Brown rice passes through abrasive mills to remove the bran layer, producing white rice" },
    { name: "Polishing", description: "White rice is polished using water mist and friction to improve appearance and shelf life" },
    { name: "Grading & Sorting", description: "Rice is sorted by length, shape, and color using optical sorters" },
    { name: "Packaging", description: "Sorted rice is weighed, packaged, and stored for distribution" },
  ],
  byProducts: [
    { material: "Rice Husk", stage: "Dehusking", estimatedQuantity: 60, unit: "tonnes/day", confidence: 0.92 },
    { material: "Rice Bran", stage: "Whitening", estimatedQuantity: 30, unit: "tonnes/day", confidence: 0.88 },
    { material: "Broken Rice", stage: "Grading & Sorting", estimatedQuantity: 15, unit: "tonnes/day", confidence: 0.80 },
  ],
  wasteSources: [
    "Rice husk from dehusking",
    "Rice bran from whitening/polishing",
    "Broken rice from sorting",
    "Parboiling wastewater",
  ],
  emissionSources: [
    "Boiler for parboiling steam",
    "Dryer fuel consumption",
    "Transportation of paddy",
    "Dust from milling operations",
  ],
};

// Generic fallback for unknown processes
function generateGenericProcess(description: string): ProcessAnalysis {
  return {
    processName: "Manufacturing Process",
    rawMaterials: ["Primary raw material", "Water", "Energy"],
    stages: [
      { name: "Raw Material Preparation", description: "Input materials are received, inspected, and prepared for processing" },
      { name: "Primary Processing", description: "Raw materials undergo the main transformation process" },
      { name: "Secondary Processing", description: "Intermediate products are further processed or refined" },
      { name: "Quality Control", description: "Products are inspected and tested for quality standards" },
      { name: "Packaging & Storage", description: "Finished products are packaged and stored for distribution" },
    ],
    byProducts: [
      { material: "Process Residue", stage: "Primary Processing", estimatedQuantity: 50, unit: "tonnes/month", confidence: 0.5 },
      { material: "Waste Water", stage: "Secondary Processing", estimatedQuantity: 100, unit: "m³/month", confidence: 0.6 },
    ],
    wasteSources: [
      "Process residue from primary operations",
      "Wastewater from processing",
      "Packaging waste",
    ],
    emissionSources: [
      "Energy consumption (electricity and heat)",
      "Transportation",
      "Wastewater treatment",
    ],
  };
}

export function getMockProcessAnalysis(description: string): ProcessAnalysis {
  const lower = description.toLowerCase();
  if (lower.includes("sugar") || lower.includes("sugarcane") || lower.includes("cane")) {
    return SUGAR_PROCESS;
  }
  if (lower.includes("steel") || lower.includes("iron") || lower.includes("blast furnace")) {
    return STEEL_PROCESS;
  }
  if (lower.includes("rice") || lower.includes("paddy") || lower.includes("milling")) {
    return RICE_PROCESS;
  }
  return generateGenericProcess(description);
}

// ─── By-Product Prediction Mocks ───────────────────────────────────────────────

const SUGAR_PREDICTIONS: ByProductPrediction[] = [
  {
    material: "Bagasse",
    category: "BIOMASS",
    estimatedQuantity: 150,
    unit: "tonnes/day",
    quantityConfidence: 0.82,
    overallConfidence: "HIGH",
    properties: {
      form: "FIBER",
      moisture: "45-55%",
      cellulose: "40-50%",
      hemicellulose: "20-30%",
      lignin: "15-25%",
      calorificValue: "7,500-8,500 kJ/kg",
      color: "Light tan to golden",
      density: "100-140 kg/m³",
    },
    potentialApplications: [
      "Paper production",
      "Packaging materials",
      "Biomass fuel",
      "Bio-composites",
      "Pulp production",
      "Particleboard",
      "Insulation material",
    ],
    reasoning:
      "Bagasse is the primary fibrous residue generated during sugarcane crushing. At a processing capacity of 500 tonnes/day of sugarcane, approximately 25-30% of the input becomes bagasse. The estimated quantity of 150 tonnes/day is based on an average bagasse yield of 30% with typical moisture content of 48-52%. This is a well-documented by-product in the sugar industry with established commercial uses.",
  },
  {
    material: "Molasses",
    category: "FOOD",
    estimatedQuantity: 40,
    unit: "tonnes/day",
    quantityConfidence: 0.88,
    overallConfidence: "HIGH",
    properties: {
      form: "LIQUID",
      totalSugars: "46-50%",
      brix: "79-82°",
      pH: "5.0-5.5",
      color: "Dark brown to black",
      density: "1,380-1,420 kg/m³",
      viscosity: "High",
    },
    potentialApplications: [
      "Ethanol production",
      "Animal feed",
      "Yeast production",
      "Rum distillation",
      "Citric acid production",
      "Biogas generation",
    ],
    reasoning:
      "Molasses is the thick syrup remaining after sugar crystallization and centrifugation. Based on industry averages, approximately 3.5-4.5% of sugarcane input converts to final molasses. At 500 tonnes/day processing capacity, this yields approximately 35-45 tonnes/day of molasses. The estimate is based on typical juice purity and crystallization efficiency.",
  },
  {
    material: "Press Mud (Filter Cake)",
    category: "BIOMASS",
    estimatedQuantity: 25,
    unit: "tonnes/day",
    quantityConfidence: 0.75,
    overallConfidence: "MEDIUM",
    properties: {
      form: "SLURRY",
      moisture: "60-70%",
      organicMatter: "55-65%",
      calcium: "5-10%",
      phosphorus: "2-4%",
      wax: "8-12%",
      pH: "6.5-7.5",
    },
    potentialApplications: [
      "Organic fertilizer",
      "Soil conditioner",
      "Wax extraction",
      "Biogas production",
      "Composting",
    ],
    reasoning:
      "Press mud (filter cake) is generated during juice clarification when lime is added and impurities are filtered out. Typically 3-5% of sugarcane input becomes press mud. At 500 tonnes/day, the estimated yield is 15-25 tonnes/day. The higher confidence bound accounts for variation in clarification efficiency and lime dosing. Press mud is nutrient-rich and has established uses as organic fertilizer.",
  },
];

const STEEL_PREDICTIONS: ByProductPrediction[] = [
  {
    material: "Steel Slag",
    category: "MINERALS",
    estimatedQuantity: 200,
    unit: "tonnes/day",
    quantityConfidence: 0.90,
    overallConfidence: "HIGH",
    properties: {
      form: "GRANULAR",
      CaO: "35-45%",
      SiO2: "12-18%",
      FeO: "15-25%",
      MgO: "5-10%",
      density: "3,200-3,400 kg/m³",
    },
    potentialApplications: ["Cement production", "Road base material", "Railroad ballast", "Soil stabilization", "Aggregate"],
    reasoning: "BOF steelmaking generates approximately 100-150 kg of slag per tonne of steel produced. At 1,200 tonnes/day capacity, this yields approximately 150-200 tonnes/day of slag.",
  },
];

const RICE_PREDICTIONS: ByProductPrediction[] = [
  {
    material: "Rice Husk",
    category: "BIOMASS",
    estimatedQuantity: 60,
    unit: "tonnes/day",
    quantityConfidence: 0.92,
    overallConfidence: "HIGH",
    properties: {
      form: "SOLID",
      moisture: "8-12%",
      cellulose: "30-38%",
      silica: "15-20%",
      calorificValue: "13,000-16,000 kJ/kg",
      density: "90-120 kg/m³",
    },
    potentialApplications: ["Biomass fuel", "Rice husk ash for cement", "Insulation", "Animal bedding", "Silica extraction", "Biochar"],
    reasoning: "Rice husk constitutes approximately 20% of paddy weight. At 300 tonnes/day paddy processing, approximately 60 tonnes/day of husk is generated.",
  },
  {
    material: "Rice Bran",
    category: "FOOD",
    estimatedQuantity: 30,
    unit: "tonnes/day",
    quantityConfidence: 0.88,
    overallConfidence: "HIGH",
    properties: {
      form: "POWDER",
      moisture: "10-14%",
      oil: "15-22%",
      protein: "12-16%",
      fiber: "8-12%",
      density: "300-400 kg/m³",
    },
    potentialApplications: ["Rice bran oil extraction", "Animal feed", "Nutraceuticals", "Dietary supplements"],
    reasoning: "Rice bran constitutes approximately 8-10% of paddy weight. At 300 tonnes/day processing, approximately 24-30 tonnes/day of bran is produced.",
  },
];

export function getMockByProductPredictions(description: string): ByProductPrediction[] {
  const lower = description.toLowerCase();
  if (lower.includes("sugar") || lower.includes("sugarcane") || lower.includes("cane")) {
    return SUGAR_PREDICTIONS;
  }
  if (lower.includes("steel") || lower.includes("iron")) {
    return STEEL_PREDICTIONS;
  }
  if (lower.includes("rice") || lower.includes("paddy")) {
    return RICE_PREDICTIONS;
  }
  return [
    {
      material: "Process Residue",
      category: "OTHER",
      estimatedQuantity: 50,
      unit: "tonnes/month",
      quantityConfidence: 0.50,
      overallConfidence: "LOW",
      properties: { form: "SOLID" },
      potentialApplications: ["Further analysis needed"],
      reasoning: "Based on the process description, some solid residue is likely generated. Detailed analysis of the specific process would provide more accurate predictions.",
    },
  ];
}

// ─── Requirement Parser Mocks ──────────────────────────────────────────────────

export function getMockParsedRequirement(input: string): ParsedRequirement {
  const lower = input.toLowerCase();

  if (lower.includes("cellulose") || lower.includes("fiber") || lower.includes("paper") || lower.includes("packaging")) {
    return {
      materialClass: "fiber",
      category: "BIOMASS",
      quantity: 100,
      unit: "tonnes/month",
      physicalForm: "FIBER",
      minPurity: 90,
      maxMoisture: 55,
      requiredComposition: { minCellulose: 40 },
      particleSize: null,
      application: "Paper and packaging production",
    };
  }

  if (lower.includes("slag") || lower.includes("cement") || lower.includes("construction") || lower.includes("brick")) {
    return {
      materialClass: "mineral",
      category: "MINERALS",
      quantity: 200,
      unit: "tonnes/month",
      physicalForm: "GRANULAR",
      minPurity: 85,
      maxMoisture: 10,
      requiredComposition: { minite: true },
      particleSize: "0-25mm",
      application: "Construction material production",
    };
  }

  if (lower.includes("plastic") || lower.includes("pet") || lower.includes("polymer")) {
    return {
      materialClass: "polymer",
      category: "PLASTICS",
      quantity: 50,
      unit: "tonnes/month",
      physicalForm: "SOLID",
      minPurity: 95,
      maxMoisture: 2,
      requiredComposition: null,
      particleSize: "8-12mm flakes",
      application: "Plastic recycling and extrusion",
    };
  }

  // Generic extraction based on quantities mentioned
  const qtyMatch = input.match(/(\d+)\s*(tonnes?|tons?|t|kg)/i);
  const quantity = qtyMatch ? parseInt(qtyMatch[1]) : 100;
  const unit = qtyMatch && qtyMatch[2].toLowerCase().startsWith("kg") ? "kg/month" : "tonnes/month";

  return {
    materialClass: "general",
    category: "OTHER",
    quantity,
    unit,
    physicalForm: null,
    minPurity: null,
    maxMoisture: null,
    requiredComposition: null,
    particleSize: null,
    application: "General industrial use",
  };
}

// ─── Match Explanation Mock ────────────────────────────────────────────────────

export function getMockMatchExplanation(
  materialName: string,
  buyerApplication: string,
  score: number
): string {
  return `${materialName} has been identified as a ${score >= 85 ? "strong" : score >= 70 ? "good" : "moderate"} match for ${buyerApplication || "the buyer's requirement"}. The material's physical and chemical properties are ${score >= 85 ? "highly" : "reasonably"} compatible with the specified requirements. The matching score of ${score}% reflects the combined assessment of material compatibility, composition alignment, quantity availability, geographic proximity, estimated cost efficiency, and carbon impact.`;
}

// ─── Carbon Recommendations Mock ───────────────────────────────────────────────

export function getMockCarbonRecommendations(industry: string): CarbonRecommendation[] {
  const lower = industry.toLowerCase();

  if (lower.includes("sugar")) {
    return [
      {
        title: "Use bagasse as primary boiler fuel",
        description: "Replace coal with surplus bagasse in the boiler to reduce fossil fuel dependency.",
        currentState: "Boiler uses coal as primary fuel supplemented by some bagasse.",
        recommendedChange: "Install high-efficiency bagasse-fired boiler. Target: 100% bagasse fuel for process steam.",
        estimatedReduction: 18,
        estimatedCostSaving: 450000,
        implementationCost: "MEDIUM",
        complexity: "MEDIUM",
        confidence: "HIGH",
        reasoning: "Bagasse is a carbon-neutral biomass fuel. Using it instead of coal eliminates fossil CO2 emissions from steam generation.",
        category: "ENERGY",
      },
      {
        title: "Recover waste heat from evaporators",
        description: "Install heat exchangers to capture exhaust steam and preheat incoming juice.",
        currentState: "Exhaust steam from evaporators is vented to atmosphere.",
        recommendedChange: "Install vapor compression or heat recovery system.",
        estimatedReduction: 12,
        estimatedCostSaving: 280000,
        implementationCost: "HIGH",
        complexity: "HIGH",
        confidence: "MEDIUM",
        reasoning: "Waste heat recovery reduces fresh steam demand, lowering fuel consumption.",
        category: "ENERGY",
      },
      {
        title: "Optimize transportation routes",
        description: "Implement route optimization for sugarcane procurement logistics.",
        currentState: "Individual truck trips from 45+ farm locations. Average 35 km one-way.",
        recommendedChange: "Hub-and-spoke collection model with route optimization software.",
        estimatedReduction: 7,
        estimatedCostSaving: 120000,
        implementationCost: "LOW",
        complexity: "LOW",
        confidence: "HIGH",
        reasoning: "Route optimization typically reduces transport fuel consumption by 5-10%.",
        category: "TRANSPORT",
      },
    ];
  }

  return [
    {
      title: "Improve energy efficiency",
      description: "Conduct energy audit and implement efficiency improvements.",
      currentState: "Standard energy consumption patterns.",
      recommendedChange: "Install variable frequency drives, LED lighting, and process optimization.",
      estimatedReduction: 10,
      estimatedCostSaving: 200000,
      implementationCost: "MEDIUM",
      complexity: "LOW",
      confidence: "HIGH",
      reasoning: "Energy efficiency improvements are the most cost-effective carbon reduction strategy.",
      category: "ENERGY",
    },
  ];
}
