import { useEffect, useState } from "react";
import { fetchDashboardStats } from "../api/dashboard";
import StatCard from "../components/dashboard/StatCard";

type DashboardStats = {
  totalMissing: number;
  foundChildren: number;
  matchedCases: number;
  pendingVerification: number;
};

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchDashboardStats()
      .then((data) => setStats(data))
      .catch((err) => {
        console.error("Failed to load dashboard stats", err);
        setError(true);
      });
  }, []);

  if (error) {
    return <div className="text-red-400">Failed to load dashboard data</div>;
  }

  if (!stats) {
    return <div className="text-white">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card p-6">
        <h2 className="text-2xl font-bold text-foreground">
          Dashboard Overview
        </h2>
        <p className="text-muted-foreground mt-1">
          Welcome to the ChildGuard monitoring dashboard.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Missing Children"
          value={stats.totalMissing}
          accent="red"
        />
        <StatCard
          title="Found Children"
          value={stats.foundChildren}
          accent="green"
        />
        <StatCard
          title="Matched Cases"
          value={stats.matchedCases}
          accent="yellow"
        />
        <StatCard
          title="Pending Verification"
          value={stats.pendingVerification}
          accent="blue"
        />
      </div>
    </div>
  );
}
