export default function AdminPage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-2">Admin Panel</h1>
      <p className="text-muted-foreground">Platform administration and configuration.</p>
      <div className="mt-8 text-center py-16 bg-white rounded-xl border border-border">
        <p className="text-muted-foreground">Loading admin panel...</p>
      </div>
    </div>
  );
}
