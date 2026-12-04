"use client";
import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Recycle,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Sparkles,
  Building2,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  { email: "manager@greensugar.com", name: "GreenSugar Industries", role: "Seller", industry: "Sugar Manufacturing" },
  { email: "manager@punjabpaper.com", name: "Punjab Paper & Packaging", role: "Buyer", industry: "Paper & Packaging" },
  { email: "manager@steelworks.com", name: "SteelWorks India", role: "Seller", industry: "Steel Manufacturing" },
  { email: "manager@ecobuild.com", name: "EcoBuild Materials", role: "Buyer", industry: "Construction Materials" },
  { email: "manager@ricetech.com", name: "RiceTech Foods", role: "Seller", industry: "Rice Processing" },
  { email: "admin@circularai.com", name: "Platform Admin", role: "Admin", industry: "Platform Administration" },
];

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isDemo = searchParams.get("demo") === "true";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState(isDemo);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password.");
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  async function handleDemoLogin(demoEmail: string) {
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email: demoEmail,
      password: "demo123",
      redirect: false,
    });

    if (result?.error) {
      setError("Demo login failed. Please ensure the database is seeded.");
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-20 w-96 h-96 rounded-full border border-white/20" />
          <div className="absolute bottom-40 right-10 w-64 h-64 rounded-full border border-white/20" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Recycle className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">LoopForge AI</span>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-6">
            Industrial circularity,
            <br />
            powered by AI.
          </h2>
          <p className="text-stone-400 text-lg leading-relaxed max-w-md">
            Prevent waste, reuse by-products, and measure your environmental
            impact with transparent, explainable AI.
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-8 text-sm text-stone-500">
          <span>PREVENT</span>
          <span className="w-1 h-1 rounded-full bg-stone-600" />
          <span>REUSE</span>
          <span className="w-1 h-1 rounded-full bg-stone-600" />
          <span>MEASURE</span>
        </div>
      </div>

      {/* Right panel - Login form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Recycle className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-foreground">
              LoopForge AI
            </span>
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-2">
            {showDemoAccounts ? "Enter Demo Environment" : "Sign in"}
          </h1>
          <p className="text-muted-foreground mb-8">
            {showDemoAccounts
              ? "Select a demo company to explore the platform."
              : "Enter your credentials to access the platform."}
          </p>

          {/* Demo account selector */}
          {showDemoAccounts && (
            <div className="space-y-2 mb-6">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  onClick={() => handleDemoLogin(account.email)}
                  disabled={loading}
                  className="w-full flex items-center gap-4 p-3 rounded-lg border border-border bg-white hover:bg-muted/50 hover:border-primary/30 transition-all text-left disabled:opacity-50"
                >
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground truncate">
                      {account.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {account.industry}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      account.role === "Seller"
                        ? "bg-amber-50 text-amber-700"
                        : account.role === "Buyer"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-purple-50 text-purple-700"
                    }`}
                  >
                    {account.role}
                  </span>
                </button>
              ))}
              <p className="text-xs text-muted-foreground text-center mt-4">
                All demo accounts use password: <code className="bg-muted px-1 py-0.5 rounded">demo123</code>
              </p>
            </div>
          )}

          {/* Divider */}
          {showDemoAccounts && (
            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or sign in manually</span>
              <div className="flex-1 h-px bg-border" />
            </div>
          )}

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="manager@greensugar.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-white text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-white text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary transition-colors"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 text-sm"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Toggle demo */}
          {!showDemoAccounts && (
            <button
              onClick={() => setShowDemoAccounts(true)}
              className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 bg-muted text-foreground font-medium rounded-lg hover:bg-muted/80 transition-colors text-sm"
            >
              <Sparkles className="w-4 h-4" />
              Enter Demo Environment
            </button>
          )}

          <p className="text-center text-sm text-muted-foreground mt-6">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-primary font-medium hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginPageContent />
    </Suspense>
  );
}