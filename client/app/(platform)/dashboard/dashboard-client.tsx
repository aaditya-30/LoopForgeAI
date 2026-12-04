"use client";

import Link from "next/link";
import {
  TrendingDown,
  Leaf,
  Package,
  Recycle,
  ArrowRight,
  CheckSquare,
  Sparkles,
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  Boxes,
  Bell,
} from "lucide-react";
import { formatCurrency, formatNumber, formatRelativeTime } from "@/lib/utils";

interface DashboardProps {
  company: {
    id: string;
    name: string;
    industry: string;
    circularityScore: number;
    materialsCount: number;
    pendingPredictions: number;
    carbonRecommendations: {
      id: string;
      title: string;
      estimatedReduction: number;
      category: string | null;
    }[];
  } | null;
  metrics: {
    wasteDiverted: number;
    co2Avoided: number;
    circularValue: number;
    virginDisplaced: number;
    pendingApprovals: number;
    transactionsCount: number;
  };
  notifications: {
    id: string;
    title: string;
    message: string;
    type: string;
    createdAt: string;
  }[];
  recentTransactions: {
    id: string;
    quantity: number;
    unit: string;
    status: string;
    totalPrice: number;
    createdAt: string;
  }[];
  userName: string;
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  IN_TRANSIT: "bg-indigo-50 text-indigo-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  COMPLETED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
};

