interface StatCardProps {
  title: string;
  value: number;
  accent: "red" | "green" | "yellow" | "blue";
}

export default function StatCard({ title, value, accent }: StatCardProps) {
  const colors: Record<string, string> = {
    red: "text-red-400",
    green: "text-green-400",
    yellow: "text-yellow-400",
    blue: "text-blue-400",
  };

  return (
    <div className="glass-card p-6">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className={`text-3xl font-bold mt-2 ${colors[accent]}`}>
        {value}
      </p>
    </div>
  );
}
