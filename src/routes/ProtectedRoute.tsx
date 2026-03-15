import { Navigate } from "react-router-dom";
import type { ReactElement } from "react";

type Role = "USER" | "POLICE" | "ADMIN";

type ProtectedRouteProps = {
  children: ReactElement;
  allowedRoles?: Role[];
};

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const token = localStorage.getItem("token");
  const role = (localStorage.getItem("role") || "").toUpperCase() as Role;

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    if (role === "USER") {
      return <Navigate to="/missing" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