export function DashboardClient({
  company,
  metrics,
  notifications,
  recentTransactions,
  userName,
}: DashboardProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back, {userName.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground mt-1">
          {company
            ? `${company.name} · ${company.industry}`
            : "Platform Administration"}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Waste Diverted"
          value={`${formatNumber(metrics.wasteDiverted)} t`}
          icon={TrendingDown}
          color="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <MetricCard
          label="CO₂ Avoided"
          value={`${formatNumber(metrics.co2Avoided)} t`}
          icon={Leaf}
          color="text-teal-600"
          bgColor="bg-teal-50"
          subtitle="CO₂e estimated"
        />
        <MetricCard
          label="Virgin Material Displaced"
          value={`${formatNumber(metrics.virginDisplaced)} t`}
          icon={Recycle}
          color="text-blue-600"
          bgColor="bg-blue-50"
        />
        <MetricCard
          label="Circular Value"
          value={formatCurrency(metrics.circularValue)}
          icon={Package}
          color="text-amber-600"
          bgColor="bg-amber-50"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Circularity Score */}
          {company && (
            <div className="bg-white rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Circularity Score
                </h2>
                <Link
                  href="/impact"
                  className="text-sm text-primary font-medium hover:underline flex items-center gap-1"
                >
                  View details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="flex items-center gap-8">
                {/* Score circle */}
                <div className="relative w-28 h-28">
                  <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="#e7e5e4"
                      strokeWidth="8"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="#0d9488"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${company.circularityScore * 2.64} 264`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-foreground">
                      {company.circularityScore}
                    </span>
                  </div>
                </div>
                <div className="flex-1 space-y-2">
                  <ScoreBar label="Waste Reduction" value={45} />
                  <ScoreBar label="Material Reuse" value={62} />
                  <ScoreBar label="Carbon Reduction" value={38} />
                  <ScoreBar label="Logistics Efficiency" value={55} />
                </div>
              </div>
            </div>
          )}

          {/* Action Items */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Recommended Actions
            </h2>
            <div className="space-y-3">
              {company && company.pendingPredictions > 0 && (
                <ActionItem
                  icon={Sparkles}
                  title={`${company.pendingPredictions} AI predictions need verification`}
                  description="Review and verify by-product predictions from your manufacturing process."
                  href="/materials/predictions"
                  color="text-amber-600"
                  bgColor="bg-amber-50"
                />
              )}
              {metrics.pendingApprovals > 0 && (
                <ActionItem
                  icon={CheckSquare}
                  title={`${metrics.pendingApprovals} match approvals pending`}
                  description="Review AI-recommended material matches that need your approval."
                  href="/approvals"
                  color="text-blue-600"
                  bgColor="bg-blue-50"
                />
              )}
              {company &&
                company.carbonRecommendations.length > 0 && (
                  <ActionItem
                    icon={Leaf}
                    title={`${company.carbonRecommendations.length} carbon optimization opportunities`}
                    description="AI has identified ways to reduce your emissions."
                    href="/carbon"
                    color="text-teal-600"
                    bgColor="bg-teal-50"
                  />
                )}
              {company && company.materialsCount === 0 && (
                <ActionItem
                  icon={Boxes}
                  title="No verified materials yet"
                  description="Start by describing your manufacturing process to identify potential by-products."
                  href="/onboarding"
                  color="text-stone-600"
                  bgColor="bg-stone-50"
                />
              )}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                Recent Transactions
              </h2>
              <Link
                href="/transactions"
                className="text-sm text-primary font-medium hover:underline flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {recentTransactions.length > 0 ? (
              <div className="space-y-3">
                {recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        {formatNumber(tx.quantity)} {tx.unit}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatRelativeTime(tx.createdAt)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-foreground">
                        {formatCurrency(tx.totalPrice)}
                      </span>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          STATUS_COLORS[tx.status] || "bg-muted text-muted-foreground"
                        }`}
                      >
                        {tx.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <ArrowUpRight className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  No transactions yet. Start by finding material matches.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Notifications */}
          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                Notifications
              </h2>
              <Bell className="w-4.5 h-4.5 text-muted-foreground" />
            </div>
            {notifications.length > 0 ? (
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <div key={notif.id} className="p-3 rounded-lg bg-muted/30">
                    <div className="text-sm font-medium text-foreground mb-1">
                      {notif.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {notif.message}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {formatRelativeTime(notif.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No new notifications.
              </p>
            )}
          </div>

          {/* AI Insights */}
          {company && (
            <div className="bg-white rounded-xl border border-border p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4.5 h-4.5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  AI Insights
                </h2>
              </div>
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                  <p className="text-sm text-foreground leading-relaxed">
                    Your process generates an estimated{" "}
                    <span className="font-semibold">4,500 tonnes/month</span> of
                    bagasse. Approximately{" "}
                    <span className="font-semibold">62%</span> of this material
                    could potentially be redirected to nearby fiber and biomass
                    users.
                  </p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-primary font-medium">
                    <Sparkles className="w-3 h-3" />
                    AI Estimate
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-sm text-foreground leading-relaxed">
                    There are <span className="font-semibold">3 companies</span>{" "}
                    within 500 km that require cellulose-rich fiber materials
                    compatible with your bagasse output.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Quick Links */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Quick Actions
            </h2>
            <div className="space-y-2">
              <QuickLink href="/onboarding" label="Add Process Description" />
              <QuickLink href="/materials/predictions" label="Review AI Predictions" />
              <QuickLink href="/marketplace/request" label="Create Material Requirement" />
              <QuickLink href="/carbon" label="Carbon Optimizer" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
  color,
  bgColor,
  subtitle,
}: {
  label: string;
  value: string;
  icon: any;
  color: string;
  bgColor: string;
  subtitle?: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-border p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        <div className={`w-8 h-8 rounded-lg ${bgColor} flex items-center justify-center`}>
          <Icon className={`w-4.5 h-4.5 ${color}`} />
        </div>
      </div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      {subtitle && (
        <div className="text-xs text-muted-foreground mt-1">{subtitle}</div>
      )}
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium text-foreground">{value}%</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function ActionItem({
  icon: Icon,
  title,
  description,
  href,
  color,
  bgColor,
}: {
  icon: any;
  title: string;
  description: string;
  href: string;
  color: string;
  bgColor: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/30 transition-colors group"
    >
      <div className={`w-9 h-9 rounded-lg ${bgColor} flex items-center justify-center shrink-0`}>
        <Icon className={`w-4.5 h-4.5 ${color}`} />
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
          {title}
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">
          {description}
        </div>
      </div>
      <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
    </Link>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between p-2.5 rounded-lg hover:bg-muted/50 transition-colors text-sm text-foreground group"
    >
      <span>{label}</span>
      <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
    </Link>
  );
}
