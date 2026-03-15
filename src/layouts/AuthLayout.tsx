export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background">
      {/* Left Branding Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/20" />

        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-foreground">
            ChildGuard
          </h1>
          <p className="text-muted-foreground mt-1">
            Missing Child Detection System
          </p>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-bold text-foreground leading-tight">
            AI-Powered <span className="text-primary">Missing Child</span>
            <br />
            Identification
          </h2>
          <p className="text-muted-foreground mt-4">
            Secure government portal to identify, track, and reunite missing
            children using advanced AI technology.
          </p>
        </div>

        <p className="relative z-10 text-sm text-muted-foreground">
          © Government of India • Child Safety Initiative
        </p>
      </div>

      {/* Right Content */}
      <div className="flex items-center justify-center p-8">
        {children}
      </div>
    </div>
  );
}
