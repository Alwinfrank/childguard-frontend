import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import MissingChildren from "../pages/MissingChildren";
import FoundChildren from "../pages/FoundChildren";
import MatchResults from "../pages/MatchResults";
import AdminUsers from "../pages/AdminUsers";
import AdminAudit from "../pages/AdminAudit";
import DashboardLayout from "../layouts/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route
        element={
          <ProtectedRoute allowedRoles={["USER", "POLICE", "ADMIN"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["POLICE", "ADMIN"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/missing"
          element={
            <ProtectedRoute allowedRoles={["USER", "POLICE", "ADMIN"]}>
              <MissingChildren />
            </ProtectedRoute>
          }
        />

        <Route
          path="/found"
          element={
            <ProtectedRoute allowedRoles={["POLICE", "ADMIN"]}>
              <FoundChildren />
            </ProtectedRoute>
          }
        />

        <Route
          path="/matches"
          element={
            <ProtectedRoute allowedRoles={["POLICE", "ADMIN"]}>
              <MatchResults />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/audit"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminAudit />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
