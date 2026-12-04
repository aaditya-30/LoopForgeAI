import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding LoopForge AI database...\n");

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.impactRecord.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.approval.deleteMany();
  await prisma.match.deleteMany();
  await prisma.buyerRequirement.deleteMany();
  await prisma.byProductPrediction.deleteMany();
  await prisma.material.deleteMany();
  await prisma.rawMaterial.deleteMany();
  await prisma.companyProcess.deleteMany();
  await prisma.matchingConfig.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  console.log("  ✓ Cleaned existing data");

  // ─── Matching Config ────────────────────────────────────────────────────────
  await prisma.matchingConfig.create({
    data: {
      compatibilityWeight: 0.40,
      quantityWeight: 0.15,
      distanceWeight: 0.15,
      costWeight: 0.10,
      carbonWeight: 0.15,
      reliabilityWeight: 0.05,
    },
  });
  console.log("  ✓ Created matching config");

  // ─── Companies ──────────────────────────────────────────────────────────────
  const companies = await Promise.all([
    // 1. GreenSugar Industries — THE primary demo seller
    prisma.company.create({
      data: {
        name: "GreenSugar Industries",
        industry: "Sugar Manufacturing",
        description: "Leading sugar manufacturer processing sugarcane into refined white and brown sugar. Operates one of the largest sugar mills in Maharashtra.",
        companySize: "LARGE",
        country: "India",
        city: "Pune",
        state: "Maharashtra",
        latitude: 18.5204,
        longitude: 73.8567,
        productionScale: "500 tonnes sugarcane/day",
        website: "https://greensugar.example.com",
        mainProducts: "Refined sugar, Brown sugar",
        employeeCount: 850,
        onboardingComplete: true,
        circularityScore: 42,
        reliabilityScore: 92,
      },
    }),

    // 2. Punjab Paper & Packaging — THE primary demo buyer
    prisma.company.create({
      data: {
        name: "Punjab Paper & Packaging",
        industry: "Paper & Packaging",
        description: "Sustainable paper and packaging manufacturer specializing in eco-friendly packaging solutions using recycled and agricultural waste fibers.",
        companySize: "MEDIUM",
        country: "India",
        city: "Ludhiana",
        state: "Punjab",
        latitude: 30.9010,
        longitude: 75.8573,
        productionScale: "200 tonnes paper/month",
        website: "https://punjabpaper.example.com",
        mainProducts: "Corrugated boxes, Paper bags, Molded fiber packaging",
        employeeCount: 320,
        onboardingComplete: true,
        circularityScore: 65,
        reliabilityScore: 88,
      },
    }),

    // 3. SteelWorks India
    prisma.company.create({
      data: {
        name: "SteelWorks India",
        industry: "Steel Manufacturing",
        description: "Integrated steel plant producing structural steel, TMT bars, and rolled steel products from iron ore and recycled scrap.",
        companySize: "ENTERPRISE",
        country: "India",
        city: "Jamshedpur",
        state: "Jharkhand",
        latitude: 22.8046,
        longitude: 86.2029,
        productionScale: "1200 tonnes steel/day",
        website: "https://steelworks.example.com",
        mainProducts: "TMT bars, Structural steel, Hot rolled coils",
        employeeCount: 4200,
        onboardingComplete: true,
        circularityScore: 38,
        reliabilityScore: 95,
      },
    }),

    // 4. EcoBuild Materials
    prisma.company.create({
      data: {
        name: "EcoBuild Materials",
        industry: "Construction Materials",
        description: "Manufacturer of sustainable construction materials including fly ash bricks, slag cement, and recycled aggregate concrete.",
        companySize: "MEDIUM",
        country: "India",
        city: "Ahmedabad",
        state: "Gujarat",
        latitude: 23.0225,
        longitude: 72.5714,
        productionScale: "50,000 bricks/day",
        website: "https://ecobuild.example.com",
        mainProducts: "Fly ash bricks, Slag cement, Green concrete",
        employeeCount: 180,
        onboardingComplete: true,
        circularityScore: 78,
        reliabilityScore: 85,
      },
    }),

    // 5. RiceTech Foods
    prisma.company.create({
      data: {
        name: "RiceTech Foods",
        industry: "Rice Processing",
        description: "Modern rice processing facility producing basmati and non-basmati rice varieties with advanced parboiling and milling technology.",
        companySize: "LARGE",
        country: "India",
        city: "Karnal",
        state: "Haryana",
        latitude: 29.6857,
        longitude: 76.9905,
        productionScale: "300 tonnes paddy/day",
        website: "https://ricetech.example.com",
        mainProducts: "Basmati rice, Parboiled rice, Rice flour",
        employeeCount: 520,
        onboardingComplete: true,
        circularityScore: 51,
        reliabilityScore: 90,
      },
    }),

    // 6. FiberForm Packaging
    prisma.company.create({
      data: {
        name: "FiberForm Packaging",
        industry: "Packaging",
        description: "Eco-conscious packaging company producing molded fiber packaging, biodegradable containers, and sustainable food packaging.",
        companySize: "SMALL",
        country: "India",
        city: "Coimbatore",
        state: "Tamil Nadu",
        latitude: 11.0168,
        longitude: 76.9558,
        productionScale: "80 tonnes packaging/month",
        website: "https://fiberform.example.com",
        mainProducts: "Molded fiber trays, Biodegradable containers, Food packaging",
        employeeCount: 95,
        onboardingComplete: true,
        circularityScore: 71,
        reliabilityScore: 82,
      },
    }),

    // 7. ReGlass Manufacturing
    prisma.company.create({
      data: {
        name: "ReGlass Manufacturing",
        industry: "Glass Manufacturing",
        description: "Glass manufacturing and recycling facility producing container glass, float glass, and specialty glass from both virgin and recycled materials.",
        companySize: "MEDIUM",
        country: "India",
        city: "Vadodara",
        state: "Gujarat",
        latitude: 22.3072,
        longitude: 73.1812,
        productionScale: "150 tonnes glass/day",
        website: "https://reglass.example.com",
        mainProducts: "Container glass, Float glass, Recycled glass cullet",
        employeeCount: 280,
        onboardingComplete: true,
        circularityScore: 55,
        reliabilityScore: 87,
      },
    }),

    // 8. PolyCycle Industries
    prisma.company.create({
      data: {
        name: "PolyCycle Industries",
        industry: "Plastics Recycling",
        description: "Advanced plastics recycling facility processing post-consumer and post-industrial plastic waste into recycled pellets and flakes.",
        companySize: "MEDIUM",
        country: "India",
        city: "Surat",
        state: "Gujarat",
        latitude: 21.1702,
        longitude: 72.8311,
        productionScale: "100 tonnes recycled plastic/month",
        website: "https://polycycle.example.com",
        mainProducts: "Recycled PET flakes, HDPE pellets, PP granules",
        employeeCount: 150,
        onboardingComplete: true,
        circularityScore: 82,
        reliabilityScore: 84,
      },
    }),
  ]);

  const [greenSugar, punjabPaper, steelWorks, ecoBuild, riceTech, fiberForm, reGlass, polyCycle] = companies;
  console.log("  ✓ Created 8 companies");

  // ─── Users ──────────────────────────────────────────────────────────────────
  const passwordHash = hashSync("demo123", 10);

  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: "manager@greensugar.com",
        name: "Rajesh Sharma",
        passwordHash,
        role: "COMPANY_MANAGER",
        companyId: greenSugar.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "manager@punjabpaper.com",
        name: "Gurpreet Singh",
        passwordHash,
        role: "COMPANY_MANAGER",
        companyId: punjabPaper.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "manager@steelworks.com",
        name: "Anil Patel",
        passwordHash,
        role: "COMPANY_MANAGER",
        companyId: steelWorks.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "manager@ecobuild.com",
        name: "Priya Desai",
        passwordHash,
        role: "COMPANY_MANAGER",
        companyId: ecoBuild.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "manager@ricetech.com",
        name: "Vikram Malhotra",
        passwordHash,
        role: "COMPANY_MANAGER",
        companyId: riceTech.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "manager@fiberform.com",
        name: "Lakshmi Narayan",
        passwordHash,
        role: "COMPANY_MANAGER",
        companyId: fiberForm.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "manager@reglass.com",
        name: "Karan Mehta",
        passwordHash,
        role: "COMPANY_MANAGER",
        companyId: reGlass.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "manager@polycycle.com",
        name: "Sunita Joshi",
        passwordHash,
        role: "COMPANY_MANAGER",
        companyId: polyCycle.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "admin@circularai.com",
        name: "Platform Admin",
        passwordHash,
        role: "ADMIN",
        companyId: null,
      },
    }),
  ]);

  console.log("  ✓ Created 9 users (password: demo123)");

  // ─── Company Processes ──────────────────────────────────────────────────────
  await Promise.all([
    prisma.companyProcess.create({
      data: {
        companyId: greenSugar.id,
        description:
          "We process approximately 500 tonnes of sugarcane per day. The cane is first cleaned and cut, then crushed in a series of roller mills to extract the juice. The extracted juice undergoes clarification using lime and heat to remove impurities. The clarified juice is then concentrated through multi-effect evaporators, followed by vacuum pan crystallization to produce sugar crystals. The crystals are separated from molasses using centrifuges, then dried and graded for packaging.",
        analyzedProcess: JSON.stringify({
          processName: "Sugarcane to Refined Sugar",
          stages: [
            { name: "Receiving & Cleaning", description: "Sugarcane received, washed, and cut" },
            { name: "Crushing", description: "Cane crushed in roller mills to extract juice" },
            { name: "Juice Clarification", description: "Lime and heat applied to remove impurities" },
            { name: "Evaporation", description: "Multi-effect evaporators concentrate the juice" },
            { name: "Crystallization", description: "Vacuum pan crystallization produces sugar crystals" },
            { name: "Centrifugation", description: "Crystals separated from molasses" },
            { name: "Drying & Grading", description: "Sugar dried, graded, and packaged" },
          ],
        }),
        rawMaterialsUsed: JSON.stringify(["Sugarcane", "Lime", "Water", "Process chemicals"]),
        processingStages: JSON.stringify(["Crushing", "Clarification", "Evaporation", "Crystallization", "Centrifugation", "Drying"]),
        wasteSources: JSON.stringify(["Bagasse from crushing", "Press mud from clarification", "Molasses from centrifugation", "Boiler ash"]),
        emissionSources: JSON.stringify(["Boiler combustion", "Process heat", "Transportation", "Wastewater treatment"]),
        analysisStatus: "COMPLETED",
      },
    }),
    prisma.companyProcess.create({
      data: {
        companyId: steelWorks.id,
        description:
          "Our integrated steel plant processes iron ore and recycled steel scrap. Iron ore is reduced in a blast furnace using coke and limestone as fluxes. The molten iron is refined in a basic oxygen furnace (BOF) to produce steel. The liquid steel is continuously cast into slabs, which are then hot-rolled into coils, sheets, and structural sections. We also have an electric arc furnace (EAF) line for recycled scrap processing.",
        analyzedProcess: JSON.stringify({
          processName: "Integrated Steel Manufacturing",
          stages: [
            { name: "Raw Material Preparation", description: "Iron ore sintering and coke production" },
            { name: "Blast Furnace", description: "Iron ore reduction to molten iron" },
            { name: "BOF Steelmaking", description: "Molten iron refined into steel" },
            { name: "Continuous Casting", description: "Liquid steel cast into slabs" },
            { name: "Hot Rolling", description: "Slabs rolled into coils and sections" },
            { name: "EAF Line", description: "Recycled scrap melted and refined" },
          ],
        }),
        analysisStatus: "COMPLETED",
      },
    }),
    prisma.companyProcess.create({
      data: {
        companyId: riceTech.id,
        description:
          "Our facility processes approximately 300 tonnes of paddy rice per day. The paddy undergoes parboiling (soaking, steaming, and drying) before milling. The parboiled paddy is dehusked to remove the outer hull, then whitened through abrasive milling to remove the bran layer. The polished rice is graded, sorted by length and color, and packaged.",
        analyzedProcess: JSON.stringify({
          processName: "Rice Processing & Milling",
          stages: [
            { name: "Receiving & Cleaning", description: "Paddy received, cleaned, and destoned" },
            { name: "Parboiling", description: "Soaking, steaming, and drying of paddy" },
            { name: "Dehusking", description: "Removal of outer husk/hull" },
            { name: "Whitening", description: "Abrasive milling removes bran layer" },
            { name: "Polishing", description: "Surface polishing for appearance" },
            { name: "Grading & Sorting", description: "Length and color sorting" },
            { name: "Packaging", description: "Weighing and packaging" },
          ],
        }),
        analysisStatus: "COMPLETED",
      },
    }),
  ]);

  console.log("  ✓ Created company processes");

  // ─── Raw Materials ──────────────────────────────────────────────────────────
  await Promise.all([
    prisma.rawMaterial.create({ data: { companyId: greenSugar.id, name: "Sugarcane", quantity: 500, unit: "tonnes/day", source: "Local farms (Maharashtra)" } }),
    prisma.rawMaterial.create({ data: { companyId: greenSugar.id, name: "Lime", quantity: 2, unit: "tonnes/day", source: "Chemical supplier" } }),
    prisma.rawMaterial.create({ data: { companyId: greenSugar.id, name: "Water", quantity: 1500, unit: "m³/day", source: "Municipal + borewell" } }),
    prisma.rawMaterial.create({ data: { companyId: steelWorks.id, name: "Iron Ore", quantity: 2000, unit: "tonnes/day", source: "Odisha mines" } }),
    prisma.rawMaterial.create({ data: { companyId: steelWorks.id, name: "Coking Coal", quantity: 800, unit: "tonnes/day", source: "Imported (Australia)" } }),
    prisma.rawMaterial.create({ data: { companyId: steelWorks.id, name: "Limestone", quantity: 300, unit: "tonnes/day", source: "Rajasthan quarries" } }),
    prisma.rawMaterial.create({ data: { companyId: steelWorks.id, name: "Steel Scrap", quantity: 400, unit: "tonnes/day", source: "Domestic collection" } }),
    prisma.rawMaterial.create({ data: { companyId: riceTech.id, name: "Paddy Rice", quantity: 300, unit: "tonnes/day", source: "Punjab & Haryana farms" } }),
  ]);

  console.log("  ✓ Created raw materials");

  // ─── Verified Materials (by-products already verified by managers) ─────────
  const materials = await Promise.all([
    // GreenSugar — Bagasse (THE key demo material)
    prisma.material.create({
      data: {
        companyId: greenSugar.id,
        name: "Bagasse",
        category: "BIOMASS",
        description: "Fibrous residue remaining after sugarcane crushing. Rich in cellulose, suitable for paper, packaging, and biomass fuel applications.",
        quantityAvailable: 4500,
        unit: "tonnes/month",
        pricePerUnit: 2800,
        currency: "INR",
        form: "FIBER",
        composition: JSON.stringify({ cellulose: 45, hemicellulose: 25, lignin: 20, ash: 3, other: 7 }),
        purity: 93,
        moisture: 48,
        density: 120,
        particleSize: "10-50mm fibers",
        properties: JSON.stringify({
          calorificValue: "7,500-8,500 kJ/kg",
          color: "Light tan to golden",
          odor: "Mild, sweet",
          biodegradable: true,
          organicCertified: false,
        }),
        applications: JSON.stringify(["Paper production", "Packaging materials", "Biomass fuel", "Bio-composites", "Pulp production", "Particleboard", "Insulation"]),
        availability: "AVAILABLE",
        verificationStatus: "MANAGER_VERIFIED",
        carbonFootprint: 0.15,
        virginEquivalentEmissions: 1.8,
      },
    }),

    // GreenSugar — Molasses
    prisma.material.create({
      data: {
        companyId: greenSugar.id,
        name: "Molasses",
        category: "FOOD",
        description: "Dark viscous syrup remaining after sugar crystallization. Rich in sugars and minerals, used in ethanol production, animal feed, and fermentation.",
        quantityAvailable: 1200,
        unit: "tonnes/month",
        pricePerUnit: 8500,
        currency: "INR",
        form: "LIQUID",
        composition: JSON.stringify({ totalSugars: 48, water: 20, ash: 12, organicNonSugar: 20 }),
        purity: 80,
        moisture: 20,
        density: 1400,
        properties: JSON.stringify({
          brix: "79-82°",
          pH: "5.0-5.5",
          color: "Dark brown to black",
          viscosity: "High",
        }),
        applications: JSON.stringify(["Ethanol production", "Animal feed", "Yeast production", "Rum distillation", "Citric acid production"]),
        availability: "AVAILABLE",
        verificationStatus: "MANAGER_VERIFIED",
        carbonFootprint: 0.12,
        virginEquivalentEmissions: 2.1,
      },
    }),

    // GreenSugar — Press Mud
    prisma.material.create({
      data: {
        companyId: greenSugar.id,
        name: "Press Mud (Filter Cake)",
        category: "BIOMASS",
        description: "Residue from juice clarification containing wax, calcium, organic matter and nutrients. Excellent soil conditioner and organic fertilizer.",
        quantityAvailable: 750,
        unit: "tonnes/month",
        pricePerUnit: 1200,
        currency: "INR",
        form: "SLURRY",
        composition: JSON.stringify({ organicMatter: 60, calcium: 8, phosphorus: 3, nitrogen: 2, wax: 10, other: 17 }),
        purity: 70,
        moisture: 65,
        density: 950,
        properties: JSON.stringify({
          pH: "6.5-7.5",
          color: "Dark brown",
          nutrientRich: true,
        }),
        applications: JSON.stringify(["Organic fertilizer", "Soil conditioner", "Wax extraction", "Biogas production", "Composting"]),
        availability: "AVAILABLE",
        verificationStatus: "MANAGER_VERIFIED",
        carbonFootprint: 0.08,
        virginEquivalentEmissions: 1.5,
      },
    }),

    // SteelWorks — Steel Slag
    prisma.material.create({
      data: {
        companyId: steelWorks.id,
        name: "Steel Slag",
        category: "MINERALS",
        description: "By-product of steelmaking from the BOF process. Contains calcium, silicon, and iron oxides. Used in cement production and road construction.",
        quantityAvailable: 6000,
        unit: "tonnes/month",
        pricePerUnit: 450,
        currency: "INR",
        form: "GRANULAR",
        composition: JSON.stringify({ CaO: 40, SiO2: 15, FeO: 20, MgO: 8, Al2O3: 5, MnO: 5, other: 7 }),
        purity: 88,
        moisture: 5,
        density: 3300,
        particleSize: "0-25mm",
        properties: JSON.stringify({
          hydraulicProperty: "Moderate",
          abrasionResistance: "High",
          loadBearing: "Excellent",
        }),
        applications: JSON.stringify(["Cement production", "Road base material", "Railroad ballast", "Soil stabilization", "Aggregate replacement"]),
        availability: "AVAILABLE",
        verificationStatus: "MANAGER_VERIFIED",
        carbonFootprint: 0.05,
        virginEquivalentEmissions: 0.9,
      },
    }),

    // SteelWorks — Fly Ash
    prisma.material.create({
      data: {
        companyId: steelWorks.id,
        name: "Fly Ash",
        category: "MINERALS",
        description: "Fine particulate collected from flue gases. Pozzolanic material used in cement, concrete, and brick manufacturing.",
        quantityAvailable: 3000,
        unit: "tonnes/month",
        pricePerUnit: 600,
        currency: "INR",
        form: "POWDER",
        composition: JSON.stringify({ SiO2: 55, Al2O3: 25, Fe2O3: 7, CaO: 5, other: 8 }),
        purity: 92,
        moisture: 2,
        density: 2200,
        particleSize: "1-100 microns",
        properties: JSON.stringify({
          pozzolanic: true,
          sphericalParticles: true,
          lowDensity: true,
        }),
        applications: JSON.stringify(["Fly ash bricks", "Portland pozzolana cement", "Concrete admixture", "Geopolymer", "Soil stabilization", "Mine fill"]),
        availability: "AVAILABLE",
        verificationStatus: "MANAGER_VERIFIED",
        carbonFootprint: 0.03,
        virginEquivalentEmissions: 0.85,
      },
    }),

    // RiceTech — Rice Husk
    prisma.material.create({
      data: {
        companyId: riceTech.id,
        name: "Rice Husk",
        category: "BIOMASS",
        description: "Outer covering of rice grain removed during milling. High in silica, used as biomass fuel, insulation, and in cement production.",
        quantityAvailable: 2100,
        unit: "tonnes/month",
        pricePerUnit: 1500,
        currency: "INR",
        form: "SOLID",
        composition: JSON.stringify({ cellulose: 35, hemicellulose: 25, lignin: 20, silica: 15, other: 5 }),
        purity: 90,
        moisture: 10,
        density: 100,
        particleSize: "5-10mm",
        properties: JSON.stringify({
          calorificValue: "13,000-16,000 kJ/kg",
          silicaContent: "15-20%",
          lowBulkDensity: true,
          abrasive: true,
        }),
        applications: JSON.stringify(["Biomass fuel", "Rice husk ash (RHA) for cement", "Insulation", "Animal bedding", "Silica extraction", "Biochar"]),
        availability: "AVAILABLE",
        verificationStatus: "MANAGER_VERIFIED",
        carbonFootprint: 0.10,
        virginEquivalentEmissions: 1.4,
      },
    }),

    // RiceTech — Rice Bran
    prisma.material.create({
      data: {
        companyId: riceTech.id,
        name: "Rice Bran",
        category: "FOOD",
        description: "Nutrient-rich outer layer removed during rice polishing. Excellent source of oil, protein, and dietary fiber.",
        quantityAvailable: 900,
        unit: "tonnes/month",
        pricePerUnit: 12000,
        currency: "INR",
        form: "POWDER",
        composition: JSON.stringify({ oil: 18, protein: 14, fiber: 10, carbohydrates: 45, minerals: 8, other: 5 }),
        purity: 85,
        moisture: 12,
        density: 350,
        properties: JSON.stringify({
          oilContent: "15-22%",
          proteinContent: "12-16%",
          antioxidants: "High (gamma-oryzanol)",
        }),
        applications: JSON.stringify(["Rice bran oil extraction", "Animal feed", "Nutraceuticals", "Dietary supplements", "Cosmetics"]),
        availability: "AVAILABLE",
        verificationStatus: "MANAGER_VERIFIED",
        carbonFootprint: 0.08,
        virginEquivalentEmissions: 2.5,
      },
    }),

    // ReGlass — Waste Glass Cullet
    prisma.material.create({
      data: {
        companyId: reGlass.id,
        name: "Waste Glass Cullet",
        category: "MINERALS",
        description: "Processed glass fragments from manufacturing rejects and recycled glass. Ready for re-melting in glass furnaces.",
        quantityAvailable: 1800,
        unit: "tonnes/month",
        pricePerUnit: 3200,
        currency: "INR",
        form: "GRANULAR",
        composition: JSON.stringify({ SiO2: 72, Na2O: 14, CaO: 9, MgO: 2, Al2O3: 1, other: 2 }),
        purity: 95,
        moisture: 1,
        density: 2500,
        particleSize: "3-50mm",
        properties: JSON.stringify({
          color: "Mixed (clear, green, amber)",
          contaminationLevel: "Low (<1%)",
          recyclable: true,
        }),
        applications: JSON.stringify(["Glass manufacturing", "Fiberglass insulation", "Abrasive blasting", "Concrete aggregate", "Decorative applications"]),
        availability: "AVAILABLE",
        verificationStatus: "MANAGER_VERIFIED",
        carbonFootprint: 0.20,
        virginEquivalentEmissions: 0.75,
      },
    }),

    // PolyCycle — Recycled PET Flakes
    prisma.material.create({
      data: {
        companyId: polyCycle.id,
        name: "Recycled PET Flakes",
        category: "PLASTICS",
        description: "Washed and processed PET flakes from post-consumer bottle recycling. Suitable for fiber spinning, sheet extrusion, and bottle-to-bottle recycling.",
        quantityAvailable: 600,
        unit: "tonnes/month",
        pricePerUnit: 45000,
        currency: "INR",
        form: "SOLID",
        composition: JSON.stringify({ PET: 98, contaminants: 1, moisture: 1 }),
        purity: 98,
        moisture: 1,
        density: 1380,
        particleSize: "8-12mm flakes",
        properties: JSON.stringify({
          intrinsicViscosity: "0.72-0.84 dl/g",
          color: "Clear / Light blue",
          foodGrade: false,
        }),
        applications: JSON.stringify(["Polyester fiber/yarn", "Sheet extrusion", "Strapping", "Thermoforming", "Bottle-grade rPET"]),
        availability: "AVAILABLE",
        verificationStatus: "MANAGER_VERIFIED",
        carbonFootprint: 0.50,
        virginEquivalentEmissions: 3.1,
      },
    }),

    // PolyCycle — HDPE Pellets
    prisma.material.create({
      data: {
        companyId: polyCycle.id,
        name: "Recycled HDPE Pellets",
        category: "PLASTICS",
        description: "Recycled HDPE pellets from post-industrial and post-consumer HDPE waste. Suitable for pipe, container, and film extrusion.",
        quantityAvailable: 400,
        unit: "tonnes/month",
        pricePerUnit: 52000,
        currency: "INR",
        form: "GRANULAR",
        composition: JSON.stringify({ HDPE: 97, additives: 2, contaminants: 1 }),
        purity: 97,
        moisture: 0.5,
        density: 960,
        particleSize: "3-5mm pellets",
        properties: JSON.stringify({
          meltFlowIndex: "0.3-1.0 g/10min",
          color: "Natural / Mixed",
          UVStabilized: false,
        }),
        applications: JSON.stringify(["Pipes", "Containers", "Film extrusion", "Blow molding", "Injection molding"]),
        availability: "AVAILABLE",
        verificationStatus: "MANAGER_VERIFIED",
        carbonFootprint: 0.45,
        virginEquivalentEmissions: 2.8,
      },
    }),
  ]);

  const [bagasse, molasses, pressMud, steelSlag, flyAsh, riceHusk, riceBran, glassCullet, petFlakes, hdpePellets] = materials;
  console.log("  ✓ Created 10 verified materials");

  // ─── By-Product Predictions (some pending, to demonstrate verification) ───
  await Promise.all([
    // Pending prediction for GreenSugar (boiler ash — not yet verified)
    prisma.byProductPrediction.create({
      data: {
        companyId: greenSugar.id,
        materialName: "Boiler Ash",
        category: "MINERALS",
        estimatedQuantity: 15,
        unit: "tonnes/day",
        quantityConfidence: 0.68,
        overallConfidence: "MEDIUM",
        properties: JSON.stringify({
          form: "POWDER",
          silica: "40-55%",
          calcium: "5-15%",
          moisture: "2-5%",
          heavyMetals: "Trace amounts",
        }),
        potentialApplications: JSON.stringify(["Brick manufacturing", "Cement additive", "Road construction", "Soil amendment"]),
        reasoning: "Boiler ash is generated from burning bagasse in the boiler for steam generation. Based on the bagasse combustion rate and typical ash content (2-4%), approximately 12-18 tonnes/day of ash would be produced.",
        status: "PENDING",
      },
    }),
  ]);

  console.log("  ✓ Created pending predictions");

  // ─── Existing Buyer Requirements ────────────────────────────────────────────
  const buyerReq1 = await prisma.buyerRequirement.create({
    data: {
      companyId: punjabPaper.id,
      title: "Cellulose-rich fibrous material for paper production",
      naturalLanguageInput: "We need approximately 100 tonnes per month of cellulose-rich fibrous material suitable for paper and packaging production. The material should have at least 40% cellulose content, moisture below 55%, and be in fibrous form.",
      materialClass: "fiber",
      category: "BIOMASS",
      requiredQuantity: 100,
      unit: "tonnes/month",
      physicalForm: "FIBER",
      minPurity: 90,
      maxMoisture: 55,
      requiredComposition: JSON.stringify({ minCellulose: 40 }),
      application: "Paper and packaging production",
      deliveryLatitude: 30.9010,
      deliveryLongitude: 75.8573,
      deliveryCity: "Ludhiana",
      maxDistance: 2000,
      targetPrice: 4000,
      currency: "INR",
      status: "ACTIVE",
    },
  });

  console.log("  ✓ Created buyer requirements");

  // ─── Sample Existing Transactions (for impact dashboard) ──────────────────
  // Create a completed match and transaction between EcoBuild and SteelWorks
  const existingMatch = await prisma.match.create({
    data: {
      requirementId: buyerReq1.id,
      materialId: flyAsh.id,
      sellerCompanyId: steelWorks.id,
      buyerCompanyId: ecoBuild.id,
      overallScore: 87,
      compatibilityScore: 92,
      compositionScore: 88,
      purityScore: 90,
      moistureScore: 95,
      quantityScore: 100,
      distanceScore: 72,
      carbonScore: 89,
      reliabilityScore: 95,
      distanceKm: 580,
      estimatedPricePerUnit: 600,
      estimatedTransportCost: 180,
      estimatedCO2Impact: -42,
      reasons: JSON.stringify([
        "Fly ash is an excellent pozzolanic material for cement and brick production",
        "Available quantity exceeds requirement",
        "Verified material with consistent quality",
      ]),
      limitations: JSON.stringify(["Distance of 580km increases transport cost and emissions"]),
      aiExplanation: "SteelWorks India produces fly ash as a by-product of their blast furnace operations. The material has high pozzolanic properties making it ideal for EcoBuild's fly ash brick production. The fly ash meets all composition requirements with 55% SiO2 and 25% Al2O3.",
      status: "APPROVED",
      rank: 1,
    },
  });

  await prisma.approval.create({
    data: {
      matchId: existingMatch.id,
      decision: "APPROVED",
      decidedBy: users[3].id, // EcoBuild manager
      reason: "Quality and quantity meet our requirements. Established supplier relationship.",
      economicImpact: JSON.stringify({ savings: 240000, monthlyValue: 360000 }),
      carbonImpact: JSON.stringify({ co2Avoided: 42, virginDisplaced: 200 }),
    },
  });

  const existingTransaction = await prisma.transaction.create({
    data: {
      matchId: existingMatch.id,
      materialId: flyAsh.id,
      sellerCompanyId: steelWorks.id,
      buyerCompanyId: ecoBuild.id,
      quantity: 200,
      unit: "tonnes/month",
      pricePerUnit: 600,
      totalPrice: 120000,
      currency: "INR",
      status: "COMPLETED",
      transportMode: "Road",
      transportDistance: 580,
      transportEmissions: 8.7,
      co2Avoided: 42,
      wasteDiverted: 200,
      virginMaterialDisplaced: 200,
      circularValue: 120000,
      completedAt: new Date("2025-06-15"),
    },
  });

  // Impact record for existing transaction
  await prisma.impactRecord.create({
    data: {
      companyId: ecoBuild.id,
      transactionId: existingTransaction.id,
      wasteDiverted: 200,
      co2Avoided: 42,
      virginMaterialDisplaced: 200,
      circularValue: 120000,
      transportEmissions: 8.7,
      calculationMethod: "Standard emission factor calculation",
      assumptions: JSON.stringify({
        virginEmissionFactor: 0.85,
        disposalEmissionFactor: 0.15,
        transportEmissionFactor: 0.05,
        transportMode: "Road",
      }),
      period: "MONTHLY",
    },
  });

  // More impact records for dashboard variety
  const months = ["2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06"];
  for (const month of months) {
    const factor = months.indexOf(month) + 1;
    await prisma.impactRecord.create({
      data: {
        companyId: steelWorks.id,
        wasteDiverted: 180 * factor,
        co2Avoided: 35 * factor,
        virginMaterialDisplaced: 170 * factor,
        circularValue: 95000 * factor,
        transportEmissions: 7 * factor,
        calculationMethod: "Aggregated monthly impact",
        period: "MONTHLY",
        recordDate: new Date(`${month}-01`),
      },
    });
  }

  console.log("  ✓ Created sample transactions and impact records");

  // ─── Carbon Recommendations ─────────────────────────────────────────────────
  await Promise.all([
    prisma.carbonRecommendation.create({
      data: {
        companyId: greenSugar.id,
        title: "Use bagasse as boiler fuel instead of coal",
        description: "Replace 30% of coal consumption in the boiler with surplus bagasse to reduce fossil fuel dependency and CO₂ emissions.",
        currentState: "Boiler uses coal as primary fuel (120 tonnes/day). Surplus bagasse is stored or sold at low margins.",
        recommendedChange: "Install bagasse feeding system for the boiler. Use 40 tonnes/day of bagasse to offset coal. Estimated coal reduction: 30 tonnes/day.",
        estimatedReduction: 18,
        estimatedCostSaving: 450000,
        implementationCost: "MEDIUM",
        complexity: "MEDIUM",
        confidence: "HIGH",
        reasoning: "Bagasse has a calorific value of ~8,000 kJ/kg compared to coal's ~25,000 kJ/kg. However, the lower cost and carbon neutrality of bagasse makes it economically and environmentally favorable.",
        category: "ENERGY",
        status: "SUGGESTED",
      },
    }),
    prisma.carbonRecommendation.create({
      data: {
        companyId: greenSugar.id,
        title: "Recover waste heat from evaporators",
        description: "Install heat exchangers to capture waste heat from the evaporation stage and use it to pre-heat incoming juice.",
        currentState: "Exhaust steam from evaporators is vented. Incoming juice is heated from ambient temperature using fresh steam.",
        recommendedChange: "Install a vapor compression evaporation (VCE) system or heat exchangers to recover 60-70% of exhaust heat.",
        estimatedReduction: 12,
        estimatedCostSaving: 280000,
        implementationCost: "HIGH",
        complexity: "HIGH",
        confidence: "MEDIUM",
        reasoning: "Multi-effect evaporation waste heat recovery is a proven technology in the sugar industry. The capital cost is significant but payback is typically 2-3 years.",
        category: "ENERGY",
        status: "SUGGESTED",
      },
    }),
    prisma.carbonRecommendation.create({
      data: {
        companyId: greenSugar.id,
        title: "Optimize transportation routes for sugarcane procurement",
        description: "Use route optimization to reduce fuel consumption and emissions from sugarcane transportation.",
        currentState: "Sugarcane is transported from 45+ farm locations using individual truck trips. Average distance: 35 km one-way.",
        recommendedChange: "Implement hub-and-spoke collection model with route optimization. Consolidate loads and reduce empty return trips.",
        estimatedReduction: 7,
        estimatedCostSaving: 120000,
        implementationCost: "LOW",
        complexity: "LOW",
        confidence: "HIGH",
        reasoning: "Route optimization typically reduces transport fuel consumption by 5-10% in agricultural logistics. Combined with load consolidation, the impact can reach 7-12%.",
        category: "TRANSPORT",
        status: "SUGGESTED",
      },
    }),
    prisma.carbonRecommendation.create({
      data: {
        companyId: greenSugar.id,
        title: "Reduce sugar loss in crystallization",
        description: "Optimize crystallization parameters to reduce sugar loss in molasses, thereby reducing waste and improving yield.",
        currentState: "Current sugar recovery rate: 10.2% on cane. Industry benchmark: 11-12% on cane. Estimated loss: ~4 tonnes sugar/day.",
        recommendedChange: "Upgrade vacuum pan instruments, implement automatic Brix control, and optimize seeding procedures. Target: 10.8% recovery.",
        estimatedReduction: 3,
        estimatedCostSaving: 680000,
        implementationCost: "MEDIUM",
        complexity: "MEDIUM",
        confidence: "MEDIUM",
        reasoning: "Improved crystallization control reduces sugar loss to molasses, which reduces the energy and raw material needed per tonne of sugar produced.",
        category: "PROCESS",
        status: "SUGGESTED",
      },
    }),
  ]);

  console.log("  ✓ Created carbon recommendations");

  // ─── Notifications ──────────────────────────────────────────────────────────
  await Promise.all([
    prisma.notification.create({
      data: {
        userId: users[0].id, // GreenSugar manager
        title: "New by-product prediction",
        message: "AI has identified a new potential by-product: Boiler Ash. Review and verify the prediction.",
        type: "VERIFICATION_REQUIRED",
        entityType: "PREDICTION",
      },
    }),
    prisma.notification.create({
      data: {
        userId: users[0].id,
        title: "Carbon optimization opportunity",
        message: "4 new carbon reduction recommendations are available for GreenSugar Industries. Potential combined reduction: 40%.",
        type: "CARBON_RECOMMENDATION",
      },
    }),
    prisma.notification.create({
      data: {
        userId: users[1].id, // Punjab Paper manager
        title: "Material match found",
        message: "A new material match has been found for your cellulose-rich fiber requirement. Bagasse from GreenSugar Industries scored 91% compatibility.",
        type: "NEW_MATCH",
        entityType: "MATCH",
      },
    }),
  ]);

  console.log("  ✓ Created notifications");

  // ─── Audit Logs ─────────────────────────────────────────────────────────────
  await Promise.all([
    prisma.auditLog.create({
      data: {
        userId: users[0].id,
        action: "PROCESS_ANALYZED",
        entityType: "PROCESS",
        entityId: "greensugar-process",
        details: JSON.stringify({ company: "GreenSugar Industries", stagesIdentified: 7, byProductsIdentified: 4 }),
      },
    }),
    prisma.auditLog.create({
      data: {
        userId: users[0].id,
        action: "PREDICTION_APPROVED",
        entityType: "MATERIAL",
        entityId: bagasse.id,
        details: JSON.stringify({ material: "Bagasse", quantity: 4500, unit: "tonnes/month" }),
      },
    }),
    prisma.auditLog.create({
      data: {
        userId: users[3].id,
        action: "MATCH_APPROVED",
        entityType: "MATCH",
        entityId: existingMatch.id,
        details: JSON.stringify({ buyer: "EcoBuild Materials", seller: "SteelWorks India", material: "Fly Ash", score: 87 }),
      },
    }),
  ]);

  console.log("  ✓ Created audit logs\n");

  console.log("🎉 Seed completed successfully!\n");
  console.log("Demo accounts (password: demo123):");
  console.log("  • manager@greensugar.com  — GreenSugar Industries (Seller)");
  console.log("  • manager@punjabpaper.com — Punjab Paper & Packaging (Buyer)");
  console.log("  • manager@steelworks.com  — SteelWorks India");
  console.log("  • manager@ecobuild.com    — EcoBuild Materials");
  console.log("  • manager@ricetech.com    — RiceTech Foods");
  console.log("  • manager@fiberform.com   — FiberForm Packaging");
  console.log("  • manager@reglass.com     — ReGlass Manufacturing");
  console.log("  • manager@polycycle.com   — PolyCycle Industries");
  console.log("  • admin@circularai.com    — Platform Admin\n");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
