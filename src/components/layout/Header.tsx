import { useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();
  const role = (localStorage.getItem("role") || "USER").toUpperCase();
  const title = role === "USER" ? "Missing Child Reporting" : "Dashboard";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
      <h1 className="text-lg font-semibold text-foreground">{title}</h1>

      <div className="flex items-center gap-4">
        <div className="text-sm text-muted-foreground">{role} • Govt of India</div>
        <button
          type="button"
          onClick={handleLogout}
          className="text-sm px-3 py-1 rounded-md bg-secondary text-foreground hover:opacity-90"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
