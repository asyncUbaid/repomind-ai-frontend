import { Navigate, Outlet } from "react-router-dom";

export function ProtectedRoute() {
  return localStorage.getItem("repomind_token") ? <Outlet /> : <Navigate to="/login" replace />;
}
