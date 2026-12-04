export default function CompanyPage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-2">Company Profile</h1>
      <p className="text-muted-foreground">View and edit your company information.</p>
      <div className="mt-8 text-center py-16 bg-white rounded-xl border border-border">
        <p className="text-muted-foreground">Loading company profile...</p>
      </div>
    </div>
  );
}
