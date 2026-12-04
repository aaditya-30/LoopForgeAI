export default function ImpactPage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-2">Impact Dashboard</h1>
      <p className="text-muted-foreground">Track your environmental and economic impact.</p>
      <div className="mt-8 text-center py-16 bg-white rounded-xl border border-border">
        <p className="text-muted-foreground">Loading impact data...</p>
      </div>
    </div>
  );
}
