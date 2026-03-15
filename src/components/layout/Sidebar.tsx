import { NavLink } from "react-router-dom";

type NavItem = { label: string; path: string };

const navByRole: Record<string, NavItem[]> = {
  USER: [{ label: "Missing Children", path: "/missing" }],
  POLICE: [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Missing Children", path: "/missing" },
    { label: "Found Children", path: "/found" },
    { label: "Match Results", path: "/matches" },
  ],
  ADMIN: [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Missing Children", path: "/missing" },
    { label: "Found Children", path: "/found" },
    { label: "Match Results", path: "/matches" },
    { label: "Admin Users", path: "/admin/users" },
    { label: "Audit Logs", path: "/admin/audit" },
  ],
};

export default function Sidebar() {
  const role = (localStorage.getItem("role") || "USER").toUpperCase();
  const navItems = navByRole[role] || navByRole.USER;

  return (
    <aside className="w-64 bg-card border-r border-border min-h-screen p-6">
      <h2 className="text-xl font-bold text-foreground mb-2">ChildGuard</h2>
      <p className="text-xs text-muted-foreground mb-8">{role}</p>

      <nav className="space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `block px-4 py-2 rounded-lg transition ${
                isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
