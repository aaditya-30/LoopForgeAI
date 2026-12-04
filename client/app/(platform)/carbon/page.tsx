export default function CarbonPage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-2">Carbon Optimizer</h1>
      <p className="text-muted-foreground">AI-powered recommendations to reduce your carbon footprint.</p>
      <div className="mt-8 text-center py-16 bg-white rounded-xl border border-border">
        <p className="text-muted-foreground">Loading carbon data...</p>
      </div>
    </div>
  );
}
