import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Recycle,
  BarChart3,
  Factory,
  Sparkles,
  CheckCircle2,
  Building2,
  Leaf,
  TrendingDown,
  Package,
  Users,
  Zap,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Recycle className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-foreground">
              LoopForge AI
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#demo" className="hover:text-foreground transition-colors">Demo</a>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/login?demo=true"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors"
            >
              Explore Platform
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Industrial Circularity
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground leading-tight tracking-tight mb-6">
              Turn industrial waste into your next{" "}
              <span className="text-primary">resource</span>.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-10 max-w-2xl mx-auto">
              AI-powered industrial circularity that helps companies prevent
              waste, reuse by-products, and measure environmental impact.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/login?demo=true"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
              >
                Explore Platform
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-foreground font-semibold rounded-lg border border-border hover:bg-muted transition-colors"
              >
                See How It Works
              </a>
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { value: "12,400+", label: "Tonnes Waste Diverted", icon: TrendingDown },
              { value: "3,200+", label: "Tonnes CO₂ Avoided", icon: Leaf },
              { value: "8", label: "Industries Connected", icon: Building2 },
              { value: "₹4.2Cr", label: "Circular Value Created", icon: Package },
            ].map((stat) => (
              <div key={stat.label} className="text-center p-4">
                <stat.icon className="w-5 h-5 text-primary mx-auto mb-2" />
                <div className="text-2xl md:text-3xl font-bold text-foreground">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section id="features" className="py-20 px-6 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Three Layers of Circularity
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              A complete framework: prevent waste first, reuse what&apos;s unavoidable, and measure the impact.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* PREVENT */}
            <div className="bg-white rounded-xl border border-border p-8 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center mb-5">
                <ShieldCheck className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                PREVENT
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                AI analyzes your manufacturing process and recommends ways to
                reduce waste and carbon emissions at the source.
              </p>
              <ul className="space-y-2">
                {["Process analysis", "Waste source identification", "Carbon reduction recommendations", "Scenario simulation"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* REUSE */}
            <div className="bg-white rounded-xl border border-border p-8 hover:shadow-lg transition-shadow relative">
              <div className="absolute -top-3 left-8 px-3 py-0.5 bg-primary text-primary-foreground text-xs font-semibold rounded-full">
                Core
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                <Recycle className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                REUSE
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                AI predicts by-products from your process and intelligently
                matches them with companies that need those materials.
              </p>
              <ul className="space-y-2">
                {["By-product prediction", "Property-based matching", "Explainable AI scoring", "Human-in-the-loop approval"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* MEASURE */}
            <div className="bg-white rounded-xl border border-border p-8 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-5">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                MEASURE
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Track waste diverted, CO₂ avoided, virgin material displaced,
                and circular economic value with transparent calculations.
              </p>
              <ul className="space-y-2">
                {["Impact dashboard", "Carbon tracking", "Circularity score", "Auditable calculations"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              From process description to verified circular transaction — every step involves human oversight.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="grid gap-0">
              {[
                {
                  step: "01",
                  title: "Describe Your Process",
                  desc: 'A sugar manufacturer describes: "We crush 500 tonnes of sugarcane daily and process the juice through clarification, evaporation, and crystallization."',
                  icon: Factory,
                },
                {
                  step: "02",
                  title: "AI Analyzes & Predicts",
                  desc: "AI identifies the production pipeline and predicts likely by-products: Bagasse (150t/day, 82% confidence), Molasses, Press Mud — with estimated quantities and material properties.",
                  icon: Sparkles,
                },
                {
                  step: "03",
                  title: "Manager Verifies",
                  desc: "The plant manager reviews AI predictions, edits quantities and properties, and verifies materials. Only verified materials enter the marketplace.",
                  icon: ShieldCheck,
                },
                {
                  step: "04",
                  title: "Buyer Creates Requirement",
                  desc: '"We need 100 tonnes/month of cellulose-rich fibrous material for packaging." AI converts this into structured requirements.',
                  icon: Package,
                },
                {
                  step: "05",
                  title: "Intelligent Matching",
                  desc: "The matching engine scores materials on composition, purity, moisture, quantity, distance, cost, and carbon impact. Bagasse scores 91% — because it's cellulose-rich, not because anyone searched for 'bagasse'.",
                  icon: Zap,
                },
                {
                  step: "06",
                  title: "Approve & Transact",
                  desc: "Manager reviews the match explanation, approves the recommendation, and creates a transaction. Impact dashboard updates with waste diverted and CO₂ avoided.",
                  icon: CheckCircle2,
                },
              ].map((item, i) => (
                <div key={item.step} className="flex gap-6 relative">
                  {/* Vertical line */}
                  {i < 5 && (
                    <div className="absolute left-[23px] top-[56px] w-px h-[calc(100%-32px)] bg-border" />
                  )}
                  <div className="shrink-0 w-12 h-12 rounded-xl bg-muted flex items-center justify-center relative z-10">
                    <item.icon className="w-5 h-5 text-foreground" />
                  </div>
                  <div className="pb-12">
                    <div className="text-xs font-semibold text-primary mb-1">
                      STEP {item.step}
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Demo Scenario */}
      <section id="demo" className="py-20 px-6 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              See It In Action
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              A real scenario: sugar manufacturing by-products matched with a
              packaging company.
            </p>
          </div>

          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
            {/* Seller */}
            <div className="bg-white rounded-xl border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                  <Factory className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">
                    GreenSugar Industries
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Sugar Manufacturing · Pune
                  </div>
                </div>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground mb-4">
                Produces refined sugar from 500 tonnes sugarcane/day through
                crushing, clarification, evaporation, and crystallization.
              </div>
              <div className="text-sm font-medium text-foreground mb-2">
                AI-Predicted By-Products:
              </div>
              <div className="space-y-2">
                {[
                  { name: "Bagasse", qty: "150 t/day", conf: "82%" },
                  { name: "Molasses", qty: "40 t/day", conf: "90%" },
                  { name: "Press Mud", qty: "25 t/day", conf: "75%" },
                ].map((bp) => (
                  <div
                    key={bp.name}
                    className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-2"
                  >
                    <span className="text-sm font-medium text-foreground">
                      {bp.name}
                    </span>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span>{bp.qty}</span>
                      <span className="text-primary font-medium">
                        {bp.conf}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Buyer */}
            <div className="bg-white rounded-xl border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">
                    Punjab Paper & Packaging
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Paper & Packaging · Ludhiana
                  </div>
                </div>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground mb-4">
                &quot;We need approximately 100 tonnes/month of cellulose-rich
                fibrous material suitable for paper and packaging production.&quot;
              </div>
              <div className="text-sm font-medium text-foreground mb-2">
                Match Result:
              </div>
              <div className="border border-primary/20 bg-primary/5 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-foreground">
                    Bagasse → Paper/Packaging
                  </span>
                  <span className="text-lg font-bold text-primary">91%</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-muted-foreground">
                    Composition: <span className="text-foreground font-medium">95%</span>
                  </div>
                  <div className="text-muted-foreground">
                    Quantity: <span className="text-foreground font-medium">100%</span>
                  </div>
                  <div className="text-muted-foreground">
                    Purity: <span className="text-foreground font-medium">88%</span>
                  </div>
                  <div className="text-muted-foreground">
                    Carbon: <span className="text-foreground font-medium">94%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-10">
            <Link
              href="/login?demo=true"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
            >
              Try the Full Demo
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Enterprise credibility */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Built for Enterprise
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-12">
            Production-grade architecture designed for integration with
            enterprise systems.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {[
              { label: "Role-Based Access", icon: Users },
              { label: "Audit Logging", icon: ShieldCheck },
              { label: "Explainable AI", icon: Sparkles },
              { label: "API-First Design", icon: Zap },
            ].map((item) => (
              <div key={item.label} className="p-4 rounded-xl bg-muted/50 border border-border">
                <item.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                <div className="text-sm font-medium text-foreground">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <Recycle className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-semibold text-foreground">
              LoopForge AI
            </span>
          </div>
          <div className="text-sm text-muted-foreground">
            PREVENT · REUSE · MEASURE — Closing the industrial loop with AI.
          </div>
        </div>
      </footer>
    </div>
  );
}
